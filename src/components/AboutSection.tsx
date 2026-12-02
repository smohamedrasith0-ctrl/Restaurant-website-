import { Award, ChefHat, Sparkles, HeartHandshake } from 'lucide-react';

export default function AboutSection() {
  return (
    <section className="py-20 bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Top Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-amber-400 font-semibold tracking-widest text-xs uppercase bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
              Our Heritage & Story
            </span>
            <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white leading-tight">
              A Tradition of Culinary Excellence Since 2012
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Founded by Master Chef Guillaume Vance, Aura Gourmet was conceived with a singular vision: to elevate modern gastronomy by fusing time-honoured artisanal techniques with innovative global flavors.
            </p>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
              Every dish is crafted as a sensory masterpiece, utilizing rare organic produce sourced directly from sustainable local farms and international purveyors.
            </p>

            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-800">
              <div>
                <p className="text-3xl font-serif font-bold text-amber-400">15+</p>
                <p className="text-xs text-slate-400 mt-1">International Master Chefs</p>
              </div>
              <div>
                <p className="text-3xl font-serif font-bold text-amber-400">45k+</p>
                <p className="text-xs text-slate-400 mt-1">Delighted Diners Annually</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-tr from-amber-500/20 to-transparent rounded-3xl blur-2xl" />
            <img
              src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=1000"
              alt="Restaurant Ambience"
              className="relative rounded-3xl border border-slate-800 shadow-2xl w-full h-[400px] sm:h-[500px] object-cover"
            />
          </div>
        </div>

        {/* Philosophy & Chef */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
          <div className="bg-slate-950 p-8 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-serif font-bold text-white">Culinary Philosophy</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              We believe true luxury lies in absolute purity of ingredients, harmonious flavor pairings, and meticulous attention to presentation.
            </p>
          </div>

          <div className="bg-slate-950 p-8 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ChefHat className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-serif font-bold text-white">Master Chefs</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Led by award-winning culinary directors trained in Michelin-starred institutions across Paris, Tokyo, and New York.
            </p>
          </div>

          <div className="bg-slate-950 p-8 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-serif font-bold text-white">Unrivaled Ambience</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Designed by world-class interior architects featuring lush rooftop gardens, private booths, and warm ambient lighting.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}
