import React from "react";
import { useCurrency } from "../context/CurrencyContext";

export default function CurrencyToggle({ className = "" }) {
  const { currency, setCurrency } = useCurrency();

  return (
    <div
      className={`inline-flex items-center rounded-xl border border-white/15 bg-slate-900/80 p-1 backdrop-blur-md ${className}`}
      role="group"
      aria-label="Currency switcher"
    >
      <button
        type="button"
        onClick={() => setCurrency("USD")}
        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
          currency === "USD"
            ? "bg-emerald-500 text-slate-950 shadow-sm"
            : "text-slate-300 hover:text-white"
        }`}
      >
        USD ($)
      </button>
      <button
        type="button"
        onClick={() => setCurrency("BDT")}
        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
          currency === "BDT"
            ? "bg-emerald-500 text-slate-950 shadow-sm"
            : "text-slate-300 hover:text-white"
        }`}
      >
        BDT (৳)
      </button>
    </div>
  );
}