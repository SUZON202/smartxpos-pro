import React from "react";
import { MessageCircle } from "lucide-react";

export default function WhatsAppSupportButton({
  phoneNumber = "8801700000000",
  defaultMessage = "Hi! I need support or a quick walkthrough for SmartxPOS Pro.",
}) {
  const cleanPhone = String(phoneNumber || "").replace(/[^\d]/g, "");
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    defaultMessage
  )}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Direct Support"
      title="Chat on WhatsApp"
      className="fixed right-5 bottom-5 z-50 inline-flex items-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-500 px-4 py-3 text-xs font-extrabold text-slate-950 shadow-2xl shadow-emerald-500/30 transition hover:scale-105 hover:bg-emerald-400"
    >
      <MessageCircle className="h-5 w-5 fill-slate-950/15" />
      <span className="hidden sm:inline">WhatsApp Support</span>
    </a>
  );
}