import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

const faqs = [
  {
    q: 'How does the All / Retail / Pharmacy mode switch work?',
    a: 'Use the mode selector in the top header / navigation bar to filter products, sales, stock alerts, and reports by All, Retail, or Pharmacy.',
  },
  {
    q: 'Are my added products, sales, and stock saved if I refresh the page?',
    a: 'Yes, changes are automatically saved in browser localStorage so your test data stays intact across page refreshes.',
  },
  {
    q: 'How can I track medicine expiry dates and low stock?',
    a: 'Open Batches & Expiry to see items sorted by remaining days until expiry, or check Products & Stock for reorder level warnings.',
  },
  {
    q: 'Can I print a receipt right after completing a sale in POS Counter?',
    a: 'Yes, completing a checkout opens the Invoice Receipt modal with a Print Receipt button.',
  },
];

export default function FaqHelp() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="max-w-3xl space-y-5">
      <div
        className="p-6 rounded-2xl border flex items-center gap-3"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400">
          <HelpCircle className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Frequently Asked Questions</h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            Quick answers about daily billing, inventory, and store settings.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {faqs.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.q}
              className="rounded-xl border overflow-hidden"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-color)',
              }}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    isOpen ? 'rotate-180 text-emerald-400' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div
                  className="px-5 pb-4 text-xs sm:text-sm leading-relaxed border-t pt-3"
                  style={{
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}