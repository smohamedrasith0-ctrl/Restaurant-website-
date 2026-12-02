import { useState } from 'react';
import { X, ShieldCheck, CheckCircle2, CreditCard, Banknote, MapPin, Phone, User, Loader2 } from 'lucide-react';
import { CartItem } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  checkoutData: {
    subtotal: number;
    tax: number;
    deliveryFee: number;
    discount: number;
    total: number;
    orderType: 'delivery' | 'takeaway';
    couponCode: string;
  };
  currentUser: any;
  onOrderSuccess: (orderNumber: string) => void;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  checkoutData,
  currentUser,
  onOrderSuccess
}: CheckoutModalProps) {
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '+1 (555) ');
  const [address, setAddress] = useState('742 Evergreen Terrace, Luxury District, Suite 100');
  const [paymentMethod, setPaymentMethod] = useState<'Razorpay' | 'COD'>('Razorpay');
  const [loading, setLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState<{ orderNumber: string } | null>(null);

  if (!isOpen) return null;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: currentUser?.id || 2,
          customer_name: name,
          phone,
          address: checkoutData.orderType === 'delivery' ? address : 'Takeaway / Pickup at Restaurant',
          items: cartItems,
          subtotal: checkoutData.subtotal,
          tax: checkoutData.tax,
          delivery_fee: checkoutData.deliveryFee,
          discount: checkoutData.discount,
          total: checkoutData.total,
          payment_method: paymentMethod,
          order_type: checkoutData.orderType
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to place order');

      setOrderComplete({ orderNumber: data.orderNumber });
    } catch (err: any) {
      alert(err.message || 'Error processing order');
    } finally {
      setLoading(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-8 text-center space-y-6 shadow-2xl animate-fadeIn text-white">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20 animate-bounce">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-serif font-bold text-white">Order Confirmed Successfully!</h2>
            <p className="text-sm text-slate-300">
              Thank you for dining with Aura Gourmet. Your order number is <span className="text-amber-400 font-bold">{orderComplete.orderNumber}</span>.
            </p>
          </div>
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs text-slate-400 space-y-1">
            <p>Estimated preparation time: <span className="text-white font-semibold">25 - 35 minutes</span></p>
            <p>You can track your order status in your profile or order history.</p>
          </div>
          <button
            onClick={() => {
              onOrderSuccess(orderComplete.orderNumber);
              setOrderComplete(null);
              onClose();
            }}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/25 hover:from-amber-400 hover:to-amber-500 transition-all"
          >
            View Order & Track Status
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-fadeIn text-white my-8">
        
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-serif font-bold text-white">Secure Checkout</h3>
              <p className="text-xs text-slate-400">Complete your {checkoutData.orderType} order</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmitOrder} className="space-y-6">
          
          {/* Customer Info */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 flex items-center space-x-1.5">
                <User className="w-3.5 h-3.5 text-amber-400" />
                <span>Full Name</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                placeholder="Enter your full name"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <span>Phone Number</span>
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                placeholder="+1 (555) 000-0000"
              />
            </div>

            {checkoutData.orderType === 'delivery' && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 flex items-center space-x-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>Delivery Address</span>
                </label>
                <textarea
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500 h-20"
                  placeholder="Street address, apartment, suite..."
                />
              </div>
            )}
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-3">
            <label className="text-xs font-medium text-slate-300">Select Payment Gateway</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('Razorpay')}
                className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                  paymentMethod === 'Razorpay'
                    ? 'bg-amber-500/10 border-amber-500 text-white shadow-lg'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <CreditCard className={`w-5 h-5 ${paymentMethod === 'Razorpay' ? 'text-amber-400' : 'text-slate-500'}`} />
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">Secure</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Razorpay / UPI</p>
                  <p className="text-[11px] text-slate-400">Cards, UPI, Netbanking</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                  paymentMethod === 'COD'
                    ? 'bg-amber-500/10 border-amber-500 text-white shadow-lg'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Banknote className={`w-5 h-5 ${paymentMethod === 'COD' ? 'text-amber-400' : 'text-slate-500'}`} />
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">Flexible</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Cash on Delivery</p>
                  <p className="text-[11px] text-slate-400">Pay upon arrival</p>
                </div>
              </button>
            </div>
          </div>

          {/* Amount Summary */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Total Payable Amount</span>
              <span className="text-amber-400 font-bold text-base">₹{checkoutData.total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-sm tracking-wide shadow-xl shadow-amber-500/25 hover:from-amber-400 hover:to-amber-500 transition-all flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Processing Payment...</span>
              </>
            ) : (
              <span>Confirm & Pay ₹{checkoutData.total.toFixed(2)}</span>
            )}
          </button>

        </form>
      </div>
    </div>
  );
}
