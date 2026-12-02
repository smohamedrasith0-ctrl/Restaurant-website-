import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import MenuSection from './components/MenuSection';
import ReservationSection from './components/ReservationSection';
import AboutSection from './components/AboutSection';
import GallerySection from './components/GallerySection';
import ContactSection from './components/ContactSection';
import TestimonialsSection from './components/TestimonialsSection';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import OrderTrackingModal from './components/OrderTrackingModal';
import AuthModal from './components/AuthModal';
import AdminLoginModal from './components/AdminLoginModal';
import AdminDashboard from './components/AdminDashboard';
import Footer from './components/Footer';
import { FoodItem, Category, CartItem, User } from './types';
import { Sparkles, ArrowRight, Star, Award, ShieldCheck, Clock, ChefHat } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTabState] = useState<string>('home');
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);

  const setActiveTab = (tab: string) => {
    if (tab === 'admin' && user?.role !== 'admin') {
      setIsAdminLoginOpen(true);
      return;
    }
    setActiveTabState(tab);
  };
  const [user, setUser] = useState<User | null>(null);
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutData, setCheckoutData] = useState({
    subtotal: 0,
    tax: 0,
    deliveryFee: 0,
    discount: 0,
    total: 0,
    orderType: 'delivery' as 'delivery' | 'takeaway',
    couponCode: ''
  });

  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchInitialData();
  }, [user]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (user?.role === 'admin') {
          setActiveTabState('admin');
        } else {
          setIsAdminLoginOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [user]);

  const fetchInitialData = async () => {
    try {
      const [catRes, foodRes, setRes] = await Promise.all([
        fetch('/api/categories').then(r => r.json()),
        fetch('/api/food').then(r => r.json()),
        fetch('/api/settings').then(r => r.json())
      ]);
      setCategories(catRes);
      setFoodItems(foodRes);
      setSettings(setRes);

      if (user) {
        const cartRes = await fetch(`/api/cart/${user.id}`).then(r => r.json());
        setCartItems(cartRes);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = async (item: FoodItem, quantity: number, instructions: string) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    try {
      await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: user.id,
          food_id: item.id,
          quantity,
          custom_instructions: instructions
        })
      });
      const cartRes = await fetch(`/api/cart/${user.id}`).then(r => r.json());
      setCartItems(cartRes);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateQuantity = async (cartId: number, newQty: number) => {
    // For simplicity, re-add or delete and re-add or handle in backend
    // Or we can just update quantity via cart endpoint if needed
    // Let's implement quantity update by deleting and re-inserting or updating
    const item = cartItems.find(c => c.id === cartId);
    if (!item) return;
    try {
      await fetch(`/api/cart/${cartId}`, { method: 'DELETE' });
      await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: user?.id || 2,
          food_id: item.food_id,
          quantity: newQty,
          custom_instructions: item.custom_instructions
        })
      });
      const cartRes = await fetch(`/api/cart/${user?.id || 2}`).then(r => r.json());
      setCartItems(cartRes);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveItem = async (cartId: number) => {
    try {
      await fetch(`/api/cart/${cartId}`, { method: 'DELETE' });
      const cartRes = await fetch(`/api/cart/${user?.id || 2}`).then(r => r.json());
      setCartItems(cartRes);
    } catch (err) {
      console.error(err);
    }
  };

  const handleProceedToCheckout = (data: typeof checkoutData) => {
    setCheckoutData(data);
    setIsCheckoutOpen(true);
  };

  const handleOrderSuccess = (_orderNum: string) => {
    setCartItems([]);
    setActiveTab('orders');
  };

  const handleLogout = () => {
    setUser(null);
    setCartItems([]);
    setActiveTab('home');
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-amber-500 selection:text-slate-950">
      
      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={cartCount}
        setIsCartOpen={setIsCartOpen}
        user={user}
        setIsAuthOpen={setIsAuthOpen}
        onLogout={handleLogout}
        restaurantName={settings.restaurant_name}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
      />

      {/* Main Content Router */}
      <main>
        {activeTab === 'home' && (
          <div>
            <Hero
              setActiveTab={setActiveTab}
              heroTitle={settings.hero_title}
              heroSubtitle={settings.tagline}
            />

            {/* Featured Dishes Preview */}
            <section className="py-20 bg-slate-900 text-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="space-y-3">
                    <span className="text-amber-400 font-semibold tracking-widest text-xs uppercase bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                      Chef's Specials
                    </span>
                    <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white">
                      Featured Culinary Masterpieces
                    </h2>
                  </div>
                  <button
                    onClick={() => setActiveTab('menu')}
                    className="px-6 py-3 rounded-full bg-slate-950 border border-amber-500/40 text-amber-400 font-bold text-xs hover:bg-amber-500/10 transition-all flex items-center space-x-2 w-fit"
                  >
                    <span>View Complete Menu</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {foodItems.filter(f => f.is_bestseller).slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-xl hover:border-amber-500/40 transition-all group flex flex-col justify-between"
                    >
                      <div className="relative h-60 overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
                        <div className="absolute bottom-3 right-3">
                          <span className="px-3.5 py-1.5 rounded-xl bg-slate-900/90 border border-amber-500/40 text-amber-400 font-bold text-base backdrop-blur-md shadow-lg">
                            ₹{item.price.toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <div className="p-6 space-y-3">
                        <h3 className="text-xl font-serif font-bold text-white group-hover:text-amber-300 transition-colors">
                          {item.name}
                        </h3>
                        <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">
                          {item.description}
                        </p>
                        <button
                          onClick={() => setActiveTab('menu')}
                          className="w-full py-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:bg-amber-400 transition-colors mt-2"
                        >
                          Order Online
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <AboutSection />
            <GallerySection />
            <TestimonialsSection />
          </div>
        )}

        {activeTab === 'menu' && (
          <MenuSection
            categories={categories}
            foodItems={foodItems}
            onAddToCart={handleAddToCart}
            user={user}
            setIsAuthOpen={setIsAuthOpen}
          />
        )}

        {activeTab === 'reservation' && <ReservationSection />}
        {activeTab === 'about' && <AboutSection />}
        {activeTab === 'gallery' && <GallerySection />}
        {activeTab === 'contact' && <ContactSection />}
        
        {activeTab === 'orders' && (
          <OrderTrackingModal
            userId={user?.id || 2}
            onBackToMenu={() => setActiveTab('menu')}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboard
            onSettingsUpdated={fetchInitialData}
          />
        )}
      </main>

      {/* Cart Slide-over Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        checkoutData={checkoutData}
        currentUser={user}
        onOrderSuccess={handleOrderSuccess}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
        }}
      />

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onAdminSuccess={(adminUser) => {
          setUser(adminUser);
          setActiveTabState('admin');
        }}
      />

      {/* Footer */}
      <Footer setActiveTab={setActiveTab} restaurantName={settings.restaurant_name} settings={settings} />

    </div>
  );
}
