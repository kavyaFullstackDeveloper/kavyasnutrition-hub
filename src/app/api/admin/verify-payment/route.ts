import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const COACH_COMMISSION_PERCENT = 20; // Change anytime as needed
const REFERRAL_BONUS_INR = 500;

export async function POST(req: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: "Missing Supabase server keys." },
        { status: 500 }
      );
    }

    const { orderId, action, coachCommissionPercent } = await req.json();
    if (!orderId || !["approved", "rejected"].includes(action)) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { data: order, error: fetchErr } = await supabase
      .from("payment_orders")
      .select("*")
      .eq("id", orderId)
      .single();

    if (fetchErr || !order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const { error: updateErr } = await supabase
      .from("payment_orders")
      .update({ status: action })
      .eq("id", orderId);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    if (action === "approved") {
      // 1. Mark single-use coupon as used
      if (order.coupon_code) {
        const { data: offer } = await supabase
          .from("offers")
          .select("id, uses_count, max_uses")
          .eq("code", order.coupon_code)
          .maybeSingle();

        if (offer) {
          const nextUses = (offer.uses_count ?? 0) + 1;
          await supabase
            .from("offers")
            .update({
              uses_count: nextUses,
              is_active: nextUses < (offer.max_uses ?? 1),
            })
            .eq("id", offer.id);
        }
      }

      // 2. Credit Coach Commission (transparent payout ledger)
      const refCode = (order.referral_code || "").toUpperCase();
      const isCoachRef = refCode.startsWith("KN-");

      if (isCoachRef) {
        const pct = Number(coachCommissionPercent ?? COACH_COMMISSION_PERCENT);
        const commissionInr = Math.round(
          (Number(order.final_amount ?? 0) * pct) / 100
        );
        await supabase.from("commissions").upsert(
          {
            order_id: order.id,
            beneficiary_coach_id: refCode,
            referral_code: refCode,
            commission_type: "coach_commission",
            amount_inr: commissionInr,
            status: "pending",
            notes: `${pct}% coach share on ${order.plan_name}`,
          },
          { onConflict: "order_id,commission_type" }
        );
      } else if (refCode) {
        // 3. Credit Client Referral Bonus (₹500 flat)
        await supabase.from("commissions").upsert(
          {
            order_id: order.id,
            referral_code: refCode,
            commission_type: "client_referral",
            amount_inr: REFERRAL_BONUS_INR,
            status: "pending",
            notes: `₹500 referral bonus for ${refCode}`,
          },
          { onConflict: "order_id,commission_type" }
        );
      }

      // 4. Auto-onboard user as active client (enables Review Call button & Pro access)
      if (order.user_id) {
        await supabase
          .from("profiles")
          .update({ is_active_client: true })
          .eq("id", order.user_id);
      }
    }

    return NextResponse.json({ success: true, status: action });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}
