
'use client';

import React, { useState } from 'react';
import { CreditCard, Loader2 } from 'lucide-react';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

interface RazorpayPayButtonProps {
  label: string;
  packageTitle: string;
  amount: number;
  currency: 'INR' | 'USD' | 'EUR' | 'GBP';
  planType: 'app_subscription' | 'clinical_package';
  className?: string;
  onSuccess?: (info: { paymentId: string; planType: string }) => void;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function RazorpayPayButton({
  label,
  packageTitle,
  amount,
  currency,
  planType,
  className,
  onSuccess,
}: RazorpayPayButtonProps) {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);
    try {
      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, currency, packageTitle }),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        alert(orderData.error || 'Unable to start payment.');
        return;
      }

      // Demo mode (before adding live Razorpay keys)
      if (orderData.mode === 'demo' || !orderData.keyId) {
        localStorage.setItem('kh_subscription_tier', planType);
        localStorage.setItem('kh_active_plan', packageTitle);
        onSuccess?.({ paymentId: orderData.orderId, planType });
        alert(`Demo Unlock Successful: ${packageTitle} (${currency} ${amount})`);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        alert('Razorpay Checkout failed to load. Please check your connection.');
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Kavyasnutrition Hub',
        description: packageTitle,
        order_id: orderData.orderId,
        theme: { color: '#1B3B2B' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch('/api/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...response, planType }),
          });
          const verifyData = await verifyRes.json();

          if (verifyData.verified) {
            localStorage.setItem('kh_subscription_tier', planType);
            localStorage.setItem('kh_active_plan', packageTitle);
            onSuccess?.({ paymentId: response.razorpay_payment_id, planType });
            alert(`Payment Successful! ${packageTitle} is now unlocked.`);
          } else {
            alert('Payment verification failed. Please contact +91 95535 91993.');
          }
        },
      });

      rzp.open();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={loading}
      onClick={handlePayment}
      className={
        className ||
        'inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ED8053] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D96A3D] disabled:opacity-60'
      }
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <CreditCard className="h-4 w-4" />
      )}
      <span>{loading ? 'Processing…' : label}</span>
    </button>
  );
}
