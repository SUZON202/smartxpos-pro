import { Check, Sparkles, ArrowRight } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import CurrencyToggle from '../components/CurrencyToggle';

const plans = [
  {
    name: 'Retail Starter',
    tag: 'Grocery & General Shop',
    priceUSD: 19,
    period: 'one-time template',
    featured: false,
    points: [
      'Fast POS Counter with cart & discount',
      'Printable thermal/standard receipt modal',
      'Low stock alerts & quick stock adjustment',
      'Customer due / credit tracking',
    ],
  },
  {
    name: 'Pharmacy & Dual Mode',
    tag: 'Most Complete Setup',
    priceUSD: 29,
    period: 'one-time template',
    featured: true,
    points: [
      'All Retail Starter modules included',
      'Medicine Batch Number & Expiry tracking',
      'Near-expiry & expired batch status alerts',
      'All / Retail / Pharmacy mode switcher',
    ],
  },
  {
    name: 'Custom Store Pack',
    tag: 'Tailored Branding & Flow',
    priceUSD: null,
    period: 'by requirement',
    featured: false,
    points: [
      'Custom color palette & receipt header',
      'Purchase stock-in & supplier PO flow',
      'Sales & collection summary reports',
      'Dedicated setup & walkthrough support',
    ],
  },
];

export default function FeaturesPlans({ onNavigate }) {
  const { formatMoney } = useCurrency();

  return (
    <div className="space-y-6">
      <div
        className="rounded-2xl border p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-emerald-400">
            <Sparkles className="w-3.5 h-3.5" /> Features & Packages
          </span>
          <h2 className="text-xl font-bold">
            Everything Needed for Smooth Counter & Stock Control
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            Clean React + Tailwind CSS interface designed for quick daily operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <CurrencyToggle />
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition shrink-0"
          >
            <span>Request Setup</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {plans.map((plan) => {
          const displayPrice =
            typeof plan.priceUSD === 'number'
              ? formatMoney(plan.priceUSD, { fromCurrency: 'USD', decimals: 0 })
              : 'Custom';

          return (
            <div
              key={plan.name}
              className={`rounded-2xl border p-6 flex flex-col justify-between space-y-5 ${
                plan.featured ? 'ring-1 ring-emerald-500/50' : ''
              }`}
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: plan.featured
                  ? 'rgba(16, 185, 129, 0.5)'
                  : 'var(--border-color)',
              }}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400">
                    {plan.tag}
                  </span>
                  {plan.featured && (
                    <span className="text-[11px] font-bold uppercase text-emerald-400">
                      Recommended
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold">{displayPrice}</span>
                    <span
                      className="text-xs"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      / {plan.period}
                    </span>
                  </div>
                </div>

                <ul
                  className="space-y-2.5 text-xs sm:text-sm pt-2 border-t"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  {plan.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('pos')}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition ${
                  plan.featured
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    : 'border hover:bg-white/5'
                }`}
                style={!plan.featured ? { borderColor: 'var(--border-color)' } : undefined}
              >
                Try Live Demo in POS
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}