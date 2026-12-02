import { useState } from 'react';
import { Calendar, Clock, Users, MapPin, Sparkles, CheckCircle2, Loader2, Phone, Mail, User } from 'lucide-react';

export default function ReservationSection() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('19:00');
  const [guests, setGuests] = useState(2);
  const [seating, setSeating] = useState('Indoor Fine Dining');
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(false);
  const [successBooking, setSuccessBooking] = useState<{ id: number } | null>(null);

  const handleSubmitReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: name,
          phone,
          email,
          date,
          time,
          guests,
          seating_preference: seating,
          special_requests: specialRequests
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to book table');

      setSuccessBooking({ id: data.reservationId });
    } catch (err: any) {
      alert(err.message || 'Error booking table');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-20 bg-slate-950 text-white relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center space-y-4 mb-12">
          <span className="text-amber-400 font-semibold tracking-widest text-xs uppercase bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            Table Reservation
          </span>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white">
            Reserve Your Fine Dining Experience
          </h2>
          <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
            Secure your table at Aura Gourmet for an unforgettable culinary journey.
          </p>
        </div>

        {successBooking ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-2xl animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/25 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-serif font-bold text-white">Reservation Request Confirmed!</h3>
              <p className="text-sm text-slate-300">
                Booking ID <span className="text-amber-400 font-bold">#{successBooking.id}</span> has been successfully submitted and reserved.
              </p>
            </div>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              We look forward to hosting you. A confirmation email and SMS has been dispatched with your reservation details.
            </p>
            <button
              onClick={() => setSuccessBooking(null)}
              className="px-8 py-3.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:bg-amber-400 transition-colors"
            >
              Make Another Reservation
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitReservation} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6">
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              
              {/* Date */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300 flex items-center space-x-1.5">
                  <Calendar className="w-4 h-4 text-amber-400" />
                  <span>Date</span>
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Time */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300 flex items-center space-x-1.5">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Time Slot</span>
                </label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="12:00">12:00 PM (Lunch)</option>
                  <option value="13:00">01:00 PM (Lunch)</option>
                  <option value="18:30">06:30 PM (Dinner)</option>
                  <option value="19:30">07:30 PM (Dinner)</option>
                  <option value="20:30">08:30 PM (Dinner)</option>
                  <option value="21:30">09:30 PM (Late Dinner)</option>
                </select>
              </div>

              {/* Guests */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300 flex items-center space-x-1.5">
                  <Users className="w-4 h-4 text-amber-400" />
                  <span>Number of Guests</span>
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map(n => (
                    <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                  ))}
                </select>
              </div>

            </div>

            {/* Seating Preference */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300 flex items-center space-x-1.5">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span>Seating Preference</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {['Indoor Fine Dining', 'Rooftop Garden', 'Private Dining Booth', 'Chef’s Table'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSeating(opt)}
                    className={`py-3 px-4 rounded-xl border text-xs font-semibold transition-all ${
                      seating === opt
                        ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-lg shadow-amber-500/20'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Personal Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-slate-800">
              
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300 flex items-center space-x-1.5">
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  <span>Full Name</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alexander Wright"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300 flex items-center space-x-1.5">
                  <Phone className="w-3.5 h-3.5 text-amber-400" />
                  <span>Phone Number</span>
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300 flex items-center space-x-1.5">
                  <Mail className="w-3.5 h-3.5 text-amber-400" />
                  <span>Email Address</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

            </div>

            {/* Special Requests */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Special Requests / Occasion (Optional)</label>
              <textarea
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Anniversary, birthday, dietary requirements..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500 h-20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-sm tracking-wide shadow-xl shadow-amber-500/25 hover:from-amber-400 hover:to-amber-500 transition-all flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Confirming Table Reservation...</span>
                </>
              ) : (
                <span>Confirm Table Reservation</span>
              )}
            </button>

          </form>
        )}

      </div>
    </section>
  );
}
