import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    // Daraja sends ResultCode and ResultDesc, among other fields
    // Example structure: { Body: { stkCallback: { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata: { Item: [...] } } } }
    const body = data?.Body?.stkCallback;
    if (!body) return NextResponse.json({ ok: true });

    const checkoutId = body.CheckoutRequestID as string | undefined;
    const merchantId = body.MerchantRequestID as string | undefined;
    const resultCode = body.ResultCode as number | undefined;
    const resultDesc = body.ResultDesc as string | undefined;

    // Try to extract receipt and amount from CallbackMetadata
    let receipt: string | undefined;
    let amount: number | undefined;
    const items: Array<{ Name: string; Value?: string | number }> = body.CallbackMetadata?.Item ?? [];
    for (const item of items) {
      if (item.Name === "MpesaReceiptNumber" && typeof item.Value === "string") receipt = item.Value;
      if (item.Name === "Amount" && typeof item.Value === "number") amount = Math.round(Number(item.Value) * 100);
    }

    // Update order if linked by CheckoutRequestID
    if (checkoutId) {
      await prisma.order.updateMany({
        where: { mpesaCheckoutRequestId: checkoutId },
        data: {
          mpesaMerchantRequestId: merchantId,
          mpesaResultCode: resultCode,
          mpesaResultDesc: resultDesc,
          mpesaReceiptNumber: receipt,
          status: resultCode === 0 ? "PAID" : undefined,
        },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
