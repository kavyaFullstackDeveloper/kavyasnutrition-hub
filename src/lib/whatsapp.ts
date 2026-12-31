
// src/lib/whatsapp.ts
export function buildWhatsAppLink(phone: string, message: string) {
  const digits = phone.replace(/\D/g, '');
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`;
}

export function memberWelcomeMessage(name: string, planName: string) {
  return `Congratulations ${name}! 🎉 Your payment is verified and you are now an official member of Kavyasnutrition Hub (${planName}). Open the app to start your journey: https://kavyasnutrition-hub.vercel.app/tracker`;
}

export function referralBonusMessage(referrerName: string, amount = 500) {
  return `Hi ${referrerName}! 🎉 A friend joined Kavyasnutrition Hub using your referral. You earned a referral bonus of ₹${amount}. Thank you for sharing wellness!`;
}

export function coachClientMessage(coachName: string, clientName: string, amount: number) {
  return `Hi ${coachName}! Your client ${clientName} has enrolled in Kavyasnutrition Hub. Your commission for this enrollment is ₹${amount}.`;
}
