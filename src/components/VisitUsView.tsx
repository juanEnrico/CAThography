import React, { useState, useEffect, useCallback } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  useMapsLibrary,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { useApp } from '../context/AppContext.tsx';
import {
  MapPin,
  Navigation,
  Compass,
  Heart,
  Mail,
  ExternalLink,
  Layers,
  Crosshair,
  Stethoscope,
  ShoppingBag,
  Plane,
  AlertCircle,
  Loader2,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';

interface ResolvedPlace {
  id: string;
  displayName: string;
  formattedAddress: string;
  position: google.maps.LatLngLiteral;
  googleMapsURI?: string;
  businessStatus?: string;
  isExactSanctuaryMatch?: boolean;
}

type NearbyCategoryId = 'vet' | 'pet_store' | 'airport';

interface NearbyCategoryConfig {
  id: NearbyCategoryId;
  label: string;
  query: string;
  color: string;
}

const NEARBY_CATEGORIES: NearbyCategoryConfig[] = [
  {
    id: 'vet',
    label: 'Veterinary Clinics',
    query: 'veterinary clinic in Laoag City, Ilocos Norte, Philippines',
    color: '#059669',
  },
  {
    id: 'pet_store',
    label: 'Pet Supplies',
    query: 'pet supply store in Laoag City, Ilocos Norte, Philippines',
    color: '#D97706',
  },
  {
    id: 'airport',
    label: 'Transit & Airport',
    query: 'Laoag International Airport, Ilocos Norte, Philippines',
    color: '#2563EB',
  },
];

const ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

function isQuotaError(err: unknown): boolean {
  const msg =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'object' && err !== null
      ? JSON.stringify(err)
      : String(err);
  const lower = msg.toLowerCase();
  return (
    lower.includes('resource_exhausted') ||
    lower.includes('over_query_limit') ||
    lower.includes('quota') ||
    lower.includes('429')
  );
}

interface SanctuaryMapCanvasProps {
  mapTypeId: 'roadmap' | 'hybrid' | 'satellite';
  sanctuaryPlace: ResolvedPlace | null;
  onSanctuaryResolved: (place: ResolvedPlace | null) => void;
  onSearchStatusChange: (status: 'loading' | 'ready' | 'error', message?: string) => void;
  nearbyPlaces: ResolvedPlace[];
  activeNearbyCategory: NearbyCategoryId | null;
  onNearbyPlacesLoaded: (places: ResolvedPlace[]) => void;
  onNearbyLoadingChange: (loading: boolean) => void;
  recenterSignal: number;
}

const SanctuaryMapCanvas: React.FC<SanctuaryMapCanvasProps> = ({
  mapTypeId,
  sanctuaryPlace,
  onSanctuaryResolved,
  onSearchStatusChange,
  nearbyPlaces,
  activeNearbyCategory,
  onNearbyPlacesLoaded,
  onNearbyLoadingChange,
  recenterSignal,
}) => {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const apiStatus = useApiLoadingStatus();

  const [sanctuaryMarkerRef, sanctuaryMarker] = useAdvancedMarkerRef();
  const [sanctuaryInfoOpen, setSanctuaryInfoOpen] = useState<boolean>(true);
  const [selectedNearbyPlace, setSelectedNearbyPlace] = useState<ResolvedPlace | null>(null);
  const [hasResolvedInitial, setHasResolvedInitial] = useState<boolean>(false);

  // Resolve CAThography Cat Cabin (or Laoag City center) dynamically via Places API (New)
  // Zero hardcoded/LLM-sourced coordinates — all location data originates from Google Maps Platform.
  useEffect(() => {
    if (!placesLib || hasResolvedInitial) return;

    let cancelled = false;

    const resolveSanctuaryLocation = async () => {
      onSearchStatusChange('loading');
      try {
        // First try locating the exact CAThography Cat Cabin listing in Laoag City
        const primaryResponse = await placesLib.Place.searchByText({
          textQuery: 'CAThography Cat Cabin, Laoag City, Ilocos Norte, Philippines',
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'viewport',
            'googleMapsURI',
            'businessStatus',
          ],
          language: 'en',
          region: 'PH',
          maxResultCount: 3,
        });

        let matchedPlace = primaryResponse?.places?.find((p) => {
          const name = (p.displayName || '').toLowerCase();
          const addr = (p.formattedAddress || '').toLowerCase();
          return (
            Boolean(p.location) &&
            (name.includes('cathography') || addr.includes('laoag') || addr.includes('ilocos norte'))
          );
        });

        let isExactMatch = Boolean(
          matchedPlace && (matchedPlace.displayName || '').toLowerCase().includes('cathography')
        );

        // Fallback to Laoag City municipality center via live Places API (New) if no dedicated listing is returned
        if (!matchedPlace || !matchedPlace.location) {
          const fallbackResponse = await placesLib.Place.searchByText({
            textQuery: 'Laoag City, Ilocos Norte, Philippines',
            fields: ['id', 'displayName', 'formattedAddress', 'location', 'viewport', 'googleMapsURI'],
            language: 'en',
            region: 'PH',
            maxResultCount: 1,
          });
          matchedPlace = fallbackResponse?.places?.[0];
          isExactMatch = false;
        }

        if (cancelled) return;

        if (matchedPlace && matchedPlace.location) {
          const position: google.maps.LatLngLiteral = {
            lat: matchedPlace.location.lat(),
            lng: matchedPlace.location.lng(),
          };

          const resolved: ResolvedPlace = {
            id: matchedPlace.id || 'sanctuary-laoag',
            displayName: isExactMatch
              ? matchedPlace.displayName || 'CAThography Cat Cabin'
              : 'CAThography Cat Cabin · Laoag City',
            formattedAddress:
              matchedPlace.formattedAddress || 'Laoag City, Ilocos Norte, Philippines',
            position,
            googleMapsURI: matchedPlace.googleMapsURI || undefined,
            businessStatus: matchedPlace.businessStatus || undefined,
            isExactSanctuaryMatch: isExactMatch,
          };

          onSanctuaryResolved(resolved);
          onSearchStatusChange('ready');
          setHasResolvedInitial(true);

          if (map) {
            map.panTo(position);
            map.setZoom(isExactMatch ? 16 : 14);
          }
        } else {
          onSearchStatusChange(
            'error',
            'Unable to locate Laoag City via Places API right now. Please try again shortly.'
          );
          setHasResolvedInitial(true);
        }
      } catch (err) {
        if (cancelled) return;
        console.error('Places searchByText error:', err);
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onSearchStatusChange(
          'error',
          'Could not load live location details from Google Maps Platform. Please check your connection or API quota.'
        );
        setHasResolvedInitial(true);
      }
    };

    resolveSanctuaryLocation();

    return () => {
      cancelled = true;
    };
  }, [placesLib, map, hasResolvedInitial, onSanctuaryResolved, onSearchStatusChange]);

  // Center map once both map instance and resolved place are available
  useEffect(() => {
    if (map && sanctuaryPlace) {
      map.panTo(sanctuaryPlace.position);
      map.setZoom(sanctuaryPlace.isExactSanctuaryMatch ? 16 : 14);
    }
  }, [map, sanctuaryPlace, recenterSignal]);

  // User-triggered nearby category search in Laoag City (conserves quota — never runs automatically)
  useEffect(() => {
    if (!activeNearbyCategory || !placesLib || !sanctuaryPlace) {
      onNearbyPlacesLoaded([]);
      setSelectedNearbyPlace(null);
      return;
    }

    const category = NEARBY_CATEGORIES.find((c) => c.id === activeNearbyCategory);
    if (!category) return;

    let cancelled = false;

    const searchNearby = async () => {
      onNearbyLoadingChange(true);
      setSelectedNearbyPlace(null);
      try {
        const response = await placesLib.Place.searchByText({
          textQuery: category.query,
          fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
          locationBias: sanctuaryPlace.position,
          language: 'en',
          region: 'PH',
          maxResultCount: 5,
        });

        if (cancelled) return;

        const mapped: ResolvedPlace[] = (response?.places ?? [])
          .filter((p) => Boolean(p.location))
          .map((p, idx) => ({
            id: p.id || `nearby-${activeNearbyCategory}-${idx}`,
            displayName: p.displayName || category.label,
            formattedAddress: p.formattedAddress || 'Laoag City, Ilocos Norte',
            position: {
              lat: p.location!.lat(),
              lng: p.location!.lng(),
            },
            googleMapsURI: p.googleMapsURI || undefined,
          }));

        onNearbyPlacesLoaded(mapped);

        if (map && mapped.length > 0 && typeof google !== 'undefined') {
          const bounds = new google.maps.LatLngBounds();
          bounds.extend(sanctuaryPlace.position);
          mapped.forEach((p) => bounds.extend(p.position));
          map.fitBounds(bounds, 64);
        }
      } catch (err) {
        if (cancelled) return;
        console.error('Nearby Places searchByText error:', err);
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onNearbyPlacesLoaded([]);
      } finally {
        if (!cancelled) {
          onNearbyLoadingChange(false);
        }
      }
    };

    searchNearby();

    return () => {
      cancelled = true;
    };
  }, [
    activeNearbyCategory,
    placesLib,
    sanctuaryPlace,
    map,
    onNearbyPlacesLoaded,
    onNearbyLoadingChange,
  ]);

  const activeCategoryMeta = NEARBY_CATEGORIES.find((c) => c.id === activeNearbyCategory);

  const handleSanctuaryMarkerClick = useCallback(() => {
    setSelectedNearbyPlace(null);
    setSanctuaryInfoOpen(true);
  }, []);

  if (apiStatus === APILoadingStatus.FAILED || apiStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="h-[460px] lg:h-[540px] w-full flex flex-col items-center justify-center bg-[#F5EFEB] text-center p-8 space-y-3">
        <AlertCircle className="w-8 h-8 text-[#C45A2C]" />
        <h3 className="font-serif-brand text-lg font-bold text-[#281B15]">
          Unable to Load Interactive Map
        </h3>
        <p className="text-xs text-[#6B5C52] max-w-md">
          Google Maps Platform could not initialize right now. Please check your network connection or API configuration, or open Laoag City directly in Google Maps below.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-[460px] lg:h-[540px] w-full bg-[#EFE9E1]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={{ lat: 0, lng: 0 }}
        defaultZoom={2}
        mapTypeId={mapTypeId}
        gestureHandling="greedy"
        streetViewControl={true}
        fullscreenControl={true}
        mapTypeControl={false}
        zoomControl={true}
        internalUsageAttributionIds={ATTRIBUTION_IDS}
        className="w-full h-full"
      >
        {sanctuaryPlace && (
          <>
            <AdvancedMarker
              ref={sanctuaryMarkerRef}
              position={sanctuaryPlace.position}
              onClick={handleSanctuaryMarkerClick}
              title={sanctuaryPlace.displayName}
              zIndex={20}
            >
              <Pin
                background="#C45A2C"
                borderColor="#2A1B14"
                glyphColor="#FAF7F2"
                scale={1.25}
              />
            </AdvancedMarker>

            {sanctuaryInfoOpen && sanctuaryMarker && (
              <InfoWindow
                anchor={sanctuaryMarker}
                maxWidth={270}
                onCloseClick={() => setSanctuaryInfoOpen(false)}
              >
                <div className="p-1 space-y-1.5 text-[#281B15]">
                  <p className="font-serif-brand font-bold text-sm leading-snug">
                    {sanctuaryPlace.displayName}
                  </p>
                  <p className="text-[11px] text-[#5C4D43] leading-relaxed">
                    {sanctuaryPlace.formattedAddress}
                  </p>
                  {!sanctuaryPlace.isExactSanctuaryMatch && (
                    <p className="text-[10px] text-[#8C7D73] italic">
                      Exact cabin street address is shared privately upon scheduled visit or supply drop-off to keep our cage-free rescues safe.
                    </p>
                  )}
                  <div className="pt-1">
                    <a
                      href={
                        sanctuaryPlace.googleMapsURI ||
                        `https://www.google.com/maps/dir/?api=1&destination=${sanctuaryPlace.position.lat},${sanctuaryPlace.position.lng}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C45A2C] hover:underline"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </InfoWindow>
            )}
          </>
        )}

        {nearbyPlaces.map((place) => (
          <AdvancedMarker
            key={place.id}
            position={place.position}
            title={place.displayName}
            onClick={() => {
              setSanctuaryInfoOpen(false);
              setSelectedNearbyPlace(place);
            }}
            zIndex={10}
          >
            <Pin
              background={activeCategoryMeta?.color || '#2A1B14'}
              borderColor="#FFFFFF"
              glyphColor="#FFFFFF"
              scale={0.95}
            />
          </AdvancedMarker>
        ))}

        {selectedNearbyPlace && (
          <InfoWindow
            position={selectedNearbyPlace.position}
            maxWidth={250}
            onCloseClick={() => setSelectedNearbyPlace(null)}
          >
            <div className="p-1 space-y-1.5 text-[#281B15]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B62]">
                {activeCategoryMeta?.label || 'Nearby Place'}
              </p>
              <p className="font-serif-brand font-bold text-sm leading-snug">
                {selectedNearbyPlace.displayName}
              </p>
              <p className="text-[11px] text-[#5C4D43] leading-relaxed">
                {selectedNearbyPlace.formattedAddress}
              </p>
              <a
                href={
                  selectedNearbyPlace.googleMapsURI ||
                  `https://www.google.com/maps/dir/?api=1&destination=${selectedNearbyPlace.position.lat},${selectedNearbyPlace.position.lng}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C45A2C] hover:underline pt-0.5"
              >
                <span>Get Directions</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Initial resolving overlay */}
      {!sanctuaryPlace && apiStatus === APILoadingStatus.LOADED && (
        <div className="absolute inset-0 bg-[#FAF7F2]/80 backdrop-blur-[2px] flex items-center justify-center z-10 pointer-events-none">
          <div className="flex items-center gap-2.5 bg-[#FFFDFB] px-4 py-2.5 rounded-xl border border-[#E0D5CB] shadow-sm text-xs font-semibold text-[#281B15]">
            <Loader2 className="w-4 h-4 text-[#C45A2C] animate-spin" />
            <span>Locating CAThography Cat Cabin in Laoag City...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export const VisitUsView: React.FC = () => {
  const { setActiveView } = useApp();

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid' | 'satellite'>('roadmap');
  const [sanctuaryPlace, setSanctuaryPlace] = useState<ResolvedPlace | null>(null);
  const [searchStatus, setSearchStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [searchErrorMessage, setSearchErrorMessage] = useState<string>('');
  const [activeNearbyCategory, setActiveNearbyCategory] = useState<NearbyCategoryId | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<ResolvedPlace[]>([]);
  const [nearbyLoading, setNearbyLoading] = useState<boolean>(false);
  const [recenterSignal, setRecenterSignal] = useState<number>(0);

  const handleSearchStatusChange = useCallback(
    (status: 'loading' | 'ready' | 'error', message?: string) => {
      setSearchStatus(status);
      setSearchErrorMessage(message || '');
    },
    []
  );

  const toggleNearbyCategory = (catId: NearbyCategoryId) => {
    setActiveNearbyCategory((prev) => (prev === catId ? null : catId));
  };

  const directionsHref = sanctuaryPlace
    ? sanctuaryPlace.googleMapsURI ||
      `https://www.google.com/maps/dir/?api=1&destination=${sanctuaryPlace.position.lat},${sanctuaryPlace.position.lng}`
    : 'https://www.google.com/maps/search/?api=1&query=Laoag+City+Ilocos+Norte+Philippines';

  return (
    <section className="py-12 bg-[#FAF7F2] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E8DFD8]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#C45A2C] uppercase tracking-wider">
              <span>Visit Us</span>
              <span aria-hidden="true">·</span>
              <span>Laoag City, Ilocos Norte</span>
            </div>
            <h2 className="font-serif-brand text-3xl sm:text-5xl font-bold text-[#281B15] tracking-tight">
              Find the CAThography Cat Cabin
            </h2>
            <p className="text-sm sm:text-base text-[#5C4D43] leading-relaxed">
              Located in Laoag City, Ilocos Norte, the cage-free CAThography Cat Cabin has cared for abandoned, injured, and special-needs strays since 2018. Explore our area map, plan supply drop-offs, or reach out to schedule a sanctuary visit.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-xs font-semibold rounded-lg shadow-sm transition-colors inline-flex items-center gap-2"
            >
              <Navigation className="w-4 h-4" />
              <span>Get Directions in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={() => {
                setActiveView('contact');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2.5 bg-[#2A1B14] hover:bg-[#3F2A1F] text-[#FAF7F2] text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-[#F59E0B]" />
              <span>Coordinate Visit / Drop-Off</span>
            </button>
          </div>
        </div>

        {/* Main Split Layout: Interactive Map Left (8 cols), Sanctuary Guide Right (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Map Card */}
          <div className="lg:col-span-8 bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] shadow-sm overflow-hidden">
            {/* Map Controls Toolbar */}
            <div className="p-4 bg-[#FFFDFB] border-b border-[#E8DFD8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A6B62] flex items-center gap-1.5 mr-1">
                  <Layers className="w-3.5 h-3.5 text-[#C45A2C]" />
                  <span>Map View:</span>
                </span>
                {(['roadmap', 'hybrid', 'satellite'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setMapTypeId(mode)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md capitalize transition-colors ${
                      mapTypeId === mode
                        ? 'bg-[#2A1B14] text-[#FAF7F2]'
                        : 'bg-[#F3ECE4] text-[#5C4D43] hover:bg-[#EAE1D7]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveNearbyCategory(null);
                  setRecenterSignal((s) => s + 1);
                }}
                disabled={!sanctuaryPlace}
                className="self-start sm:self-auto px-3 py-1.5 text-xs font-semibold bg-[#FAF0E6] hover:bg-[#F3E2D2] disabled:opacity-50 text-[#C45A2C] border border-[#EED7C5] rounded-lg transition-colors inline-flex items-center gap-1.5"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Re-center on Sanctuary</span>
              </button>
            </div>

            {/* Interactive Google Map Viewport */}
            {!apiKey ? (
              <div className="h-[460px] lg:h-[540px] w-full flex flex-col items-center justify-center bg-[#F5EFEB] text-center p-8 space-y-3">
                <AlertCircle className="w-8 h-8 text-[#C45A2C]" />
                <h3 className="font-serif-brand text-lg font-bold text-[#281B15]">
                  Google Maps API Key Required
                </h3>
                <p className="text-xs text-[#6B5C52] max-w-md leading-relaxed">
                  Set <code className="font-mono bg-[#EAE1D7] px-1.5 py-0.5 rounded">VITE_GOOGLE_MAPS_API_KEY</code> in your environment to enable the interactive map of Laoag City.
                </p>
              </div>
            ) : (
              <APIProvider
                apiKey={apiKey}
                language="en"
                region="PH"
                libraries={['marker', 'places']}
              >
                <SanctuaryMapCanvas
                  mapTypeId={mapTypeId}
                  sanctuaryPlace={sanctuaryPlace}
                  onSanctuaryResolved={setSanctuaryPlace}
                  onSearchStatusChange={handleSearchStatusChange}
                  nearbyPlaces={nearbyPlaces}
                  activeNearbyCategory={activeNearbyCategory}
                  onNearbyPlacesLoaded={setNearbyPlaces}
                  onNearbyLoadingChange={setNearbyLoading}
                  recenterSignal={recenterSignal}
                />
              </APIProvider>
            )}

            {/* Explore Nearby in Laoag City Bar */}
            <div className="p-4 bg-[#FAF7F2] border-t border-[#E8DFD8] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#281B15] flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-[#C45A2C]" />
                  <span>Explore Nearby in Laoag City:</span>
                </span>
                {nearbyLoading && (
                  <span className="text-[11px] text-[#7A6B62] inline-flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C45A2C]" />
                    <span>Searching live Google Places...</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {NEARBY_CATEGORIES.map((cat) => {
                  const isActive = activeNearbyCategory === cat.id;
                  const Icon =
                    cat.id === 'vet'
                      ? Stethoscope
                      : cat.id === 'pet_store'
                      ? ShoppingBag
                      : Plane;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      disabled={!sanctuaryPlace || nearbyLoading}
                      onClick={() => toggleNearbyCategory(cat.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all inline-flex items-center gap-1.5 disabled:opacity-50 ${
                        isActive
                          ? 'bg-[#2A1B14] text-[#FAF7F2] border-[#2A1B14]'
                          : 'bg-[#FFFDFB] text-[#4A3B32] border-[#E0D5CB] hover:bg-[#F3ECE4]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {activeNearbyCategory && !nearbyLoading && nearbyPlaces.length > 0 && (
                <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {nearbyPlaces.map((place) => (
                    <a
                      key={place.id}
                      href={
                        place.googleMapsURI ||
                        `https://www.google.com/maps/dir/?api=1&destination=${place.position.lat},${place.position.lng}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 bg-[#FFFDFB] hover:border-[#C45A2C] rounded-xl border border-[#E8DFD8] transition-colors flex items-start justify-between gap-2 text-left"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#281B15] truncate">
                          {place.displayName}
                        </p>
                        <p className="text-[11px] text-[#7A6B62] truncate">
                          {place.formattedAddress}
                        </p>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-[#C45A2C] shrink-0 mt-0.5" />
                    </a>
                  ))}
                </div>
              )}

              {searchStatus === 'error' && searchErrorMessage && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{searchErrorMessage}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Sanctuary Details & Visiting Guidelines */}
          <div className="lg:col-span-4 space-y-6">
            {/* Resolved Sanctuary Location Card */}
            <div className="p-6 bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] shadow-xs space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF0E6] text-[#C45A2C] border border-[#EED7C5] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif-brand text-xl font-bold text-[#281B15]">
                    CAThography Cat Cabin
                  </h3>
                  <p className="text-xs text-[#7A6B62]">
                    Est. 2018 · Independent Cage-Free Sanctuary
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#E8DFD8] space-y-2 text-xs">
                <p className="font-semibold text-[#281B15]">Location Area</p>
                <p className="text-[#5C4D43]">
                  {sanctuaryPlace
                    ? sanctuaryPlace.formattedAddress
                    : 'Laoag City, Ilocos Norte, Philippines'}
                </p>
                {sanctuaryPlace && (
                  <p className="text-[11px] font-mono text-[#8C7D73] tabular-nums">
                    {sanctuaryPlace.position.lat.toFixed(5)}° N,{' '}
                    {sanctuaryPlace.position.lng.toFixed(5)}° E
                  </p>
                )}
              </div>

              <div className="space-y-2.5 text-xs text-[#5C4D43]">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#C45A2C] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong className="text-[#281B15]">By Prior Coordination:</strong> Because the Cat Cabin is a quiet cage-free home for 60+ rescued and special-needs cats, exact drop-off directions are confirmed after you message us.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#C45A2C] shrink-0" />
                  <span className="text-[#281B15] font-medium">
                    sheenaleighcabuyaban535@gmail.com
                  </span>
                </div>
              </div>
            </div>

            {/* Supply Drop-Off & Support Guide */}
            <div className="p-6 bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C45A2C]">
                <Heart className="w-4 h-4 fill-[#C45A2C]" />
                <span>In-Kind Drop-Off Wishlist</span>
              </div>

              <p className="text-xs text-[#5C4D43] leading-relaxed">
                Visiting Laoag City or sending supplies to the Cat Cabin? Our rescues always welcome:
              </p>

              <ul className="space-y-2 text-xs text-[#4A3B32]">
                <li className="p-2.5 bg-[#FAF7F2] rounded-lg border border-[#E8DFD8]">
                  Dry & wet cat food (adult, kitten, and urinary care formulas)
                </li>
                <li className="p-2.5 bg-[#FAF7F2] rounded-lg border border-[#E8DFD8]">
                  Tofu or bentonite cat litter & pet-safe disinfectants
                </li>
                <li className="p-2.5 bg-[#FAF7F2] rounded-lg border border-[#E8DFD8]">
                  Vitamins, dewormers, and recovery pee pads for special-needs cats
                </li>
              </ul>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={() => {
                    setActiveView('contact');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-2.5 px-4 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  Schedule a Visit or Supply Drop-Off
                </button>
                <button
                  onClick={() => {
                    setActiveView('merch');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-2.5 px-4 bg-[#F3ECE4] hover:bg-[#EAE1D7] text-[#281B15] text-xs font-semibold rounded-lg transition-colors"
                >
                  Support via Souvenir Shop
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
