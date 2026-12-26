import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { RescueCat, RescueStatus } from '../types.ts';
import {
  Heart,
  MapPin,
  Stethoscope,
  ArrowRight,
} from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeUrl: string;
  beforeCaption: string;
  afterUrl: string;
  afterCaption: string;
  catName: string;
}

const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeUrl,
  beforeCaption,
  afterUrl,
  afterCaption,
  catName,
}) => {
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const handleMove = (clientX: number, rect: DOMRect) => {
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    handleMove(e.touches[0].clientX, rect);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    handleMove(e.clientX, rect);
  };

  return (
    <div className="space-y-3">
      <div
        className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#241913] select-none cursor-ew-resize border border-[#E0D5CB] shadow-md"
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
      >
        {/* "After" Image (Full background) */}
        <img
          src={afterUrl}
          alt={`${catName} after recovery`}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          referrerPolicy="no-referrer"
        />

        {/* "Before" Image (Clipped by slider position) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ width: `${sliderPosition}%` }}
        >
          <img
            src={beforeUrl}
            alt={`${catName} at intake`}
            className="absolute inset-0 w-full h-full object-cover max-w-none pointer-events-none"
            style={{ width: '100%', minWidth: '100%', objectFit: 'cover' }}
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Dividing Line & Grab Handle */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-white shadow-xl cursor-ew-resize flex items-center justify-center pointer-events-none"
          style={{ left: `${sliderPosition}%` }}
        >
          <div className="w-8 h-8 -ml-3.5 bg-[#FAF7F2] text-[#281B15] border-2 border-[#C45A2C] rounded-full shadow-lg flex items-center justify-center text-xs font-bold pointer-events-auto">
            ↔
          </div>
        </div>

        {/* Subtle Floating Labels */}
        <div className="absolute top-3 left-3 bg-black/70 text-amber-200 text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-sm pointer-events-none">
          BEFORE (Intake)
        </div>
        <div className="absolute top-3 right-3 bg-black/70 text-emerald-300 text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-sm pointer-events-none">
          AFTER (Healed)
        </div>
      </div>

      {/* Dynamic Captions based on slider */}
      <div className="flex justify-between items-center text-xs text-[#7A6B62] px-1">
        <span className="max-w-[48%] line-clamp-1">{beforeCaption}</span>
        <span className="max-w-[48%] text-right font-medium text-[#281B15] line-clamp-1">{afterCaption}</span>
      </div>
    </div>
  );
};

export const CatRescueView: React.FC = () => {
  const { cats, selectedCatId, setSelectedCatId, setSelectedMerchId, setActiveView, formatCurrency } = useApp();

  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [activeCatId, setActiveCatId] = useState<string>(selectedCatId || cats[0]?.id || '');

  // Sync selectedCatId if updated elsewhere
  React.useEffect(() => {
    if (selectedCatId) {
      setActiveCatId(selectedCatId);
      const el = document.getElementById('cat-detail-hero');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedCatId]);

  const filteredCats = useMemo(() => {
    if (statusFilter === 'All') return cats;
    return cats.filter((c) => c.status === statusFilter);
  }, [cats, statusFilter]);

  const activeCat = cats.find((c) => c.id === activeCatId) || cats[0];

  const getStatusBadge = (status: RescueStatus) => {
    switch (status) {
      case 'Sanctuary Resident':
        return 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]';
      case 'Quarantine & Intake':
        return 'bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A]';
      case 'Medical Recovery':
        return 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]';
      case 'Special Needs Care':
        return 'bg-[#FAF0E6] text-[#C45A2C] border border-[#EED7C5]';
      default:
        return 'bg-stone-100 text-stone-700';
    }
  };

  return (
    <section className="py-12 bg-[#FAF7F2] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="space-y-3 max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C45A2C] uppercase tracking-wider">
            <span>CAThography Cat Cabin</span>
            <span aria-hidden="true">·</span>
            <span>Laoag City, Ilocos Norte</span>
          </div>
          <h2 className="font-serif-brand text-3xl sm:text-5xl font-bold text-[#281B15] tracking-tight">
            Cat Cabin Rescues & Recovery Journeys
          </h2>
          <p className="text-sm sm:text-base text-[#5C4D43] leading-relaxed">
            Every cat pictured here was rescued from the streets and nursed back to health at the cage-free CAThography Cat Cabin—a safe haven and retirement home in Laoag City for abandoned, injured, and special-needs strays. Slide the transformation viewer to follow their quarantine, vaccination, spay/neuter (kapon), and recovery milestones.
          </p>
        </div>

        {/* Status Filter Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {['All', 'Sanctuary Resident', 'Medical Recovery', 'Quarantine & Intake', 'Special Needs Care'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${
                statusFilter === status
                  ? 'bg-[#2A1B14] text-[#FAF7F2]'
                  : 'bg-[#F2ECE4] text-[#5C4D43] hover:bg-[#EAE2D7]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Cat Selector Ribbon (horizontal cards) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {filteredCats.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCatId(cat.id);
                setSelectedCatId(cat.id);
              }}
              className={`p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                activeCatId === cat.id
                  ? 'border-[#C45A2C] bg-[#FFFDFB] shadow-md ring-1 ring-[#C45A2C]'
                  : 'border-[#E0D5CB] bg-[#F7F2EC] hover:bg-[#FFFDFB]'
              }`}
            >
              <img
                src={cat.afterPhotoUrl}
                alt={cat.name}
                className="w-12 h-12 rounded-lg object-cover shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0">
                <p className="text-sm font-serif-brand font-bold text-[#281B15] truncate">{cat.name}</p>
                <p className="text-[11px] text-[#7A6B62] truncate">{cat.breed.split(' ')[0]}</p>
                <span className={`inline-block text-[9px] px-1.5 py-0.2 rounded mt-0.5 ${getStatusBadge(cat.status)}`}>
                  {cat.status}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Detailed Showcase of Currently Active Cat */}
        {activeCat && (
          <div id="cat-detail-hero" className="bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] shadow-lg p-6 sm:p-10 space-y-10">
            {/* Top Split: Interactive Transformation Slider vs Profile Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Column: Interactive Before/After Slider */}
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-brand text-xl font-bold text-[#281B15]">
                    Interactive Transformation Slider
                  </h3>
                  <span className="text-xs text-[#7A6B62]">Drag slider left or right</span>
                </div>

                <BeforeAfterSlider
                  beforeUrl={activeCat.beforePhotoUrl}
                  beforeCaption={activeCat.beforePhotoCaption}
                  afterUrl={activeCat.afterPhotoUrl}
                  afterCaption={activeCat.afterPhotoCaption}
                  catName={activeCat.name}
                />

                <div className="p-4 bg-[#FAF7F2] rounded-xl border border-[#E8DFD8] flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#7A6B62]">Surgical & Care Fund Raised</p>
                    <p className="text-lg font-serif-brand font-bold text-[#C45A2C] tabular-nums">
                      {formatCurrency(activeCat.sponsoredAmount)} funded
                    </p>
                  </div>
                  {activeCat.featuredMerchId && (
                    <button
                      onClick={() => {
                        if (activeCat.featuredMerchId) {
                          setSelectedMerchId(activeCat.featuredMerchId);
                          setActiveView('merch');
                        }
                      }}
                      className="text-xs font-semibold text-[#281B15] hover:text-[#C45A2C] underline flex items-center gap-1"
                    >
                      <span>Shop {activeCat.name}'s Sanctuary Merch</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column: Bio, Medical Health, and Sanctuary Support CTA */}
              <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <h2 className="font-serif-brand text-3xl sm:text-4xl font-bold text-[#281B15]">
                        {activeCat.name}
                      </h2>
                      <div className="flex items-center gap-2 text-xs text-[#7A6B62] mt-1">
                        <span>{activeCat.breed}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeCat.estimatedAge}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeCat.gender}</span>
                      </div>
                    </div>

                    <span className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusBadge(activeCat.status)}`}>
                      {activeCat.status}
                    </span>
                  </div>

                  {/* Personality Tags */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activeCat.personalityTags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2.5 py-1 bg-[#F2ECE4] text-[#4A3B32] rounded-md font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Rescue Location & Story */}
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center gap-2 text-xs text-[#C45A2C] font-semibold">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{activeCat.rescueLocation}</span>
                    </div>
                    <p className="text-sm text-[#4A3B32] leading-relaxed">
                      {activeCat.story}
                    </p>
                  </div>

                  {/* Medical Clearance Notes */}
                  <div className="p-4 bg-[#F5EFEB] rounded-xl border border-[#E0D5CB] space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#281B15]">
                      <Stethoscope className="w-4 h-4 text-[#C45A2C]" />
                      <span>Veterinary & Health Status</span>
                    </div>
                    <p className="text-xs text-[#5C4D43] leading-relaxed">
                      {activeCat.medicalNotes}
                    </p>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="pt-4 border-t border-[#E8DFD8] flex flex-wrap gap-4">
                  <button
                    onClick={() => {
                      if (activeCat.featuredMerchId) {
                        setSelectedMerchId(activeCat.featuredMerchId);
                      }
                      setActiveView('merch');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex-1 py-3 px-6 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <Heart className="w-4 h-4 fill-white" />
                    <span>Support {activeCat.name} via Merch</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveView('contact');
                      window.scrollTo({ top: 300, behavior: 'smooth' });
                    }}
                    className="py-3 px-5 bg-[#F2ECE4] hover:bg-[#EAE2D7] text-[#281B15] text-xs sm:text-sm font-semibold rounded-lg transition-colors"
                  >
                    Sponsor Sanctuary Care
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Row: Chronological Rescue Milestones Timeline */}
            <div className="pt-8 border-t border-[#E8DFD8] space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-serif-brand text-2xl font-bold text-[#281B15]">
                    Chronological Rescue Timeline
                  </h4>
                  <p className="text-xs text-[#7A6B62]">
                    Every step of recovery verified and documented by our volunteer veterinary team.
                  </p>
                </div>
                <div className="text-xs font-mono text-[#C45A2C]">
                  Intake: {activeCat.intakeDate}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
                {activeCat.milestones.map((milestone, idx) => (
                  <div
                    key={milestone.id}
                    className="p-4 bg-[#FAF7F2] rounded-xl border border-[#E8DFD8] space-y-2 relative"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-[#C45A2C] font-semibold">{milestone.date}</span>
                      <span className="text-[10px] text-[#7A6B62] uppercase tracking-wider bg-[#FFFDFB] px-1.5 py-0.5 rounded">
                        Step 0{idx + 1}
                      </span>
                    </div>

                    <h5 className="font-serif-brand text-sm font-bold text-[#281B15]">
                      {milestone.title}
                    </h5>

                    <p className="text-xs text-[#5C4D43] leading-relaxed">
                      {milestone.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
