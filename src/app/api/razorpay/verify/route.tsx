
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      planType, // 'app_subscription' | 'clinical_package'
    } = body;

    const secret = process.env.RAZORPAY_KEY_SECRET;

    // Demo fallback when secret key is not yet added to .env.local / Vercel
    if (!secret) {
      return NextResponse.json({
        verified: true,
        mode: 'demo',
        planType: planType || 'app_subscription',
        message: 'Payment verified in demo mode. Add RAZORPAY_KEY_SECRET for live verification.',
      });
    }

    const generatedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json(
        { verified: false, error: 'Invalid payment signature.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      verified: true,
      mode: 'live',
      planType: planType || 'app_subscription',
      paymentId: razorpay_payment_id,
    });
  } catch (err) {
    return NextResponse.json(
      { verified: false, error: err instanceof Error ? err.message : 'Verification failed.' },
      { status: 500 }
    );
  }
}
