import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { MerchItem, MerchCategory } from '../types.ts';
import {
  Heart,
  ShoppingBag,
  Sparkles,
  Check,
  X,
  Plus,
  Minus,
  Shield,
  Search,
  Maximize2,
  Tag,
  Layers,
} from 'lucide-react';

export const MerchStoreView: React.FC = () => {
  const {
    merch,
    selectedMerchId,
    setSelectedMerchId,
    addToCart,
    setActiveView,
    setSelectedCatId,
    formatCurrency,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [modalMerch, setModalMerch] = useState<MerchItem | null>(null);

  // Configuration state inside modal
  const [chosenSize, setChosenSize] = useState<string>('');
  const [chosenColor, setChosenColor] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  const categories = useMemo(() => {
    const set = new Set<string>();
    merch.forEach((m) => set.add(m.category));
    return ['All', ...Array.from(set)];
  }, [merch]);

  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const filteredMerch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return merch.filter((item) => {
      const matchCat = selectedCategory === 'All' || item.category === selectedCategory;
      if (!q) return matchCat;
      const matchSearch =
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.material.toLowerCase().includes(q) ||
        item.rescueImpact.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [merch, selectedCategory, searchQuery]);

  const highlightMatch = (text: string, query: string) => {
    const cleanQuery = query.trim();
    if (!cleanQuery) return text;
    const escaped = cleanQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
    return parts.map((part, idx) =>
      part.toLowerCase() === cleanQuery.toLowerCase() ? (
        <mark key={idx} className="bg-[#FCE3C8] text-[#281B15] px-0.5 rounded-xs font-semibold">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const openModal = (item: MerchItem) => {
    setModalMerch(item);
    setChosenSize(item.sizes[0] || 'Standard');
    setChosenColor(item.colors[0]?.name || 'Default');
    setQuantity(1);
  };

  const closeModal = () => {
    setModalMerch(null);
    setSelectedMerchId(null);
  };

  React.useEffect(() => {
    if (selectedMerchId) {
      const target = merch.find((m) => m.id === selectedMerchId);
      if (target) {
        openModal(target);
      }
    }
  }, [selectedMerchId, merch]);

  const handleAddToCart = () => {
    if (!modalMerch) return;
    addToCart({
      id: 'cart-item-' + Date.now(),
      merchId: modalMerch.id,
      merchTitle: modalMerch.title,
      imageUrl: modalMerch.imageUrl,
      size: chosenSize || 'Standard',
      color: chosenColor || 'Default',
      unitPrice: modalMerch.price,
      quantity,
    });
    closeModal();
  };

  return (
    <section id="merch-store-section" className="py-12 bg-[#FAF7F2] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#E8DFD8]">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#C45A2C] uppercase tracking-wider">
              <span>CAThography Souvenir Shop</span>
              <span aria-hidden="true">·</span>
              <span>Laoag City, Ilocos Norte</span>
            </div>
            <h2 className="font-serif-brand text-3xl sm:text-4xl font-bold text-[#281B15] tracking-tight">
              CAThography Souvenir Shop
            </h2>
            <p className="text-sm text-[#6B5C52] max-w-xl">
              Cat-themed shirts, hoodies, tote bags, ceramic mugs, and keepsakes crafted as our sustainable rescue livelihood. Proceeds directly cover daily cat food, litter, vaccinations, spay/neuter (kapon), and veterinary care for our 60+ rescues at the CAThography Cat Cabin.
            </p>
          </div>

          <div className="text-xs font-mono text-[#7A6B62] tabular-nums self-start md:self-end">
            Showing <strong className="text-[#281B15]">{filteredMerch.length}</strong> of{' '}
            <strong className="text-[#281B15]">{merch.length}</strong> items
          </div>
        </div>

        {/* Real-Time Search Bar & Category Filter Bar */}
        <div className="bg-[#FFFDFB] p-4 rounded-2xl border border-[#E0D5CB] shadow-xs space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8C7D73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="search"
              aria-label="Search merchandise by name or description"
              placeholder="Search merchandise by product name, description, material, or rescue impact..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setSearchQuery('');
                }
              }}
              className="w-full pl-10 pr-24 py-3 text-sm bg-[#FAF7F2] border border-[#E0D5CB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C45A2C]/30 focus:border-[#C45A2C] text-[#281B15] placeholder-[#8C7D73] transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#5C4D43] hover:text-[#281B15] bg-[#EAE1D7] hover:bg-[#DDD1C4] rounded-md transition-colors"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            ) : (
              <span className="hidden sm:inline-block absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-mono text-[#9C8E84] pointer-events-none">
                Real-time filter
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Category Filters */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#2A1B14] text-[#FAF7F2] shadow-xs'
                      : 'bg-[#F2ECE4] text-[#5C4D43] hover:bg-[#EAE2D7] hover:text-[#281B15]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {searchQuery.trim() && (
              <div className="flex items-center gap-2 text-xs text-[#6B5C52] shrink-0">
                <span>
                  Filtered by <strong className="text-[#281B15]">"{searchQuery.trim()}"</strong>
                </span>
                <span className="font-mono text-[#C45A2C] font-bold tabular-nums">
                  ({filteredMerch.length} {filteredMerch.length === 1 ? 'match' : 'matches'})
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Merchandise Grid */}
        {filteredMerch.length === 0 ? (
          <div className="text-center py-20 bg-[#F5EFEB] rounded-2xl border border-dashed border-[#D8CCC0] space-y-3">
            <ShoppingBag className="w-8 h-8 text-[#A8988C] mx-auto" />
            <h3 className="font-serif-brand text-lg font-bold text-[#281B15]">
              No merchandise matches "{searchQuery.trim() || selectedCategory}"
            </h3>
            <p className="text-xs text-[#7A6B62]">
              Try searching for another product name, keyword, or category.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-[#C45A2C] underline pt-1"
            >
              Reset search & filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredMerch.map((item) => (
              <article
                key={item.id}
                className="bg-[#FFFDFB] rounded-2xl overflow-hidden border border-[#E8DFD8] hover:shadow-xl transition-all duration-300 flex flex-col group"
              >
                {/* Product Image */}
                <div
                  onClick={() => openModal(item)}
                  className="relative aspect-[4/3] bg-[#EAE2D7] overflow-hidden cursor-pointer"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  {item.badge && (
                    <div className="absolute top-3 left-3 bg-[#2A1B14] text-[#FAF7F2] text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
                      {item.badge}
                    </div>
                  )}
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 text-white p-1.5 rounded-md backdrop-blur-sm">
                    <Maximize2 className="w-4 h-4" />
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#7A6B62]">
                      <span className="font-medium text-[#C45A2C]">{item.category}</span>
                      <span className="font-mono text-[#281B15] font-bold text-base tabular-nums">
                        {formatCurrency(item.price)}
                      </span>
                    </div>

                    <h3
                      onClick={() => openModal(item)}
                      className="font-serif-brand text-xl font-bold text-[#281B15] group-hover:text-[#C45A2C] cursor-pointer transition-colors leading-snug"
                    >
                      {highlightMatch(item.title, searchQuery)}
                    </h3>

                    <p className="text-xs text-[#5C4D43] leading-relaxed line-clamp-2">
                      {highlightMatch(item.description, searchQuery)}
                    </p>

                    {/* Rescue Impact Callout */}
                    <div className="p-2.5 bg-[#FAF0E6] rounded-lg border border-[#EED7C5] flex items-start gap-2 text-[11px] text-[#7A3614]">
                      <Heart className="w-3.5 h-3.5 fill-[#C45A2C] text-[#C45A2C] shrink-0 mt-0.5" />
                      <span>{item.rescueImpact}</span>
                    </div>
                  </div>

                  {/* Card Footer: Color previews and Add CTA */}
                  <div className="pt-3 border-t border-[#F0E8E0] flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {item.colors.map((c) => (
                        <span
                          key={c.name}
                          className="w-3.5 h-3.5 rounded-full border border-stone-300"
                          style={{ backgroundColor: c.hex }}
                          title={c.name}
                        />
                      ))}
                    </div>

                    <button
                      onClick={() => openModal(item)}
                      className="px-4 py-2 bg-[#2A1B14] hover:bg-[#C45A2C] text-[#FAF7F2] text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                    >
                      <span>Select Options</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Merchandise Purchase / Customizer Modal */}
        {modalMerch && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
            <div className="bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#E0D5CB] w-full max-w-3xl max-h-[92vh] overflow-y-auto relative flex flex-col md:flex-row">
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 z-20 p-2 text-[#4A3B32] hover:text-[#281B15] bg-[#FAF7F2]/80 hover:bg-[#FAF7F2] rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Left Column: Image preview */}
              <div className="md:w-1/2 p-6 md:p-8 flex flex-col items-center justify-center bg-[#F3ECE4]/60 border-b md:border-b-0 md:border-r border-[#E8DFD8]">
                <div className="w-full max-w-sm space-y-4">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden shadow-md bg-[#241913]">
                    <img
                      src={modalMerch.imageUrl}
                      alt={modalMerch.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E8DFD8] text-xs space-y-1">
                    <p className="font-semibold text-[#281B15]">Material & Craftsmanship:</p>
                    <p className="text-[#5C4D43] text-[11px]">{modalMerch.material}</p>
                  </div>

                  {modalMerch.featuredCatId && (
                    <button
                      onClick={() => {
                        if (modalMerch.featuredCatId) {
                          setSelectedCatId(modalMerch.featuredCatId);
                          setActiveView('cats');
                          closeModal();
                        }
                      }}
                      className="text-xs font-semibold text-[#C45A2C] hover:underline flex items-center justify-center gap-1 mx-auto"
                    >
                      <Heart className="w-3.5 h-3.5 fill-[#C45A2C]" />
                      <span>Meet the sanctuary cat who inspired this design →</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column: Size, Color & Quantity */}
              <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-[#C45A2C] uppercase tracking-wider">
                      <span>{modalMerch.category}</span>
                      {modalMerch.badge && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#281B15] font-semibold">{modalMerch.badge}</span>
                        </>
                      )}
                    </div>

                    <h3 className="font-serif-brand text-2xl font-bold text-[#281B15] mt-1">
                      {modalMerch.title}
                    </h3>

                    <p className="font-serif-brand text-2xl font-bold text-[#C45A2C] mt-2 tabular-nums">
                      {formatCurrency(modalMerch.price)}
                    </p>
                  </div>

                  <p className="text-xs text-[#5C4D43] leading-relaxed">
                    {modalMerch.description}
                  </p>

                  <div className="p-3 bg-[#FAF0E6] rounded-xl border border-[#EED7C5] flex items-start gap-2 text-xs text-[#7A3614]">
                    <Heart className="w-4 h-4 fill-[#C45A2C] text-[#C45A2C] shrink-0 mt-0.5" />
                    <span>{modalMerch.rescueImpact}</span>
                  </div>

                  {/* Size Selector */}
                  {modalMerch.sizes.length > 0 && (
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-[#281B15] flex justify-between">
                        <span>Select Size:</span>
                        <span className="text-[#7A6B62] font-normal">{chosenSize}</span>
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {modalMerch.sizes.map((size) => (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setChosenSize(size)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                              chosenSize === size
                                ? 'bg-[#2A1B14] text-white border-[#2A1B14]'
                                : 'bg-[#FFFDFB] text-[#4A3B32] border-[#E0D5CB] hover:bg-[#F3ECE4]'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Color Selector */}
                  {modalMerch.colors.length > 0 && (
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-[#281B15] flex justify-between">
                        <span>Select Colorway:</span>
                        <span className="text-[#7A6B62] font-normal">{chosenColor}</span>
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {modalMerch.colors.map((color) => (
                          <button
                            key={color.name}
                            type="button"
                            onClick={() => setChosenColor(color.name)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border flex items-center gap-2 transition-all ${
                              chosenColor === color.name
                                ? 'border-[#C45A2C] bg-[#FAF0E6] text-[#281B15]'
                                : 'border-[#E0D5CB] bg-[#FFFDFB] text-[#5C4D43] hover:bg-[#F3ECE4]'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-stone-300 shrink-0"
                              style={{ backgroundColor: color.hex }}
                            />
                            <span>{color.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Purchase Bar */}
                <div className="pt-4 border-t border-[#E8DFD8] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-[#7A6B62]">Quantity</p>
                      <div className="flex items-center gap-3 bg-[#F0E8E0] p-1 rounded-lg mt-1">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          className="p-1 hover:bg-[#E2D8CE] rounded text-[#281B15]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold px-2 tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => q + 1)}
                          className="p-1 hover:bg-[#E2D8CE] rounded text-[#281B15]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-[#7A6B62]">Total</p>
                      <p className="font-serif-brand text-2xl font-bold text-[#281B15] tabular-nums">
                        {formatCurrency(modalMerch.price * quantity)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="w-full py-3 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag · {formatCurrency(modalMerch.price * quantity)}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
