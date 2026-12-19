import React, { useEffect, useMemo, useState } from "react";
import {
  X,
  Printer,
  CheckCircle2,
  Sparkles,
  MessageCircle,
  Copy,
  Check,
  Send,
} from "lucide-react";
import { useCurrency } from "../context/CurrencyContext";

export default function ReceiptModal({ receipt, onClose }) {
  const { formatMoney } = useCurrency();

  const [whatsappNumber, setWhatsappNumber] = useState(
    receipt?.customerPhone || ""
  );
  const [copied, setCopied] = useState(false);
  const [notifyStatus, setNotifyStatus] = useState("");

  useEffect(() => {
    setWhatsappNumber(receipt?.customerPhone || "");
    setNotifyStatus("");
    setCopied(false);
  }, [receipt]);

  const invoiceMessage = useMemo(() => {
    if (!receipt) return "";
    const lines = (receipt.items || []).map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.qty} × ${formatMoney(item.price, {
          fromCurrency: "USD",
          decimals: 2,
        })}) = ${formatMoney(item.lineTotal ?? item.price * item.qty, {
          fromCurrency: "USD",
          decimals: 2,
        })}`
    );

    return [
      `*SmartxPOS Pro — Official Invoice*`,
      `Invoice: *${receipt.invoiceNumber}*`,
      `Date: ${receipt.createdAt}`,
      `Customer: ${receipt.customerName}`,
      `Payment: ${receipt.paymentMethod}`,
      `------------------------`,
      ...lines,
      `------------------------`,
      `Subtotal: ${formatMoney(receipt.subtotal, {
        fromCurrency: "USD",
        decimals: 2,
      })}`,
      `Discount: -${formatMoney(receipt.discount, {
        fromCurrency: "USD",
        decimals: 2,
      })}`,
      `*Grand Total: ${formatMoney(receipt.grandTotal, {
        fromCurrency: "USD",
        decimals: 2,
      })}*`,
      `Thank you for shopping with SmartxPOS Pro!`,
    ].join("\n");
  }, [receipt, formatMoney]);

  if (!receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(invoiceMessage);
      setCopied(true);
      setNotifyStatus("Invoice summary copied to clipboard.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotifyStatus("Could not copy automatically. Please copy manually.");
    }
  };

  const handleSendWhatsApp = () => {
    const cleanPhone = whatsappNumber.replace(/[^\d]/g, "");
    const encodedText = encodeURIComponent(invoiceMessage);
    const url = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodedText}`
      : `https://wa.me/?text=${encodedText}`;

    window.open(url, "_blank", "noopener,noreferrer");
    setNotifyStatus(
      cleanPhone
        ? `Opened WhatsApp invoice share for +${cleanPhone}.`
        : "Opened WhatsApp share window with formatted invoice."
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-emerald-500/30 bg-[#071611] p-6 text-slate-100 shadow-2xl">
        <div className="flex items-start justify-between border-b border-emerald-500/15 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
              <Sparkles className="h-3 w-3" />
              <span>SMARTXPOS PRO INVOICE</span>
            </div>
            <h3 className="mt-1.5 text-lg font-extrabold text-white">
              {receipt.invoiceNumber}
            </h3>
            <p className="text-xs text-slate-400">{receipt.createdAt}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-500/15 bg-emerald-950/35 px-3.5 py-2.5 text-xs">
          <div>
            <p className="text-slate-400">Customer</p>
            <p className="font-bold text-white">{receipt.customerName}</p>
          </div>
          <div className="text-right">
            <p className="text-slate-400">Payment</p>
            <p className="font-bold text-emerald-300">
              {receipt.paymentMethod}
            </p>
          </div>
        </div>

        <div className="mt-4 max-h-44 space-y-2 overflow-y-auto border-b border-emerald-500/15 pb-4 text-xs">
          {(receipt.items || []).map((item, idx) => (
            <div
              key={item.id || `${item.name}-${idx}`}
              className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-3 py-2"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">
                  {item.name}
                </p>
                <p className="text-[11px] text-slate-400">
                  {item.qty} ×{" "}
                  {formatMoney(item.price, {
                    fromCurrency: "USD",
                    decimals: 2,
                  })}
                  {item.batch ? ` · Batch ${item.batch}` : ""}
                </p>
              </div>
              <span className="shrink-0 font-bold text-emerald-300">
                {formatMoney(item.lineTotal ?? item.price * item.qty, {
                  fromCurrency: "USD",
                  decimals: 2,
                })}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-1.5 text-xs">
          <div className="flex justify-between text-slate-300">
            <span>Subtotal</span>
            <span>
              {formatMoney(receipt.subtotal, {
                fromCurrency: "USD",
                decimals: 2,
              })}
            </span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Discount</span>
            <span>
              -
              {formatMoney(receipt.discount, {
                fromCurrency: "USD",
                decimals: 2,
              })}
            </span>
          </div>
          {typeof receipt.netProfit === "number" && (
            <div className="flex justify-between text-emerald-300">
              <span>Net Profit</span>
              <span className="font-semibold">
                {formatMoney(receipt.netProfit, {
                  fromCurrency: "USD",
                  decimals: 2,
                })}
              </span>
            </div>
          )}
          <div className="flex justify-between border-t border-white/10 pt-2 text-base font-extrabold text-white">
            <span>Total Paid</span>
            <span className="text-emerald-400">
              {formatMoney(receipt.grandTotal, {
                fromCurrency: "USD",
                decimals: 2,
              })}
            </span>
          </div>
        </div>

        {/* WhatsApp Invoice Notification Box */}
        <div className="mt-4 space-y-2.5 rounded-xl border border-emerald-500/20 bg-emerald-950/30 p-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
              <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
              <span>WhatsApp Invoice Notification</span>
            </span>
            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-emerald-500/25 bg-slate-950 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:border-emerald-400"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 text-emerald-400" />
                  <span>Copy Text</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="WhatsApp number (e.g. 14158902314)"
              className="flex-1 rounded-lg border border-emerald-500/25 bg-slate-950 px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </button>
          </div>

          {notifyStatus && (
            <p className="text-[11px] text-emerald-200">{notifyStatus}</p>
          )}
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
          >
            <Printer className="h-4 w-4" />
            <span>Print Receipt</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-950/50 px-4 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/50"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>Done</span>
          </button>
        </div>
      </div>
    </div>
  );
}