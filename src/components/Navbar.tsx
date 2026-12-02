import { useState } from 'react';
import { ShoppingBag, UtensilsCrossed, Calendar, User as UserIcon, Crown, Menu, X, LogOut, Clock } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  setIsCartOpen: (open: boolean) => void;
  user: User | null;
  setIsAuthOpen: (open: boolean) => void;
  onLogout: () => void;
  restaurantName: string;
  onOpenAdminLogin: () => void;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  cartCount,
  setIsCartOpen,
  user,
  setIsAuthOpen,
  onLogout,
  restaurantName,
  onOpenAdminLogin
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [logoTapCount, setLogoTapCount] = useState(0);

  const handleLogoClick = () => {
    setActiveTab('home');
    const newCount = logoTapCount + 1;
    setLogoTapCount(newCount);
    if (newCount >= 5) {
      setLogoTapCount(0);
      setTimeout(() => {
        onOpenAdminLogin();
      }, 0);
    }
    setTimeout(() => setLogoTapCount(0), 3000);
  };

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'menu', label: 'Menu & Order' },
    { id: 'reservation', label: 'Book Table' },
    { id: 'about', label: 'About Us' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-amber-500/30 text-white shadow-xl shadow-amber-500/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <div 
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={handleLogoClick}
          >
            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-yellow-500 via-amber-400 to-yellow-300 flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:scale-105 transition-transform">
              <UtensilsCrossed className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-serif font-bold tracking-wider bg-gradient-to-r from-yellow-200 via-amber-300 to-yellow-400 bg-clip-text text-transparent">
                {restaurantName || 'AURA GOURMET'}
              </span>
              <span className="block text-[10px] tracking-widest text-amber-300 uppercase font-sans">
                Fine Dining & Lounge
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-6">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => setActiveTab(link.id)}
                className={`px-3 py-2 text-sm font-medium tracking-wide transition-colors relative ${
                  activeTab === link.id
                    ? 'text-amber-300 font-semibold'
                    : 'text-slate-300 hover:text-amber-300'
                }`}
              >
                {link.label}
                {activeTab === link.id && (
                  <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-yellow-400 to-amber-300 rounded-full shadow-sm shadow-amber-400" />
                )}
              </button>
            ))}
          </nav>

          {/* Actions: Cart, User / Auth, Admin */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            
            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-full bg-slate-900 border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 transition-all flex items-center justify-center shadow-sm shadow-amber-500/10"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5 text-amber-300" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 font-bold text-xs w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>



            {/* User Account / Login */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-full bg-slate-900 border border-slate-700 hover:border-amber-500/50 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden lg:inline text-xs font-medium text-slate-200 truncate max-w-[100px]">
                    {user.name}
                  </span>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-2 z-50 text-slate-300">
                    <div className="px-4 py-2 border-b border-slate-800">
                      <p className="text-xs font-semibold text-white">{user.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                      {user.loyalty_points !== undefined && (
                        <p className="mt-1 text-[11px] text-amber-400 font-medium">
                          ⭐ Loyalty Points: {user.loyalty_points}
                        </p>
                      )}
                    </div>
                    
                    <button
                      onClick={() => { setActiveTab('orders'); setUserMenuOpen(false); }}
                      className="w-full text-left px-4 py-2 text-xs hover:bg-slate-800 text-slate-200 flex items-center space-x-2"
                    >
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>My Orders & History</span>
                    </button>

                    {user.role === 'admin' && (
                      <button
                        onClick={() => { setActiveTab('admin'); setUserMenuOpen(false); }}
                        className="w-full text-left px-4 py-2 text-xs hover:bg-slate-800 text-amber-400 flex items-center space-x-2 sm:hidden"
                      >
                        <Crown className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                        <span>Admin Dashboard</span>
                      </button>
                    )}

                    <button
                      onClick={() => { onLogout(); setUserMenuOpen(false); }}
                      className="w-full text-left px-4 py-2 text-xs hover:bg-rose-500/10 text-rose-400 flex items-center space-x-2 border-t border-slate-800"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setIsAuthOpen(true)}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-semibold text-xs tracking-wide shadow-lg shadow-amber-600/20 hover:from-amber-500 hover:to-amber-400 transition-all"
              >
                <UserIcon className="w-4 h-4" />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-amber-400"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-950 border-b border-slate-800 px-4 pt-2 pb-6 space-y-2 animate-fadeIn">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => { setActiveTab(link.id); setMobileMenuOpen(false); }}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === link.id
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              {link.label}
            </button>
          ))}

          {user?.role === 'admin' && (
            <button
              onClick={() => { setActiveTab('admin'); setMobileMenuOpen(false); }}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium flex items-center space-x-2 ${
                activeTab === 'admin'
                  ? 'bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-900 text-amber-300 border border-amber-400/40'
              }`}
            >
              <Crown className="w-4 h-4 text-yellow-300 fill-yellow-300" />
              <span>Admin Dashboard</span>
            </button>
          )}

          {user && (
            <button
              onClick={() => { setActiveTab('orders'); setMobileMenuOpen(false); }}
              className="w-full text-left px-4 py-3 rounded-lg text-sm font-medium bg-slate-900 text-slate-300 flex items-center space-x-2"
            >
              <Clock className="w-4 h-4 text-amber-400" />
              <span>My Orders & History</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
