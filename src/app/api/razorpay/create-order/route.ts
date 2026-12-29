
import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';

const SUPPORTED_CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'] as const;
type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const amount = Number(body.amount);
    const currency = String(body.currency || 'INR').toUpperCase() as SupportedCurrency;
    const receipt = String(body.receipt || `kh-${Date.now()}`);
    const packageTitle = String(body.packageTitle || 'Transformation Package');

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Invalid order amount.' }, { status: 400 });
    }

    if (!SUPPORTED_CURRENCIES.includes(currency)) {
      return NextResponse.json({ error: 'Unsupported currency.' }, { status: 400 });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Graceful mock response when env keys are not yet configured locally
    if (!keyId || !keySecret) {
      return NextResponse.json({
        mode: 'demo',
        orderId: `order_demo_${Date.now()}`,
        amount: Math.round(amount * 100),
        currency,
        packageTitle,
        message: 'Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local for live payments.',
      });
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100), // Sub-unit (paise / cents)
      currency,
      receipt,
      notes: {
        packageTitle,
        platform: 'Kavyasnutrition Hub',
      },
    });

    return NextResponse.json({
      mode: 'live',
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to create Razorpay order.' },
      { status: 500 }
    );
  }
}
