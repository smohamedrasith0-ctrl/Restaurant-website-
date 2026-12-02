import { useState, useEffect } from 'react';
import { Clock, CheckCircle2, Package, Bike, Sparkles, ChefHat, ArrowLeft } from 'lucide-react';
import { Order } from '../types';

interface OrderTrackingModalProps {
  userId: number;
  onBackToMenu: () => void;
}

export default function OrderTrackingModal({ userId, onBackToMenu }: OrderTrackingModalProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, [userId]);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`/api/customer/orders/${userId || 2}`);
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStep = (status: string) => {
    switch (status) {
      case 'Order Placed': return 1;
      case 'Order Confirmed': return 2;
      case 'Preparing': return 3;
      case 'Ready for pickup / Out for delivery': return 4;
      case 'Delivered / Completed': return 5;
      default: return 1;
    }
  };

  return (
    <div className="py-12 bg-slate-900 text-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div className="flex items-center justify-between">
          <div>
            <button
              onClick={onBackToMenu}
              className="flex items-center space-x-2 text-amber-400 hover:text-amber-300 text-xs font-semibold mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Menu</span>
            </button>
            <h1 className="text-3xl font-serif font-bold text-white">My Orders & Live Tracking</h1>
            <p className="text-xs text-slate-400">Monitor your active orders and review past culinary experiences.</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-slate-400">Loading your orders...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 bg-slate-950 rounded-3xl border border-slate-800 space-y-4">
            <Package className="w-16 h-16 text-slate-700 mx-auto" />
            <p className="text-slate-400 text-sm">You have not placed any orders yet.</p>
            <button
              onClick={onBackToMenu}
              className="px-6 py-2.5 rounded-full bg-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:bg-amber-400 transition-colors"
            >
              Order Now
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const currentStep = getStatusStep(order.order_status);
              const itemsList = JSON.parse(order.items || '[]');

              return (
                <div
                  key={order.id}
                  className="bg-slate-950 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-2">
                    <div>
                      <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
                        Order #{order.order_number}
                      </span>
                      <p className="text-[11px] text-slate-400 mt-0.5">Placed on {new Date(order.created_at).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold text-xs">
                        {order.order_status}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-white font-bold text-xs">
                        ₹{order.total.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Items Summary */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-300">Items Ordered:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {itemsList.map((i: any, idx: number) => (
                        <div key={idx} className="flex justify-between bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-xs">
                          <span className="text-slate-200">{i.quantity}x {i.name}</span>
                          <span className="text-amber-400 font-medium">₹{(i.price * i.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Status Progress Bar */}
                  <div className="space-y-3 pt-4 border-t border-slate-800">
                    <p className="text-xs font-semibold text-slate-300">Live Status Tracker:</p>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-[11px]">
                      <div className={`p-2 rounded-xl border ${currentStep >= 1 ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                        1. Placed
                      </div>
                      <div className={`p-2 rounded-xl border ${currentStep >= 2 ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                        2. Confirmed
                      </div>
                      <div className={`p-2 rounded-xl border ${currentStep >= 3 ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                        3. Preparing
                      </div>
                      <div className={`p-2 rounded-xl border ${currentStep >= 4 ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                        4. Out for Delivery
                      </div>
                      <div className={`p-2 rounded-xl border col-span-2 sm:col-span-1 ${currentStep >= 5 ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                        5. Completed
                      </div>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
