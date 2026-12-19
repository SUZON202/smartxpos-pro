import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "smartxpos_currency_v1";

export const CURRENCY_CONFIG = {
  USD: {
    code: "USD",
    symbol: "$",
    label: "USD ($)",
    locale: "en-US",
    decimals: 2,
    rateFromUSD: 1,
  },
  BDT: {
    code: "BDT",
    symbol: "৳",
    label: "BDT (৳)",
    locale: "en-BD",
    decimals: 0,
    rateFromUSD: 120, // প্রয়োজনে env বা settings থেকে আপডেট করতে পারেন
  },
};

const CurrencyContext = createContext(null);

export function formatMoney(
  amount,
  currency = "USD",
  options = {}
) {
  const {
    fromCurrency = "USD",
    rateFromUSD = CURRENCY_CONFIG.BDT.rateFromUSD,
    showCode = false,
    decimals,
  } = options;

  const numericAmount = Number(amount);
  const safeAmount = Number.isFinite(numericAmount) ? numericAmount : 0;

  const targetCode = CURRENCY_CONFIG[currency] ? currency : "USD";
  const sourceCode = CURRENCY_CONFIG[fromCurrency] ? fromCurrency : "USD";
  const targetConfig = CURRENCY_CONFIG[targetCode];

  let converted = safeAmount;
  if (sourceCode !== targetCode) {
    if (sourceCode === "USD" && targetCode === "BDT") {
      converted = safeAmount * rateFromUSD;
    } else if (sourceCode === "BDT" && targetCode === "USD") {
      converted = rateFromUSD > 0 ? safeAmount / rateFromUSD : safeAmount;
    }
  }

  const fractionDigits =
    typeof decimals === "number" ? decimals : targetConfig.decimals;

  const formattedNumber = new Intl.NumberFormat(targetConfig.locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(converted);

  const base = `${targetConfig.symbol}${formattedNumber}`;
  return showCode ? `${base} ${targetConfig.code}` : base;
}

export function CurrencyProvider({
  children,
  defaultCurrency = "USD",
  bdtRate = CURRENCY_CONFIG.BDT.rateFromUSD,
}) {
  const [currency, setCurrencyState] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "USD" || saved === "BDT") {
        return saved;
      }
    } catch {
      // localStorage unavailable হলে defaultCurrency ব্যবহার হবে
    }
    return defaultCurrency === "BDT" ? "BDT" : "USD";
  });

  const [rateFromUSD, setRateFromUSD] = useState(() => {
    const parsed = Number(bdtRate);
    return Number.isFinite(parsed) && parsed > 0
      ? parsed
      : CURRENCY_CONFIG.BDT.rateFromUSD;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, currency);
    } catch {
      // ignore storage errors
    }
  }, [currency]);

  const setCurrency = useCallback((nextCurrency) => {
    if (nextCurrency === "USD" || nextCurrency === "BDT") {
      setCurrencyState(nextCurrency);
    }
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrencyState((prev) => (prev === "USD" ? "BDT" : "USD"));
  }, []);

  const money = useCallback(
    (amount, options = {}) =>
      formatMoney(amount, currency, {
        rateFromUSD,
        ...options,
      }),
    [currency, rateFromUSD]
  );

  const value = useMemo(
    () => ({
      currency,
      symbol: CURRENCY_CONFIG[currency].symbol,
      config: CURRENCY_CONFIG[currency],
      rateFromUSD,
      setCurrency,
      toggleCurrency,
      setRateFromUSD,
      formatMoney: money,
    }),
    [currency, rateFromUSD, setCurrency, toggleCurrency, money]
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used inside a CurrencyProvider");
  }
  return ctx;
}