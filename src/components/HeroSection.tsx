import React from 'react';
import { useApp } from '../context/AppContext.tsx';
import { ArrowRight, Heart, Shield, Shirt, MapPin } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const { setActiveView, setSelectedCatId, formatCurrency } = useApp();

  return (
    <section className="relative overflow-hidden pt-8 pb-14 md:py-16 bg-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Split Screen Hero: Left Column Typography, Right Column Visual Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Left Column: Typographic Hierarchy */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C45A2C] uppercase">
              <span>CAThography Cat Cabin</span>
              <span aria-hidden="true">·</span>
              <span>Laoag City, Ilocos Norte</span>
            </div>

            <h1 className="font-serif-brand text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#281B15] leading-[1.12] text-balance">
              Every Souvenir Directly Feeds, Shelters, and Heals a Rescued Cat.
            </h1>

            <p className="text-base sm:text-lg text-[#5A4B42] leading-relaxed max-w-2xl font-light">
              Welcome to <strong className="font-semibold text-[#281B15]">CAThography</strong>. What began from a personal love of taking pictures of our own cats grew into the <strong className="font-semibold text-[#281B15]">CAThography Cat Cabin</strong>—founded in 2018 by independent rescuer <strong className="font-semibold text-[#281B15]">Sheena Leigh Cabuyaban</strong> in Laoag City, Ilocos Norte. Every purchase from our <strong className="font-semibold text-[#281B15]">Souvenir Shop</strong> sustains food, litter, vaccinations, spay/neuter (kapon), and veterinary care for our 60+ rescued and special-needs cats.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => {
                  setActiveView('merch');
                  const el = document.getElementById('merch-store-section');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-3.5 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-sm font-semibold rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-2"
              >
                <Shirt className="w-4 h-4" />
                <span>Shop Souvenir Goods</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setActiveView('cats');
                  setSelectedCatId('cat-barnaby');
                }}
                className="px-6 py-3.5 bg-[#F0E6DC] hover:bg-[#E5D8CC] text-[#281B15] text-sm font-semibold rounded-lg transition-colors flex items-center gap-2"
              >
                <Heart className="w-4 h-4 text-[#C45A2C]" />
                <span>Meet Our Cat Cabin Rescues</span>
              </button>
            </div>

            <div className="pt-3 text-xs text-[#7A6B62] flex items-center gap-4 flex-wrap">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#C45A2C]" />
                Laoag City, Ilocos Norte, PH
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#C45A2C]" />
                Cage-Free Cat Cabin & Retirement Home
              </span>
              <span aria-hidden="true">·</span>
              <span>Spay & Neuter (Kapon) Advocacy</span>
            </div>
          </div>

          {/* Right Column: Hero Visual Showcase */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="relative rounded-2xl overflow-hidden bg-[#241913] shadow-xl border border-[#E0D5CB] group">
              <div className="aspect-[4/3] lg:aspect-[4/5] w-full relative">
                <img
                  src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1200&q=80"
                  alt="CAThography Souvenir Shop Heavyweight Hoodie"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none" />

                {/* Scrim Overlay */}
                <div className="absolute bottom-0 inset-x-0 p-6 text-white space-y-2">
                  <div className="flex items-center gap-2 text-xs text-amber-200/90 font-medium tracking-wide">
                    <span>CATHOGRAPHY SOUVENIR SHOP</span>
                    <span aria-hidden="true">·</span>
                    <span>RESCUE LIVELIHOOD</span>
                  </div>
                  <h3 className="font-serif-brand text-xl sm:text-2xl font-bold leading-snug">
                    “The Solarium Sovereign” Hoodie
                  </h3>
                  <p className="text-xs text-white/80 line-clamp-2">
                    Cat-themed apparel from our Souvenir Shop—proceeds directly sustain daily meals, litter, vaccinations, and veterinary care at the Cat Cabin.
                  </p>
                  <div className="pt-1 flex items-center justify-between text-xs">
                    <span className="text-amber-300 font-semibold">{formatCurrency(2850)} · Funds {formatCurrency(850)} Vet & Kapon Care</span>
                    <button
                      onClick={() => {
                        setActiveView('merch');
                      }}
                      className="underline hover:text-amber-200 transition-colors"
                    >
                      View Merch Options →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Key Metrics Strip Below Hero Split */}
        <div className="mt-14 pt-8 border-t border-[#E8DFD8] grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="space-y-1">
            <p className="font-serif-brand text-2xl sm:text-3xl font-bold text-[#281B15] tabular-nums">
              64+
            </p>
            <p className="text-xs text-[#7A6B62] font-medium uppercase tracking-wider">
              Rescued Cats in the Cat Cabin
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-serif-brand text-2xl sm:text-3xl font-bold text-[#C45A2C] tabular-nums">
              Est. 2018
            </p>
            <p className="text-xs text-[#7A6B62] font-medium uppercase tracking-wider">
              Laoag City, Ilocos Norte
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-serif-brand text-2xl sm:text-3xl font-bold text-[#281B15] tabular-nums">
              Cage-Free
            </p>
            <p className="text-xs text-[#7A6B62] font-medium uppercase tracking-wider">
              Refuge & Special-Needs Home
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-serif-brand text-2xl sm:text-3xl font-bold text-[#281B15] tabular-nums">
              100%
            </p>
            <p className="text-xs text-[#7A6B62] font-medium uppercase tracking-wider">
              Sustains Food, Vet & Kapon Care
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
