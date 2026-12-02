import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, MessageSquare } from 'lucide-react';

export default function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section className="py-20 bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Header */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <span className="text-amber-400 font-semibold tracking-widest text-xs uppercase bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            Get In Touch
          </span>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white">
            Connect With Aura Gourmet
          </h2>
          <p className="text-slate-400 text-sm sm:text-base">
            We are here to answer any inquiries regarding private dining, events, or reservations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Contact Details & Map */}
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-3 shadow-xl">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <h3 className="text-base font-serif font-bold text-white">Location</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  742 Evergreen Terrace, Luxury District, Suite 100, City Center
                </p>
              </div>

              <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-3 shadow-xl">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Phone className="w-5 h-5" />
                </div>
                <h3 className="text-base font-serif font-bold text-white">Phone & WhatsApp</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  +1 (555) 382-9000<br />
                  +1 (555) 928-1144 (WhatsApp)
                </p>
              </div>

              <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-3 shadow-xl">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Mail className="w-5 h-5" />
                </div>
                <h3 className="text-base font-serif font-bold text-white">Email Address</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  reservations@auragourmet.com<br />
                  support@auragourmet.com
                </p>
              </div>

              <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-3 shadow-xl">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="text-base font-serif font-bold text-white">Opening Hours</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Monday - Sunday<br />
                  11:30 AM - 11:00 PM
                </p>
              </div>

            </div>

            {/* Simulated Google Maps Card */}
            <div className="bg-slate-950 p-4 rounded-3xl border border-slate-800 shadow-xl overflow-hidden relative h-64 flex items-center justify-center">
              <div className="absolute inset-0 opacity-40">
                <img
                  src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&q=80&w=1000"
                  alt="Map Location"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="relative z-10 bg-slate-900/95 backdrop-blur-md px-6 py-4 rounded-2xl border border-amber-500/35 text-center space-y-2 shadow-2xl">
                <MapPin className="w-6 h-6 text-amber-400 mx-auto animate-bounce" />
                <p className="text-sm font-serif font-bold text-white">Aura Gourmet Fine Dining</p>
                <p className="text-xs text-slate-400">742 Evergreen Terrace, Luxury District</p>
                <a
                  href="https://maps.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block px-4 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 transition-colors"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-8 shadow-2xl flex flex-col justify-center">
            {submitted ? (
              <div className="text-center space-y-6 py-12 animate-fadeIn">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/25">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-serif font-bold text-white">Message Sent Successfully!</h3>
                  <p className="text-sm text-slate-300">
                    Thank you for reaching out. Our concierge team will respond within 2 hours.
                  </p>
                </div>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-8 py-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:bg-amber-400 transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h3 className="text-xl font-serif font-bold text-white">Send Us a Message</h3>
                  <p className="text-xs text-slate-400 mt-1">We value your feedback and inquiries.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-300">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sophia Martinez"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-300">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sophia@example.com"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-300">Your Message</label>
                  <textarea
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your inquiry or feedback here..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-amber-500 h-32"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-sm tracking-wide shadow-xl shadow-amber-500/25 hover:from-amber-400 hover:to-amber-500 transition-all flex items-center justify-center space-x-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}
