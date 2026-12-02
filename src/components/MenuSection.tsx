import { useState, useMemo } from 'react';
import { Search, Filter, Plus, Check, Sparkles, Flame, Soup, Leaf, Drumstick, UtensilsCrossed, ChefHat, Cake, Coffee, Gift } from 'lucide-react';
import { FoodItem, Category, User } from '../types';

interface MenuSectionProps {
  categories: Category[];
  foodItems: FoodItem[];
  onAddToCart: (item: FoodItem, quantity: number, instructions: string) => void;
  user: User | null;
  setIsAuthOpen: (open: boolean) => void;
}

export default function MenuSection({
  categories,
  foodItems,
  onAddToCart,
  user,
  setIsAuthOpen
}: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegFilter, setVegFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'price-low' | 'price-high' | 'popular'>('default');
  
  // Customization modal state
  const [customizingItem, setCustomizingItem] = useState<FoodItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [instructions, setInstructions] = useState('');
  const [addedNotification, setAddedNotification] = useState<string | null>(null);

  // Helper for category icons
  const getCatIcon = (iconName: string) => {
    switch (iconName) {
      case 'Flame': return <Flame className="w-4 h-4" />;
      case 'Soup': return <Soup className="w-4 h-4" />;
      case 'Leaf': return <Leaf className="w-4 h-4" />;
      case 'Drumstick': return <Drumstick className="w-4 h-4" />;
      case 'UtensilsCrossed': return <UtensilsCrossed className="w-4 h-4" />;
      case 'ChefHat': return <ChefHat className="w-4 h-4" />;
      case 'Cake': return <Cake className="w-4 h-4" />;
      case 'Coffee': return <Coffee className="w-4 h-4" />;
      case 'Gift': return <Gift className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  const filteredItems = useMemo(() => {
    return foodItems.filter((item) => {
      // Category filter
      if (selectedCategory !== 'all' && item.category_slug !== selectedCategory) {
        return false;
      }
      // Search query
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesDesc = item.description?.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc) return false;
      }
      // Veg / Non-veg filter
      if (vegFilter === 'veg' && !item.is_veg) return false;
      if (vegFilter === 'non-veg' && item.is_veg) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'popular') return Number(b.is_bestseller) - Number(a.is_bestseller);
      return 0;
    });
  }, [foodItems, selectedCategory, searchQuery, vegFilter, sortBy]);

  const handleAddToCartClick = (item: FoodItem) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    if (item.custom_options) {
      setCustomizingItem(item);
      setQuantity(1);
      setInstructions('');
    } else {
      onAddToCart(item, 1, '');
      showAddedToast(item.name);
    }
  };

  const handleConfirmCustomization = () => {
    if (customizingItem) {
      onAddToCart(customizingItem, quantity, instructions);
      showAddedToast(customizingItem.name);
      setCustomizingItem(null);
    }
  };

  const showAddedToast = (name: string) => {
    setAddedNotification(`Added ${name} to cart!`);
    setTimeout(() => {
      setAddedNotification(null);
    }, 3000);
  };

  return (
    <section className="py-16 bg-slate-900 text-white min-h-screen relative">
      
      {/* Toast Notification */}
      {addedNotification && (
        <div className="fixed bottom-8 right-8 z-50 bg-amber-500 text-slate-950 px-6 py-3 rounded-xl shadow-2xl font-bold flex items-center space-x-2 animate-bounce">
          <Check className="w-5 h-5" />
          <span>{addedNotification}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-2xl mx-auto mb-12">
          <span className="text-amber-400 font-semibold tracking-widest text-xs uppercase bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            Exquisite Menu
          </span>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white">
            Discover Our Culinary Creations
          </h2>
          <p className="text-slate-400 text-sm sm:text-base">
            Handcrafted with passion using premium international ingredients, authentic spices, and timeless recipes.
          </p>
        </div>

        {/* Search, Filter & Sort Controls */}
        <div className="bg-slate-950/80 p-4 sm:p-6 rounded-2xl border border-slate-800 shadow-xl mb-10 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes, ingredients..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            {/* Veg / Non-Veg Toggle & Sort */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
              <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setVegFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    vegFilter === 'all' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setVegFilter('veg')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    vegFilter === 'veg' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Veg
                </button>
                <button
                  onClick={() => setVegFilter('non-veg')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    vegFilter === 'non-veg' ? 'bg-rose-600 text-white font-bold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Non-Veg
                </button>
              </div>

              {/* Sort Dropdown */}
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
              >
                <option value="default">Sort by: Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none pt-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === 'all'
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>All Dishes</span>
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.slug
                    ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {getCatIcon(cat.icon)}
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Food Items Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-slate-950/40 rounded-3xl border border-slate-800">
            <UtensilsCrossed className="w-12 h-12 text-slate-600 mx-auto mb-4 animate-pulse" />
            <p className="text-lg font-medium text-slate-300">No culinary items found matching your filters.</p>
            <p className="text-xs text-slate-500 mt-1">Try clearing your search or selecting a different category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-xl hover:border-amber-500/40 transition-all duration-300 flex flex-col group"
              >
                {/* Image Container */}
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800'}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />

                  {/* Veg / Non-Veg Badge */}
                  <div className="absolute top-3 left-3">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                      item.is_veg ? 'bg-emerald-600/90 text-white' : 'bg-rose-600/90 text-white'
                    }`}>
                      {item.is_veg ? '🟢 Veg' : '🔴 Non-Veg'}
                    </span>
                  </div>

                  {/* Bestseller Badge */}
                  {Boolean(item.is_bestseller) && (
                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md bg-amber-500 text-slate-950 text-[10px] font-bold uppercase tracking-wider shadow-lg">
                        <Sparkles className="w-3 h-3" />
                        <span>Bestseller</span>
                      </span>
                    </div>
                  )}

                  {/* Price Tag */}
                  <div className="absolute bottom-3 right-3">
                    <span className="px-3.5 py-1.5 rounded-xl bg-slate-900/90 border border-amber-500/40 text-amber-400 font-bold text-base backdrop-blur-md shadow-lg">
                      ₹{item.price.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="text-xs text-amber-400/80 font-medium uppercase tracking-wider">
                      {item.category_name || 'Gourmet Selection'}
                    </div>
                    <h3 className="text-lg font-serif font-bold text-white group-hover:text-amber-300 transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  {/* Add to Cart Button */}
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {item.custom_options ? 'Customisable' : 'Ready to order'}
                    </span>
                    <button
                      onClick={() => handleAddToCartClick(item)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-bold text-xs tracking-wide shadow-md shadow-amber-600/20 hover:from-amber-500 hover:to-amber-400 transition-all flex items-center space-x-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Customization Modal */}
      {customizingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl animate-fadeIn text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-xl font-serif font-bold text-amber-400">Customize Your Dish</h3>
              <button 
                onClick={() => setCustomizingItem(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-base font-bold">{customizingItem.name}</h4>
                <p className="text-xs text-slate-400 mt-1">{customizingItem.description}</p>
                <p className="text-amber-400 font-bold text-lg mt-2">₹{customizingItem.price.toFixed(2)}</p>
              </div>

              {customizingItem.custom_options && (
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <p className="text-xs font-semibold text-slate-300">Available Options:</p>
                  <p className="text-xs text-amber-300 mt-1">{customizingItem.custom_options}</p>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">Special Cooking Instructions</label>
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="e.g. Less spicy, extra sauce, allergy notes..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 h-20"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">Quantity</span>
                <div className="flex items-center space-x-3 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-700">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="text-slate-400 hover:text-white font-bold px-2"
                  >
                    -
                  </button>
                  <span className="text-sm font-bold w-6 text-center">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="text-slate-400 hover:text-white font-bold px-2"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setCustomizingItem(null)}
                className="flex-1 py-3 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmCustomization}
                className="flex-1 py-3 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition-colors"
              >
                Add to Cart (₹{(customizingItem.price * quantity).toFixed(2)})
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
