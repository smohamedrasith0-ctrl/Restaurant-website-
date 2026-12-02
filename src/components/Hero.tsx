import { Sparkles, ArrowRight, Star, Award, ShieldCheck, Clock } from 'lucide-react';

interface HeroProps {
  setActiveTab: (tab: string) => void;
  heroTitle?: string;
  heroSubtitle?: string;
}

export default function Hero({ setActiveTab, heroTitle, heroSubtitle }: HeroProps) {
  return (
    <div className="relative bg-slate-950 text-white overflow-hidden">
      {/* Background Image with Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=1920"
          alt="Luxury Restaurant Dining"
          className="w-full h-full object-cover object-center opacity-40 scale-105 animate-pulse duration-[10000ms]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-slate-950/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/60" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
        <div className="max-w-3xl space-y-8">
          
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs sm:text-sm font-medium backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
            <span>Award-Winning Fine Dining & Master Culinary Arts</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-bold tracking-tight text-white leading-[1.1]">
            {heroTitle || 'A Symphony of Flavors & Elegance'}
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-slate-300 font-sans max-w-2xl leading-relaxed">
            {heroSubtitle || 'Immerse your senses in handcrafted culinary masterpieces prepared by world-renowned chefs using rare organic ingredients.'}
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-4 sm:space-y-0 sm:space-x-5 pt-4">
            <button
              onClick={() => setActiveTab('menu')}
              className="px-8 py-4 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-base tracking-wide shadow-xl shadow-amber-500/25 hover:from-amber-400 hover:to-amber-500 transition-all flex items-center justify-center space-x-2 group"
            >
              <span>Order Online Now</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => setActiveTab('reservation')}
              className="px-8 py-4 rounded-full bg-slate-900/90 border border-amber-500/40 text-amber-400 font-semibold text-base tracking-wide backdrop-blur-md hover:bg-amber-500/10 transition-all flex items-center justify-center space-x-2"
            >
              <span>Book a Table</span>
            </button>
          </div>

          {/* Highlights Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-12 border-t border-slate-800/80">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              </div>
              <div>
                <p className="text-white font-bold text-base">4.9 / 5.0</p>
                <p className="text-xs text-slate-400">Over 2,400 Reviews</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <p className="text-white font-bold text-base">Michelin Star</p>
                <p className="text-xs text-slate-400">Excellence Award</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-white font-bold text-base">100% Organic</p>
                <p className="text-xs text-slate-400">Farm to Table</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-white font-bold text-base">Fast Delivery</p>
                <p className="text-xs text-slate-400">Within 35 mins</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
