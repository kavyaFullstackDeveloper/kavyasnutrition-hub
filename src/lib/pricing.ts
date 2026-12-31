// src/lib/pricing.ts
export interface Plan {
  id: string;
  slug: string;
  name: string;
  category: string;
  base_price: number;
  paid_months: number;
  free_maintenance_months: number;
  description: string | null;
}

export interface Offer {
  id: string;
  code: string;
  title: string;
  discount_type: 'percent' | 'flat';
  discount_value: number;
}

export const REFERRAL_BONUS_INR = 500;

export const GLOBAL_USD_PRICES: Record<string, number> = {
  'basic-lifestyle': 149,
  'weight-gain': 169,
  'diabetes-pcod': 199,
  'postpartum-care': 199,
  'gut-health': 229,
  'clinical-serious': 269,
  'premium-4-2': 269,
  'couple-pack': 249,
  'family-3-pack': 329,
  'family-4-pack': 399,
  'golden-ultra': 499,
};

export const POPULAR_CURRENCIES = [
  { code: 'INR', label: '🇮🇳 India (INR ₹)' },
  { code: 'USD', label: '🇺🇸 US / Global (USD $)' },
  { code: 'EUR', label: '🇪🇺 Europe (EUR €)' },
  { code: 'GBP', label: '🇬🇧 UK (GBP £)' },
  { code: 'AED', label: '🇦🇪 UAE (AED)' },
  { code: 'SAR', label: '🇸🇦 Saudi Arabia (SAR)' },
  { code: 'CAD', label: '🇨🇦 Canada (CAD $)' },
  { code: 'AUD', label: '🇦🇺 Australia (AUD $)' },
  { code: 'SGD', label: '🇸🇬 Singapore (SGD $)' },
  { code: 'QAR', label: '🇶🇦 Qatar (QAR)' },
];

const RATES_CACHE_KEY = 'kavyas_fx_rates_usd_v1';

export async function fetchUsdRates(): Promise<Record<string, number>> {
  try {
    const cached = localStorage.getItem(RATES_CACHE_KEY);
    if (cached) {
      const { rates, fetchedAt } = JSON.parse(cached);
      if (Date.now() - fetchedAt < 12 * 60 * 60 * 1000 && rates) {
        return rates;
      }
    }
    const res = await fetch('https://open.er-api.com/v6/latest/USD');
    const data = await res.json();
    if (data?.result === 'success' && data?.rates) {
      localStorage.setItem(
        RATES_CACHE_KEY,
        JSON.stringify({ rates: data.rates, fetchedAt: Date.now() })
      );
      return data.rates;
    }
  } catch {
    // Offline fallback
  }
  return { USD: 1 };
}

export function getDisplayAmount(
  slug: string,
  inrPrice: number,
  currency: string,
  usdRates: Record<string, number>
): number {
  if (currency === 'INR') return inrPrice;
  const usdBase = GLOBAL_USD_PRICES[slug] ?? Math.ceil(inrPrice / 45);
  if (currency === 'USD') return usdBase;
  const rate = usdRates[currency];
  if (!rate) return usdBase;
  return Math.round(usdBase * rate);
}

export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

export function calculateFinalPrice(basePrice: number, offer?: Offer | null) {
  if (!offer) {
    return { original: basePrice, discount: 0, final: basePrice };
  }
  const discount =
    offer.discount_type === 'percent'
      ? Math.round((basePrice * offer.discount_value) / 100)
      : Math.min(basePrice, offer.discount_value);

  return {
    original: basePrice,
    discount,
    final: Math.max(0, basePrice - discount),
  };
}
