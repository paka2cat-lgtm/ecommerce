import { NextResponse } from "next/server";

function darajaBase(env: string) {
  return env === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";
}

async function getDarajaToken() {
  const key = process.env.DARAJA_CONSUMER_KEY;
  const secret = process.env.DARAJA_CONSUMER_SECRET;
  if (!key || !secret) throw new Error("Missing DARAJA_CONSUMER_KEY/SECRET");
  const auth = Buffer.from(`${key}:${secret}`).toString("base64");
  const url = `${darajaBase(process.env.DARAJA_ENV || "sandbox")}/oauth/v1/generate?grant_type=client_credentials`;
  const res = await fetch(url, {
    method: "GET",
    headers: { Authorization: `Basic ${auth}` },
  });
  if (!res.ok) throw new Error(`Daraja token error: ${res.status}`);
  const data = await res.json();
  return data.access_token as string;
}

function timestamp() {
  const d = new Date();
  const pad = (n: number) => n.toString().padStart(2, "0");
  const y = d.getFullYear();
  const m = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hh = pad(d.getHours());
  const mm = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  return `${y}${m}${day}${hh}${mm}${ss}`;
}

export async function POST(req: Request) {
  try {
    const { phone, amount, accountReference = "ORDER" } = await req.json();
    if (!phone || !amount) {
      return NextResponse.json({ error: "phone and amount required" }, { status: 400 });
    }

    const shortCode = process.env.DARAJA_SHORTCODE;
    const passkey = process.env.DARAJA_PASSKEY;
    const callback = process.env.DARAJA_CALLBACK_URL;
    if (!shortCode || !passkey || !callback) {
      return NextResponse.json({ error: "Missing Daraja config" }, { status: 500 });
    }

    const ts = timestamp();
    const password = Buffer.from(`${shortCode}${passkey}${ts}`).toString("base64");
    const token = await getDarajaToken();

    const res = await fetch(
      `${darajaBase(process.env.DARAJA_ENV || "sandbox")}/mpesa/stkpush/v1/processrequest`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          BusinessShortCode: Number(shortCode),
          Password: password,
          Timestamp: ts,
          TransactionType: "CustomerPayBillOnline",
          Amount: Number(amount),
          PartyA: phone, // customer phone in 2547XXXXXXXX format
          PartyB: Number(shortCode),
          PhoneNumber: phone,
          CallBackURL: callback,
          AccountReference: accountReference,
          TransactionDesc: "Checkout payment",
        }),
      }
    );

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json({ error: data }, { status: res.status });
    }

    // Return identifiers back to client to associate with an order
    return NextResponse.json({ ok: true, ...data }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
