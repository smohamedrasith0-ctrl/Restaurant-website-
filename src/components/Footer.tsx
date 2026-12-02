import { UtensilsCrossed, Mail, Phone, MapPin, Instagram, Facebook, Twitter, Crown } from 'lucide-react';

interface FooterProps {
  setActiveTab: (tab: string) => void;
  restaurantName: string;
  settings: Record<string, string>;
}

export default function Footer({ setActiveTab, restaurantName, settings }: FooterProps) {
  return (
    <footer className="bg-slate-950 text-white border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <div 
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => setActiveTab('home')}
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-slate-950 font-bold">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <span className="text-xl font-serif font-bold tracking-wider text-amber-400">
                {restaurantName || 'AURA GOURMET'}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Exquisite fine dining, artisanal flavors, and world-class culinary art in an ambiance of pure luxury.
            </p>
            <div className="flex space-x-3 pt-2">
              <a href={settings.instagram || '#instagram'} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-amber-400 hover:border-amber-500/50 transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href={settings.facebook || '#facebook'} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-amber-400 hover:border-amber-500/50 transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href={settings.twitter || '#twitter'} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-amber-400 hover:border-amber-500/50 transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-sm font-serif font-bold tracking-wider uppercase text-amber-400">Quick Links</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><button onClick={() => setActiveTab('home')} className="hover:text-amber-400 transition-colors">Home</button></li>
              <li><button onClick={() => setActiveTab('menu')} className="hover:text-amber-400 transition-colors">Digital Menu & Ordering</button></li>
              <li><button onClick={() => setActiveTab('reservation')} className="hover:text-amber-400 transition-colors">Table Reservation</button></li>
              <li><button onClick={() => setActiveTab('about')} className="hover:text-amber-400 transition-colors">About Our Chefs</button></li>
              <li><button onClick={() => setActiveTab('gallery')} className="hover:text-amber-400 transition-colors">Photo Gallery</button></li>
              <li><button onClick={() => setActiveTab('contact')} className="hover:text-amber-400 transition-colors">Contact & Location</button></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-4">
            <h4 className="text-sm font-serif font-bold tracking-wider uppercase text-amber-400">Contact Us</h4>
            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{settings.address || '742 Evergreen Terrace, Luxury District, Suite 100'}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{settings.phone || '+91 98765 43210'}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{settings.email || 'reservations@auragourmet.com'}</span>
              </li>
            </ul>
          </div>

          {/* Newsletter Subscription */}
          <div className="space-y-4">
            <h4 className="text-sm font-serif font-bold tracking-wider uppercase text-amber-400">Newsletter</h4>
            <p className="text-xs text-slate-400">Subscribe to receive exclusive tasting event invitations and seasonal menus.</p>
            <form onSubmit={(e) => { e.preventDefault(); alert('Subscribed successfully!'); }} className="space-y-2">
              <input
                type="email"
                required
                placeholder="Your email address"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:bg-amber-400 transition-colors"
              >
                Subscribe Now
              </button>
            </form>
          </div>

        </div>

        <div className="mt-16 pt-8 border-t border-slate-900 text-center text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} {restaurantName || 'AURA GOURMET'}. All rights reserved. Crafted with precision for fine dining.</p>
        </div>
      </div>
    </footer>
  );
}
