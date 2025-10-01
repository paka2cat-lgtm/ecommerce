"use server";

import { cookies } from "next/headers";
import { hasDb } from "@/lib/env";
import { addItemDb, updateItemDb, removeItemDb, clearCartDb, applyCouponDb } from "@/lib/cart-server";

const CART_COOKIE = "cart";

export type CartItem = {
  productId: string;
  variantId: string;
  qty: number;
};

export type Cart = {
  items: CartItem[];
};

function readCart(): Cart {
  const raw = cookies().get(CART_COOKIE)?.value;
  if (!raw) return { items: [] };
  try {
    return JSON.parse(raw) as Cart;
  } catch {
    return { items: [] };
  }
}

function writeCart(cart: Cart) {
  cookies().set(CART_COOKIE, JSON.stringify(cart), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function addToCart(formData: FormData) {
  const productId = String(formData.get("productId") || "");
  const variantId = String(formData.get("variantId") || "");
  const qty = Number(formData.get("qty") || 1);
  if (!productId || !variantId || qty < 1) return;

  if (hasDb) {
    await addItemDb(productId, variantId, qty);
    return;
  }

  const cart = readCart();
  const item = cart.items.find((i) => i.productId === productId && i.variantId === variantId);
  if (item) item.qty += qty;
  else cart.items.push({ productId, variantId, qty });
  writeCart(cart);
}

export async function updateCartItem(formData: FormData) {
  const productId = String(formData.get("productId") || "");
  const variantId = String(formData.get("variantId") || "");
  const qty = Math.max(0, Number(formData.get("qty") || 0));

  if (hasDb) {
    await updateItemDb(productId, variantId, qty);
    return;
  }

  const cart = readCart();
  const idx = cart.items.findIndex((i) => i.productId === productId && i.variantId === variantId);
  if (idx === -1) return;
  if (qty === 0) cart.items.splice(idx, 1);
  else cart.items[idx].qty = qty;
  writeCart(cart);
}

export async function removeFromCart(formData: FormData) {
  const productId = String(formData.get("productId") || "");
  const variantId = String(formData.get("variantId") || "");

  if (hasDb) {
    await removeItemDb(productId, variantId);
    return;
  }

  const cart = readCart();
  cart.items = cart.items.filter((i) => !(i.productId === productId && i.variantId === variantId));
  writeCart(cart);
}

export async function clearCart() {
  if (hasDb) {
    await clearCartDb();
    return;
  }
  writeCart({ items: [] });
}

export async function applyCoupon(formData: FormData) {
  const code = String(formData.get("code") || "").trim().toUpperCase();
  if (!code) return;
  if (hasDb) {
    await applyCouponDb(code);
  }
}
