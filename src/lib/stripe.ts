import Stripe from "stripe";

export type KeyType = "live" | "test" | "restricted" | "unknown";

export function classifyKey(key: string): KeyType {
  if (key.startsWith("sk_live_") || key.startsWith("rk_live_")) return "live";
  if (key.startsWith("sk_test_") || key.startsWith("rk_test_")) return "test";
  if (key.startsWith("rk_")) return "restricted";
  return "unknown";
}

export function createStripeClient(secretKey: string): Stripe {
  return new Stripe(secretKey, {
    apiVersion: "2026-05-27.dahlia",
    typescript: true,
  });
}

export function maskKey(key: string): string {
  if (key.length <= 12) return "••••••••";
  return `${key.slice(0, 7)}${"•".repeat(20)}${key.slice(-4)}`;
}
