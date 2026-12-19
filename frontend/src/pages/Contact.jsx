import { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Send,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';

const SUPPORT_PHONE =
  import.meta.env.VITE_SUPPORT_PHONE || '+880 1700-000000';
const SUPPORT_EMAIL =
  import.meta.env.VITE_SUPPORT_EMAIL || 'support@smartpospro.app';

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    phoneOrEmail: '',
    subject: 'POS & Inventory Setup',
    message: '',
  });

  const [sentMessages, setSentMessages] = useState([]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      toast.error('Please enter your name and message.');
      return;
    }

    const newEntry = {
      id: Date.now(),
      name: form.name.trim(),
      contactInfo: form.phoneOrEmail.trim() || 'Not provided',
      subject: form.subject,
      message: form.message.trim(),
      time: new Date().toLocaleTimeString(),
    };

    setSentMessages((prev) => [newEntry, ...prev]);
    setForm({
      name: '',
      phoneOrEmail: '',
      subject: 'POS & Inventory Setup',
      message: '',
    });
    toast.success('Your message has been sent!');
  };

  return (
    <div className="space-y-6">
      {/* Top Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className="p-5 rounded-xl border flex items-start gap-3.5"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div className="p-2.5 rounded-lg bg-emerald-500/15 text-emerald-400">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs uppercase" style={{ color: 'var(--text-secondary)' }}>
              Support Hotline
            </p>
            <p className="font-bold text-sm mt-1">{SUPPORT_PHONE}</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Sat – Thu, 9:00 AM – 10:00 PM
            </p>
          </div>
        </div>

        <div
          className="p-5 rounded-xl border flex items-start gap-3.5"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div className="p-2.5 rounded-lg bg-sky-500/15 text-sky-400">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs uppercase" style={{ color: 'var(--text-secondary)' }}>
              Email Support
            </p>
            <p className="font-bold text-sm mt-1">{SUPPORT_EMAIL}</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Fast response for setup & custom tweaks
            </p>
          </div>
        </div>

        <div
          className="p-5 rounded-xl border flex items-start gap-3.5"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div className="p-2.5 rounded-lg bg-amber-500/15 text-amber-400">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs uppercase" style={{ color: 'var(--text-secondary)' }}>
              Service Coverage
            </p>
            <p className="font-bold text-sm mt-1">Retail & Pharmacy Counters</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Ready for single shop & multi-counter use
            </p>
          </div>
        </div>
      </div>

      {/* Main Contact Form & Recent Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div
          className="lg:col-span-7 rounded-xl border p-6"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <h3 className="font-bold text-base mb-1">Send a Direct Message</h3>
          <p className="text-xs mb-5" style={{ color: 'var(--text-secondary)' }}>
            Need help with store setup, custom receipt format, or feature requests? Write here.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs mb-1.5">Your Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent focus:outline-none focus:border-emerald-500"
                  style={{ borderColor: 'var(--border-color)' }}
                />
              </div>

              <div>
                <label className="block text-xs mb-1.5">Phone or Email</label>
                <input
                  type="text"
                  value={form.phoneOrEmail}
                  onChange={(e) =>
                    setForm({ ...form, phoneOrEmail: e.target.value })
                  }
                  placeholder="01XXXXXXXXX or email"
                  className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent focus:outline-none focus:border-emerald-500"
                  style={{ borderColor: 'var(--border-color)' }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs mb-1.5">Topic</label>
              <select
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border bg-slate-900 focus:outline-none focus:border-emerald-500"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <option value="POS & Inventory Setup">POS & Inventory Setup</option>
                <option value="Pharmacy Batch & Expiry">Pharmacy Batch & Expiry</option>
                <option value="Customer Due & Reports">Customer Due & Reports</option>
                <option value="Custom Theme & Branding">Custom Theme & Branding</option>
              </select>
            </div>

            <div>
              <label className="block text-xs mb-1.5">Message *</label>
              <textarea
                rows="4"
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us what you need..."
                className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent focus:outline-none focus:border-emerald-500"
                style={{ borderColor: 'var(--border-color)' }}
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
            >
              <Send className="w-4 h-4" />
              <span>Send Message</span>
            </button>
          </form>
        </div>

        <div
          className="lg:col-span-5 rounded-xl border p-6 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm">Submitted Messages</h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                {sentMessages.length} sent
              </span>
            </div>

            {sentMessages.length === 0 ? (
              <div
                className="p-6 rounded-xl border border-dashed text-center text-xs space-y-2"
                style={{
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Clock className="w-5 h-5 mx-auto opacity-70" />
                <p>No messages submitted in this session yet.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {sentMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-3.5 rounded-xl border space-y-1 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      borderColor: 'var(--border-color)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-400 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {msg.name}
                      </span>
                      <span style={{ color: 'var(--text-secondary)' }}>{msg.time}</span>
                    </div>
                    <p className="font-semibold">{msg.subject}</p>
                    <p style={{ color: 'var(--text-secondary)' }}>{msg.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p
            className="text-[11px] mt-4 pt-3 border-t"
            style={{
              borderColor: 'var(--border-color)',
              color: 'var(--text-secondary)',
            }}
          >
            Tip: Need a live walkthrough? Click the Guide button in the top header or start the Free Demo anytime.
          </p>
        </div>
      </div>
    </div>
  );
}