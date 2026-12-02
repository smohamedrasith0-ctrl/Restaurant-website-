import { useState, useEffect } from 'react';
import { GalleryItem } from '../types';
import { Sparkles, Image as ImageIcon } from 'lucide-react';

export default function GallerySection() {
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [filter, setFilter] = useState<string>('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    try {
      const res = await fetch('/api/gallery');
      const data = await res.json();
      setGallery(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['All', 'Interior', 'Food', 'Chef & Kitchen', 'Exterior', 'Events'];

  const filteredGallery = filter === 'All' ? gallery : gallery.filter(g => g.category === filter);

  return (
    <section className="py-20 bg-slate-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <span className="text-amber-400 font-semibold tracking-widest text-xs uppercase bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            Visual Journey
          </span>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white">
            Explore Our Gallery & Ambience
          </h2>
          <p className="text-slate-400 text-sm sm:text-base">
            Take a visual tour of our luxurious dining halls, exquisite plating, and vibrant culinary atmosphere.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center justify-center space-x-2 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                filter === cat
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="text-center py-20 text-slate-400">Loading gallery...</div>
        ) : filteredGallery.length === 0 ? (
          <div className="text-center py-20 text-slate-400">No images found in this category.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGallery.map((item) => (
              <div
                key={item.id}
                className="group relative h-72 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-900"
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
                
                <div className="absolute bottom-0 left-0 right-0 p-6 space-y-1 transform group-hover:-translate-y-1 transition-transform">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/20">
                    {item.category}
                  </span>
                  <h3 className="text-lg font-serif font-bold text-white pt-1">{item.title}</h3>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}
