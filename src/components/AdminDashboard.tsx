import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, ShoppingBag, UtensilsCrossed, Calendar, Users, 
  Tag, Star, Settings, FileText, Plus, Trash2, Edit, Check, X, 
  TrendingUp, DollarSign, Clock, Crown, ArrowUpRight, Download, Eye, EyeOff
} from 'lucide-react';
import { FoodItem, Category, Order, Reservation, Coupon, Review } from '../types';

interface AdminDashboardProps {
  onSettingsUpdated: () => void;
}

export default function AdminDashboard({ onSettingsUpdated }: AdminDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'orders' | 'menu' | 'reservations' | 'customers' | 'coupons' | 'content' | 'reviews' | 'reports'>('overview');
  
  // States
  const [analytics, setAnalytics] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [customers, setCustomers] = useState<any[]>([]);

  // Add Food Modal state
  const [isAddFoodOpen, setIsAddFoodOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<FoodItem | null>(null);
  const [foodForm, setFoodForm] = useState({
    name: '',
    description: '',
    price: 15.00,
    category_id: 1,
    image: '',
    is_veg: true,
    is_bestseller: false,
    is_available: true,
    custom_options: ''
  });

  // Add Coupon Modal state
  const [isAddCouponOpen, setIsAddCouponOpen] = useState(false);
  const [couponForm, setCouponForm] = useState({
    code: '',
    discount_type: 'percentage',
    discount_value: 15,
    min_order: 30,
    expiry_date: '2026-12-31'
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    try {
      const res = await fetch('/api/admin/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, newEmail })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update credentials');
      setPasswordMsg('Admin credentials updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setNewEmail('');
    } catch (err: any) {
      setPasswordMsg(err.message || 'Error updating credentials');
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [anRes, ordRes, foodRes, catRes, resRes, coupRes, revRes, setRes, custRes] = await Promise.all([
        fetch('/api/analytics').then(r => r.json()),
        fetch('/api/orders').then(r => r.json()),
        fetch('/api/food').then(r => r.json()),
        fetch('/api/categories').then(r => r.json()),
        fetch('/api/reservations').then(r => r.json()),
        fetch('/api/coupons').then(r => r.json()),
        fetch('/api/reviews').then(r => r.json()),
        fetch('/api/settings').then(r => r.json()),
        fetch('/api/admin/customers').then(r => r.json()),
      ]);

      setAnalytics(anRes);
      setOrders(ordRes);
      setFoodItems(foodRes);
      setCategories(catRes);
      setReservations(resRes);
      setCoupons(coupRes);
      setReviews(revRes);
      setSettings(setRes);
      setCustomers(custRes);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveFood = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingFood ? `/api/food/${editingFood.id}` : '/api/food';
      const method = editingFood ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(foodForm)
      });
      if (!res.ok) throw new Error('Failed to save food item');

      setIsAddFoodOpen(false);
      setEditingFood(null);
      fetchAllData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteFood = async (id: number) => {
    if (!confirm('Are you sure you want to delete this food item?')) return;
    await fetch(`/api/food/${id}`, { method: 'DELETE' });
    fetchAllData();
  };

  const handleUpdateOrderStatus = async (orderId: number, newStatus: string) => {
    await fetch(`/api/orders/${orderId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    fetchAllData();
  };

  const handleUpdateReservationStatus = async (resId: number, newStatus: string) => {
    await fetch(`/api/reservations/${resId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    fetchAllData();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      alert('Website settings updated successfully!');
      onSettingsUpdated();
    } catch (err) {
      alert('Error updating settings');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(couponForm)
    });
    setIsAddCouponOpen(false);
    fetchAllData();
  };

  const handleDeleteCoupon = async (id: number) => {
    await fetch(`/api/coupons/${id}`, { method: 'DELETE' });
    fetchAllData();
  };

  const handleToggleReview = async (id: number) => {
    await fetch(`/api/reviews/${id}/toggle`, { method: 'PUT' });
    fetchAllData();
  };

  const handleDeleteReview = async (id: number) => {
    await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
    fetchAllData();
  };

  const exportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["OrderNumber,Customer,Total,Status,Date"].join(",") + "\n"
      + orders.map(o => `${o.order_number},"${o.customer_name}",${o.total},${o.order_status},${o.created_at}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "auragourmet_orders_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const navItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Order Management', icon: ShoppingBag },
    { id: 'menu', label: 'Food Menu Management', icon: UtensilsCrossed },
    { id: 'reservations', label: 'Table Reservations', icon: Calendar },
    { id: 'customers', label: 'Registered Customers', icon: Users },
    { id: 'coupons', label: 'Coupons & Offers', icon: Tag },
    { id: 'reviews', label: 'Reviews Moderation', icon: Star },
    { id: 'content', label: 'Website Content', icon: Settings },
    { id: 'reports', label: 'Reports & Analytics', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col md:flex-row">
      
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 p-6 space-y-6">
        <div className="flex items-center space-x-3 pb-6 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-yellow-400 to-amber-500 text-slate-950 flex items-center justify-center font-bold shadow-lg shadow-amber-500/30">
            <Crown className="w-6 h-6 text-slate-950 fill-slate-950" />
          </div>
          <div>
            <h2 className="text-base font-serif font-bold text-white">Admin Control</h2>
            <p className="text-[11px] text-amber-400">Aura Gourmet Center</p>
          </div>
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSubTab(item.id as any)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
                  activeSubTab === item.id
                    ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Admin Content */}
      <main className="flex-1 p-6 sm:p-10 overflow-y-auto space-y-8">
        
        {/* OVERVIEW TAB */}
        {activeSubTab === 'overview' && analytics && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Dashboard Overview</h1>
              <p className="text-xs text-slate-400">Real-time business performance and analytics.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-2 shadow-xl">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-400">Total Revenue</span>
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <DollarSign className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-serif font-bold text-white">₹{analytics.revenue.toFixed(2)}</p>
                <p className="text-[11px] text-emerald-400 flex items-center space-x-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>+14.2% from last month</span>
                </p>
              </div>

              <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-2 shadow-xl">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-400">Total Orders</span>
                  <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-serif font-bold text-white">{analytics.totalOrders}</p>
                <p className="text-[11px] text-amber-400">{analytics.pendingOrders} pending fulfillment</p>
              </div>

              <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-2 shadow-xl">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-400">Active Reservations</span>
                  <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-serif font-bold text-white">{analytics.activeReservations}</p>
                <p className="text-[11px] text-slate-400">Confirmed table bookings</p>
              </div>

              <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-2 shadow-xl">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-400">Registered Customers</span>
                  <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-serif font-bold text-white">{analytics.totalCustomers}</p>
                <p className="text-[11px] text-purple-400">Active dining members</p>
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-6 shadow-xl">
              <h3 className="text-lg font-serif font-bold text-white">Recent Transactions</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="pb-3 font-semibold">Order #</th>
                      <th className="pb-3 font-semibold">Customer</th>
                      <th className="pb-3 font-semibold">Total Amount</th>
                      <th className="pb-3 font-semibold">Date</th>
                      <th className="pb-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-300">
                    {analytics.recentTransactions.map((tx: any) => (
                      <tr key={tx.id} className="hover:bg-slate-800/50">
                        <td className="py-3 font-bold text-amber-400">{tx.order_number}</td>
                        <td className="py-3">{tx.customer_name}</td>
                        <td className="py-3 font-bold text-white">₹{tx.total.toFixed(2)}</td>
                        <td className="py-3 text-slate-400">{new Date(tx.created_at).toLocaleDateString()}</td>
                        <td className="py-3">
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-bold text-[10px]">
                            Paid
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ORDERS TAB */}
        {activeSubTab === 'orders' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Order Management</h1>
                <p className="text-xs text-slate-400">Manage incoming orders and update delivery fulfillment status.</p>
              </div>
              <button
                onClick={exportCSV}
                className="px-4 py-2 bg-slate-900 border border-slate-700 text-amber-400 rounded-xl text-xs font-semibold hover:bg-slate-800 flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-4 shadow-xl">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-800 pb-4">
                    <div>
                      <span className="text-xs font-bold text-amber-400">#{order.order_number}</span>
                      <h4 className="text-base font-bold text-white mt-0.5">{order.customer_name} ({order.phone})</h4>
                      <p className="text-xs text-slate-400">{order.address}</p>
                    </div>

                    <div className="flex items-center space-x-3">
                      <select
                        value={order.order_status}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                        className="bg-slate-950 border border-slate-700 text-amber-400 text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
                      >
                        <option value="Order Placed">Order Placed</option>
                        <option value="Order Confirmed">Order Confirmed</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Ready for pickup / Out for delivery">Out for Delivery</option>
                        <option value="Delivered / Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      <span className="text-sm font-bold text-white">₹{order.total.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-300">
                    <p className="font-semibold text-slate-400 mb-1">Items:</p>
                    <div className="flex flex-wrap gap-2">
                      {JSON.parse(order.items || '[]').map((i: any, idx: number) => (
                        <span key={idx} className="px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-200">
                          {i.quantity}x {i.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FOOD MENU MANAGEMENT TAB */}
        {activeSubTab === 'menu' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Food Menu Management</h1>
                <p className="text-xs text-slate-400">Add, edit, price, and manage availability of food items.</p>
              </div>
              <button
                onClick={() => {
                  setEditingFood(null);
                  setFoodForm({ name: '', description: '', price: 15.00, category_id: 1, image: '', is_veg: true, is_bestseller: false, is_available: true, custom_options: '' });
                  setIsAddFoodOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:bg-amber-400 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Dish</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {foodItems.map((item) => (
                <div key={item.id} className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl flex flex-col justify-between">
                  <div className="relative h-48">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    <div className="absolute top-3 right-3 flex space-x-2">
                      <button
                        onClick={() => {
                          setEditingFood(item);
                          setFoodForm({
                            name: item.name,
                            description: item.description,
                            price: item.price,
                            category_id: item.category_id,
                            image: item.image,
                            is_veg: Boolean(item.is_veg),
                            is_bestseller: Boolean(item.is_bestseller),
                            is_available: Boolean(item.is_available),
                            custom_options: item.custom_options || ''
                          });
                          setIsAddFoodOpen(true);
                        }}
                        className="p-2 rounded-xl bg-slate-950/80 text-amber-400 hover:bg-slate-950"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteFood(item.id)}
                        className="p-2 rounded-xl bg-slate-950/80 text-rose-400 hover:bg-slate-950"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex justify-between items-start">
                      <h3 className="text-base font-bold text-white">{item.name}</h3>
                      <span className="text-amber-400 font-bold text-sm">₹{item.price.toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2">{item.description}</p>
                    <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-800">
                      <span className={item.is_available ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                        {item.is_available ? '🟢 Available' : '🔴 Unavailable'}
                      </span>
                      <span className={item.is_bestseller ? 'text-amber-400 font-bold' : 'text-slate-500'}>
                        {item.is_bestseller ? '★ Bestseller' : ''}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add / Edit Food Modal */}
            {isAddFoodOpen && (
              <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-fadeIn text-white my-8">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <h3 className="text-xl font-serif font-bold text-amber-400">
                      {editingFood ? 'Edit Food Item' : 'Add New Food Item'}
                    </h3>
                    <button onClick={() => setIsAddFoodOpen(false)} className="text-slate-400 hover:text-white">✕</button>
                  </div>

                  <form onSubmit={handleSaveFood} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-300">Dish Name</label>
                      <input
                        type="text"
                        required
                        value={foodForm.name}
                        onChange={(e) => setFoodForm({ ...foodForm, name: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-300">Price (₹)</label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={foodForm.price}
                          onChange={(e) => setFoodForm({ ...foodForm, price: Number(e.target.value) })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-300">Category</label>
                        <select
                          value={foodForm.category_id}
                          onChange={(e) => setFoodForm({ ...foodForm, category_id: Number(e.target.value) })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                        >
                          {categories.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-300">Image URL</label>
                      <input
                        type="text"
                        required
                        value={foodForm.image}
                        onChange={(e) => setFoodForm({ ...foodForm, image: e.target.value })}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-300">Description</label>
                      <textarea
                        required
                        value={foodForm.description}
                        onChange={(e) => setFoodForm({ ...foodForm, description: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500 h-20"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4 pt-2">
                      <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={foodForm.is_veg}
                          onChange={(e) => setFoodForm({ ...foodForm, is_veg: e.target.checked })}
                          className="rounded border-slate-700 text-amber-500 focus:ring-amber-500"
                        />
                        <span>Vegetarian</span>
                      </label>

                      <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={foodForm.is_bestseller}
                          onChange={(e) => setFoodForm({ ...foodForm, is_bestseller: e.target.checked })}
                          className="rounded border-slate-700 text-amber-500 focus:ring-amber-500"
                        />
                        <span>Bestseller</span>
                      </label>

                      <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={foodForm.is_available}
                          onChange={(e) => setFoodForm({ ...foodForm, is_available: e.target.checked })}
                          className="rounded border-slate-700 text-amber-500 focus:ring-amber-500"
                        />
                        <span>Available</span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-4 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:bg-amber-400 transition-colors mt-4"
                    >
                      {editingFood ? 'Save Changes' : 'Create Food Item'}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* RESERVATIONS TAB */}
        {activeSubTab === 'reservations' && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Table Reservations</h1>
              <p className="text-xs text-slate-400">Review, confirm, or reject incoming table booking requests.</p>
            </div>

            <div className="space-y-4">
              {reservations.map((res) => (
                <div key={res.id} className="bg-slate-900 rounded-2xl border border-slate-800 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xl">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-3">
                      <span className="text-xs font-bold text-amber-400">#{res.id}</span>
                      <h4 className="text-base font-bold text-white">{res.customer_name}</h4>
                    </div>
                    <p className="text-xs text-slate-400">
                      📅 {res.date} at {res.time} &bull; 👥 {res.guests} Guests &bull; 📍 {res.seating_preference}
                    </p>
                    {res.special_requests && (
                      <p className="text-xs text-amber-300 italic">Note: {res.special_requests}</p>
                    )}
                  </div>

                  <div className="flex items-center space-x-3">
                    <select
                      value={res.status}
                      onChange={(e) => handleUpdateReservationStatus(res.id, e.target.value)}
                      className="bg-slate-950 border border-slate-700 text-amber-400 text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* COUPONS TAB */}
        {activeSubTab === 'coupons' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Coupons & Offers</h1>
                <p className="text-xs text-slate-400">Create and manage discount codes for customers.</p>
              </div>
              <button
                onClick={() => setIsAddCouponOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:bg-amber-400 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Create Coupon</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {coupons.map((c) => (
                <div key={c.id} className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-4 shadow-xl relative flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-base font-bold text-amber-400 tracking-wider">{c.code}</span>
                      <button onClick={() => handleDeleteCoupon(c.id)} className="text-rose-400 hover:text-rose-300">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-white font-medium">
                      {c.discount_type === 'percentage' ? `${c.discount_value}% OFF` : `$${c.discount_value} OFF`}
                    </p>
                    <p className="text-[11px] text-slate-400">Min. Order: ${c.min_order}</p>
                    <p className="text-[11px] text-slate-400">Expires: {c.expiry_date}</p>
                  </div>
                </div>
              ))}
            </div>

            {isAddCouponOpen && (
              <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl animate-fadeIn text-white">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <h3 className="text-xl font-serif font-bold text-amber-400">Create Discount Coupon</h3>
                    <button onClick={() => setIsAddCouponOpen(false)} className="text-slate-400 hover:text-white">✕</button>
                  </div>

                  <form onSubmit={handleCreateCoupon} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-300">Coupon Code</label>
                      <input
                        type="text"
                        required
                        value={couponForm.code}
                        onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                        placeholder="SUMMER25"
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-300">Type</label>
                        <select
                          value={couponForm.discount_type}
                          onChange={(e: any) => setCouponForm({ ...couponForm, discount_type: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                        >
                          <option value="percentage">Percentage (%)</option>
                          <option value="fixed">Fixed ($)</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-300">Value</label>
                        <input
                          type="number"
                          required
                          value={couponForm.discount_value}
                          onChange={(e) => setCouponForm({ ...couponForm, discount_value: Number(e.target.value) })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-300">Minimum Order ($)</label>
                      <input
                        type="number"
                        required
                        value={couponForm.min_order}
                        onChange={(e) => setCouponForm({ ...couponForm, min_order: Number(e.target.value) })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:bg-amber-400 transition-colors"
                    >
                      Save Coupon
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* REVIEWS TAB */}
        {activeSubTab === 'reviews' && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Reviews Moderation</h1>
              <p className="text-xs text-slate-400">Approve or hide customer reviews displayed on the website.</p>
            </div>

            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="bg-slate-900 rounded-2xl border border-slate-800 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xl">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-base font-bold text-white">{rev.customer_name}</h4>
                      <div className="flex items-center text-amber-400">
                        {[...Array(rev.rating)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />)}
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 italic">"{rev.comment}"</p>
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => handleToggleReview(rev.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                        rev.is_approved ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {rev.is_approved ? 'Approved (Visible)' : 'Hidden'}
                    </button>
                    <button onClick={() => handleDeleteReview(rev.id)} className="p-2 text-rose-400 hover:text-rose-300">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WEBSITE CONTENT TAB */}
        {activeSubTab === 'content' && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Website Content Management</h1>
              <p className="text-xs text-slate-400">Modify restaurant name, hero banners, tagline, and contact info in real-time.</p>
            </div>

            <form onSubmit={handleSaveSettings} className="bg-slate-900 rounded-3xl border border-slate-800 p-8 space-y-6 shadow-2xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Restaurant Name</label>
                  <input
                    type="text"
                    value={settings.restaurant_name || ''}
                    onChange={(e) => setSettings({ ...settings, restaurant_name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Tagline</label>
                  <input
                    type="text"
                    value={settings.tagline || ''}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Hero Title</label>
                  <input
                    type="text"
                    value={settings.hero_title || ''}
                    onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Mobile / Phone Number</label>
                  <input
                    type="text"
                    value={settings.phone || ''}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Contact Email ID</label>
                  <input
                    type="email"
                    value={settings.email || ''}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Physical Address</label>
                  <input
                    type="text"
                    value={settings.address || ''}
                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Instagram URL</label>
                  <input
                    type="text"
                    value={settings.instagram || ''}
                    onChange={(e) => setSettings({ ...settings, instagram: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Facebook URL</label>
                  <input
                    type="text"
                    value={settings.facebook || ''}
                    onChange={(e) => setSettings({ ...settings, facebook: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Twitter / X URL</label>
                  <input
                    type="text"
                    value={settings.twitter || ''}
                    onChange={(e) => setSettings({ ...settings, twitter: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Opening Hours</label>
                  <input
                    type="text"
                    value={settings.opening_hours || ''}
                    onChange={(e) => setSettings({ ...settings, opening_hours: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-8 py-3.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:bg-amber-400 transition-colors"
              >
                Save Changes
              </button>
            </form>

            {/* Admin Credentials Change Form */}
            <form onSubmit={handlePasswordChange} className="bg-slate-900 rounded-3xl border border-amber-500/30 p-8 space-y-6 shadow-2xl mt-8">
              <div>
                <h3 className="text-lg font-serif font-bold text-amber-400">Change Admin Credentials (Email & Password)</h3>
                <p className="text-xs text-slate-400 mt-1">Update your admin login email and security password.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                    <span>Current Admin Password</span>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-amber-400 hover:text-amber-300 flex items-center space-x-1 text-[11px]"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{showPassword ? 'Hide' : 'View'}</span>
                    </button>
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">New Admin Email (Optional)</label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="newadmin@auragourmet.com"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">New Admin Password</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {passwordMsg && (
                <p className={`text-xs font-semibold ${passwordMsg.includes('success') ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {passwordMsg}
                </p>
              )}

              <button
                type="submit"
                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:opacity-95 transition-all"
              >
                Update Admin Credentials
              </button>
            </form>
          </div>
        )}

        {/* REPORTS TAB */}
        {activeSubTab === 'reports' && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Reports & Analytics</h1>
              <p className="text-xs text-slate-400">Download complete financial and order performance reports.</p>
            </div>

            <div className="bg-slate-900 rounded-3xl border border-slate-800 p-8 space-y-6 shadow-2xl">
              <h3 className="text-lg font-serif font-bold text-white">Export Financial & Order Records</h3>
              <p className="text-xs text-slate-400 max-w-xl">
                Generate and download comprehensive CSV spreadsheets containing all customer orders, item breakdowns, payment statuses, and timestamps.
              </p>
              <button
                onClick={exportCSV}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs shadow-xl hover:from-amber-400 hover:to-amber-500 transition-all flex items-center space-x-2 w-fit"
              >
                <Download className="w-4 h-4" />
                <span>Download Complete CSV Report</span>
              </button>
            </div>
          </div>
        )}

        {/* CUSTOMERS TAB */}
        {activeSubTab === 'customers' && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Registered Customers ({customers.length})</h1>
              <p className="text-xs text-slate-400">View all customers who have registered accounts on the website.</p>
            </div>

            <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="pb-3 font-semibold">Customer ID</th>
                      <th className="pb-3 font-semibold">Full Name</th>
                      <th className="pb-3 font-semibold">Email Address</th>
                      <th className="pb-3 font-semibold">Phone Number</th>
                      <th className="pb-3 font-semibold">Loyalty Points</th>
                      <th className="pb-3 font-semibold">Registered Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-300">
                    {customers.map((c: any) => (
                      <tr key={c.id} className="hover:bg-slate-800/50">
                        <td className="py-3 font-bold text-amber-400">#{c.id}</td>
                        <td className="py-3 font-semibold text-white">{c.name}</td>
                        <td className="py-3">{c.email}</td>
                        <td className="py-3">{c.phone || 'N/A'}</td>
                        <td className="py-3 text-amber-300 font-bold">⭐ {c.loyalty_points || 0}</td>
                        <td className="py-3 text-slate-400">{new Date(c.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
