import React from 'react';
import { useApp } from '../context/AppContext.tsx';
import { ShieldCheck, ArrowUp, MapPin, Mail } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setActiveView } = useApp();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#241913] text-[#F5EFEB] border-t border-[#3B281E] pt-14 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand & Mission Statement */}
          <div className="md:col-span-5 space-y-4">
            <div>
              <h3 className="font-serif-brand text-2xl font-bold tracking-tight text-[#FAF7F2]">
                CAThography Cat Cabin
              </h3>
              <p className="text-[11px] text-amber-200/80 uppercase tracking-wider mt-0.5">
                Founded 2018 by Sheena Leigh Cabuyaban · Laoag City, Ilocos Norte
              </p>
            </div>
            <p className="text-xs text-[#BFB0A3] leading-relaxed max-w-sm">
              What started from taking pictures of our own cats grew into an independent cage-free sanctuary and retirement home for 60+ rescued and special-needs stray cats. Every purchase from the CAThography Souvenir Shop sustains cat food, litter, vaccinations, spay/neuter (kapon), and veterinary care.
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-200/90 pt-1">
              <ShieldCheck className="w-4 h-4 text-[#C45A2C] shrink-0" />
              <span>Independent Cat Rescue & Spay/Neuter (Kapon) Advocacy · Philippines</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-100/70">
              Cat Cabin & Shop
            </p>
            <ul className="space-y-2 text-xs text-[#D8CCC0]">
              <li>
                <button
                  onClick={() => {
                    setActiveView('merch');
                    scrollToTop();
                  }}
                  className="hover:text-white transition-colors"
                >
                  CAThography Souvenir Shop
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveView('cats');
                    scrollToTop();
                  }}
                  className="hover:text-white transition-colors"
                >
                  Cat Cabin Rescues & Timelines
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveView('social');
                    scrollToTop();
                  }}
                  className="hover:text-white transition-colors"
                >
                  Cat Cabin Dispatches
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveView('visit');
                    scrollToTop();
                  }}
                  className="hover:text-white transition-colors"
                >
                  Visit Us (Laoag City Map)
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveView('contact');
                    scrollToTop();
                  }}
                  className="hover:text-white transition-colors"
                >
                  Support & Merch Inquiries
                </button>
              </li>
            </ul>
          </div>

          {/* Official Channels & Contact */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-100/70">
              Official Channels & Support
            </p>
            <p className="text-xs text-[#BFB0A3] leading-relaxed">
              Follow our daily rescue updates on Facebook (<strong className="text-[#FAF7F2]">CAThography Cat Cabin</strong>), TikTok (<strong className="text-[#FAF7F2]">CAThography</strong> — “Catmom ng TikTok”), and YouTube (<strong className="text-[#FAF7F2]">CAThography Channel</strong>).
            </p>
            <div className="space-y-1.5 pt-1 text-xs text-[#D8CCC0]">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C45A2C] shrink-0" />
                <span>Laoag City, Ilocos Norte, Philippines</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#C45A2C] shrink-0" />
                <span className="text-white">sheenaleighcabuyaban535@gmail.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-[#3B281E] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9C8E84]">
          <p>© {new Date().getFullYear()} CAThography Cat Cabin · Laoag City, Ilocos Norte, Philippines.</p>

          <div className="flex items-center gap-6">
            <button
              onClick={() => {
                setActiveView('admin');
                scrollToTop();
              }}
              className="hover:text-white transition-colors"
            >
              Staff Portal
            </button>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1 hover:text-white transition-colors"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
