import { NextRequest, NextResponse } from "next/server";
import { executeAction } from "@/lib/handlers";
import { classifyKey, maskKey } from "@/lib/stripe";
import { LAB_ACTIONS } from "@/lib/actions";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { key, action, params, confirmed } = body as {
      key?: string;
      action?: string;
      params?: Record<string, string | number>;
      confirmed?: boolean;
    };

    if (!key || typeof key !== "string") {
      return NextResponse.json(
        { success: false, error: "Stripe secret key is required." },
        { status: 400 },
      );
    }

    if (!key.startsWith("sk_") && !key.startsWith("rk_")) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Invalid key format. Expected sk_live_..., sk_test_..., or rk_... (restricted).",
        },
        { status: 400 },
      );
    }

    if (!action) {
      return NextResponse.json(
        { success: false, error: "Action ID is required." },
        { status: 400 },
      );
    }

    const actionDef = LAB_ACTIONS.find((a) => a.id === action);
    if (!actionDef) {
      return NextResponse.json(
        { success: false, error: `Unknown action: ${action}` },
        { status: 400 },
      );
    }

    const keyType = classifyKey(key);
    if (actionDef.destructive && keyType === "live" && !confirmed) {
      return NextResponse.json(
        {
          success: false,
          error: "LIVE_KEY_CONFIRMATION_REQUIRED",
          message:
            "This is a destructive action against a LIVE key. Confirm to proceed.",
        },
        { status: 403 },
      );
    }

    const result = await executeAction(key, action, params ?? {});

    return NextResponse.json({
      ...result,
      meta: {
        action: actionDef.name,
        keyType,
        keyMasked: maskKey(key),
        timestamp: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request body." },
      { status: 400 },
    );
  }
}
