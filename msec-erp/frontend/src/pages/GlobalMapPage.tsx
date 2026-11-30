import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  MapPin,
  Users,
  Briefcase,
  GraduationCap,
  Check,
  UserPlus,
  Navigation,
  ArrowRight,
  Crosshair,
  RotateCcw,
  X,
  PanelRightOpen,
} from 'lucide-react';
import {
  getAllAlumni,
  getConnectedIds,
  toggleConnectedId,
  type AlumniProfile,
} from '../data/msgiCommunityData';

interface GeolocatedAlumnus extends AlumniProfile {
  course?: string;
  latitude?: number;
  longitude?: number;
}

interface CityHubGroup {
  key: string;
  city: string;
  country: string;
  region: string;
  latitude: number;
  longitude: number;
  members: GeolocatedAlumnus[];
}

const CITY_LAT_LNG: Record<string, [number, number]> = {
  chennai: [13.0827, 80.2707],
  bengaluru: [12.9716, 77.5946],
  hyderabad: [17.385, 78.4867],
  mumbai: [19.076, 72.8777],
  'san francisco': [37.7749, -122.4194],
  'new york': [40.7128, -74.006],
  toronto: [43.6532, -79.3832],
  london: [51.5072, -0.1276],
  berlin: [52.52, 13.405],
  dubai: [25.2048, 55.2708],
  singapore: [1.3521, 103.8198],
  sydney: [-33.8688, 151.2093],
};

function enrichCoords(a: GeolocatedAlumnus): GeolocatedAlumnus {
  if (typeof a.latitude === 'number' && typeof a.longitude === 'number') return a;
  const coords = CITY_LAT_LNG[a.city.toLowerCase()] || [13.0827, 80.2707];
  return { ...a, latitude: coords[0], longitude: coords[1] };
}

interface RegionTheme {
  dot: string;
  text: string;
  bg: string;
  border: string;
  gradient: string;
  glow: string;
}

const REGION_THEMES: Record<string, RegionTheme> = {
  india: {
    dot: '#F97316',
    text: '#9A3412',
    bg: 'rgba(255, 247, 237, 0.94)',
    border: '#FB923C',
    gradient: 'linear-gradient(135deg, #F97316, #EA580C)',
    glow: 'rgba(249, 115, 22, 0.38)',
  },
  apac: {
    dot: '#10B981',
    text: '#065F46',
    bg: 'rgba(236, 253, 245, 0.94)',
    border: '#34D399',
    gradient: 'linear-gradient(135deg, #10B981, #059669)',
    glow: 'rgba(16, 185, 129, 0.38)',
  },
  middle_east: {
    dot: '#8B5CF6',
    text: '#5B21B6',
    bg: 'rgba(245, 243, 255, 0.94)',
    border: '#A78BFA',
    gradient: 'linear-gradient(135deg, #8B5CF6, #6D28D9)',
    glow: 'rgba(139, 92, 246, 0.38)',
  },
  europe: {
    dot: '#0284C7',
    text: '#075985',
    bg: 'rgba(240, 249, 255, 0.94)',
    border: '#38BDF8',
    gradient: 'linear-gradient(135deg, #0284C7, #2563EB)',
    glow: 'rgba(2, 132, 199, 0.38)',
  },
  americas: {
    dot: '#E11D48',
    text: '#9F1239',
    bg: 'rgba(255, 241, 242, 0.94)',
    border: '#FB7185',
    gradient: 'linear-gradient(135deg, #F43F5E, #E11D48)',
    glow: 'rgba(225, 29, 72, 0.38)',
  },
};

function getRegionTheme(region: string, country: string): RegionTheme {
  const key = `${region} ${country}`.toLowerCase();
  if (key.includes('india')) return REGION_THEMES.india;
  if (key.includes('dubai') || key.includes('uae') || key.includes('middle')) return REGION_THEMES.middle_east;
  if (key.includes('europe') || key.includes('uk') || key.includes('germany')) return REGION_THEMES.europe;
  if (key.includes('america') || key.includes('usa') || key.includes('canada')) return REGION_THEMES.americas;
  return REGION_THEMES.apac;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const GlobalMapPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const liveLayerRef = useRef<L.LayerGroup | null>(null);
  const hasAutoCenteredLiveRef = useRef(false);
  const followerKey = encodeURIComponent(user?.username || 'default');

  const [alumni, setAlumni] = useState<GeolocatedAlumnus[]>(() => getAllAlumni().map(enrichCoords));
  const [connectedIds, setConnectedIds] = useState<string[]>(() => getConnectedIds());
  const [countryFilter, setCountryFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [selectedCityKey, setSelectedCityKey] = useState('chennai|india');
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [liveLocation, setLiveLocation] = useState<{
    lat: number;
    lng: number;
    accuracy: number;
    isGps: boolean;
    label: string;
  }>({
    lat: 13.0827,
    lng: 80.2707,
    accuracy: 1200,
    isGps: false,
    label: 'Chennai Home Campus',
  });
  const [locatingGps, setLocatingGps] = useState(false);
  const [pinnedCityKey, setPinnedCityKey] = useState<string>(() => {
    try {
      return localStorage.getItem('msgi_user_pinned_city') || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    document.title = 'Global Alumni Map — MSGI Alumni Connect';
    api
      .get('/alumni/map')
      .then((res) => {
        if (Array.isArray(res.data?.pins) && res.data.pins.length > 0) {
          setAlumni(res.data.pins.map(enrichCoords));
        }
      })
      .catch(() => {
        // Fallback offline alumni data already loaded
      });

    api
      .get(`/alumni/directory?follower_key=${followerKey}`)
      .then((res) => {
        if (Array.isArray(res.data?.connectedIds)) {
          setConnectedIds(res.data.connectedIds);
          try {
            localStorage.setItem('msgi_connected_alumni_v1', JSON.stringify(res.data.connectedIds));
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {});
  }, [followerKey]);

  const countries = useMemo(
    () => ['All', ...Array.from(new Set(alumni.map((a) => a.country))).sort()],
    [alumni]
  );

  const cities = useMemo(() => {
    const scoped =
      countryFilter === 'All' ? alumni : alumni.filter((a) => a.country === countryFilter);
    return ['All', ...Array.from(new Set(scoped.map((a) => a.city))).sort()];
  }, [alumni, countryFilter]);

  const filteredAlumni = useMemo(() => {
    return alumni.filter((a) => {
      if (countryFilter !== 'All' && a.country !== countryFilter) return false;
      if (cityFilter !== 'All' && a.city !== cityFilter) return false;
      return true;
    });
  }, [alumni, countryFilter, cityFilter]);

  const cityHubs = useMemo<CityHubGroup[]>(() => {
    const map = new Map<string, CityHubGroup>();
    for (const member of filteredAlumni) {
      const enriched = enrichCoords(member);
      const key = `${enriched.city.toLowerCase()}|${enriched.country.toLowerCase()}`;
      const existing = map.get(key);
      if (existing) {
        existing.members.push(enriched);
      } else {
        map.set(key, {
          key,
          city: enriched.city,
          country: enriched.country,
          region: enriched.region,
          latitude: enriched.latitude ?? 13.0827,
          longitude: enriched.longitude ?? 80.2707,
          members: [enriched],
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.members.length - a.members.length);
  }, [filteredAlumni]);

  const activeHub = useMemo<CityHubGroup | null>(() => {
    return cityHubs.find((h) => h.key === selectedCityKey) || cityHubs[0] || null;
  }, [cityHubs, selectedCityKey]);

  // Initialize real Leaflet map: use CARTO Positron when VITE_CARTO_API_KEY is set, otherwise keyless light-tinted OpenStreetMap
  useEffect(() => {
    if (!mapElRef.current || mapInstanceRef.current) return;

    const map = L.map(mapElRef.current, {
      center: [13.0827, 80.2707],
      zoom: 4.5,
      minZoom: 2,
      maxZoom: 16,
      worldCopyJump: true,
    });

    const cartoApiKey = import.meta.env.VITE_CARTO_API_KEY?.trim();

    if (cartoApiKey) {
      L.tileLayer(
        `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoApiKey)}`,
        {
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          subdomains: 'abcd',
          maxZoom: 19,
        }
      ).addTo(map);
    } else {
      const esriLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: '&copy; Esri, HERE, Garmin, OpenStreetMap contributors',
          maxZoom: 19,
        }
      ).addTo(map);

      let switchedToOsmFallback = false;
      esriLayer.on('tileerror', () => {
        if (switchedToOsmFallback) return;
        switchedToOsmFallback = true;
        map.removeLayer(esriLayer);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map);
      });
    }

    const liveGroup = L.layerGroup().addTo(map);
    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    liveLayerRef.current = liveGroup;
    markersLayerRef.current = layerGroup;

    // Ensure Leaflet measures exact stage container size cleanly on mount & mobile resizes
    const rafId = window.requestAnimationFrame(() => map.invalidateSize());
    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 150);
    const lateResizeTimer = window.setTimeout(() => map.invalidateSize(), 480);
    const handleWindowResize = () => map.invalidateSize();
    window.addEventListener('resize', handleWindowResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && mapElRef.current
        ? new ResizeObserver(() => {
            map.invalidateSize();
          })
        : null;
    if (resizeObserver && mapElRef.current) {
      resizeObserver.observe(mapElRef.current);
    }

    // Watch live browser GPS so the map automatically feels locked onto user's live location
    let watchId: number | null = null;
    if ('geolocation' in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude, accuracy } = pos.coords;
          setLiveLocation({
            lat: latitude,
            lng: longitude,
            accuracy: Math.max(40, Math.round(accuracy || 80)),
            isGps: true,
            label: `Live GPS (±${Math.round(accuracy || 50)}m)`,
          });
          if (!hasAutoCenteredLiveRef.current) {
            hasAutoCenteredLiveRef.current = true;
            map.flyTo([latitude, longitude], 6.5, { duration: 1.25 });
          }
        },
        () => {
          // Permission denied or unavailable -> keeps smooth live home-campus radar beacon active
        },
        { enableHighAccuracy: true, maximumAge: 15000, timeout: 8000 }
      );
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.clearTimeout(lateResizeTimer);
      window.removeEventListener('resize', handleWindowResize);
      resizeObserver?.disconnect();
      if (watchId !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchId);
      }
      map.remove();
      mapInstanceRef.current = null;
      liveLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Render Live Location pulsing radar beacon + ambient hub connection arcs
  useEffect(() => {
    const liveLayer = liveLayerRef.current;
    if (!liveLayer) return;

    liveLayer.clearLayers();

    // Accuracy halo circle (dark pink to glowing light pink)
    L.circle([liveLocation.lat, liveLocation.lng], {
      radius: liveLocation.isGps ? Math.min(liveLocation.accuracy * 4, 28000) : 45000,
      color: '#BE185D',
      weight: 1.5,
      opacity: 0.48,
      fillColor: '#F472B6',
      fillOpacity: 0.16,
      interactive: false,
    }).addTo(liveLayer);

    // Glowing network flight lines from your live location to active global hubs
    for (const hub of cityHubs) {
      const isSelected = activeHub?.key === hub.key;
      const theme = getRegionTheme(hub.region, hub.country);
      L.polyline(
        [
          [liveLocation.lat, liveLocation.lng],
          [hub.latitude, hub.longitude],
        ],
        {
          color: isSelected ? theme.dot : '#DB2777',
          weight: isSelected ? 2.6 : 1.15,
          opacity: isSelected ? 0.82 : 0.25,
          dashArray: isSelected ? '6 6' : '4 8',
          interactive: false,
        }
      ).addTo(liveLayer);
    }

    // Pulsing Live GPS / User Radar Beacon (deep dark pink -> glowing light pink)
    const liveBeaconHtml = `
      <div style="position:relative;transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;pointer-events:none;">
        <div class="msgi-live-radar-wave" style="position:absolute;width:36px;height:36px;border-radius:999px;background:rgba(244,114,182,0.52);"></div>
        <div style="width:16px;height:16px;border-radius:999px;background:radial-gradient(circle at 35% 35%, #F9A8D4, #9D174D);border:3px solid #FFFFFF;box-shadow:0 4px 18px rgba(219,39,119,0.72), 0 0 16px rgba(244,114,182,0.65);"></div>
        <div style="position:absolute;top:18px;padding:2px 8px;border-radius:999px;background:linear-gradient(135deg, rgba(131,24,67,0.92), rgba(190,24,93,0.9));backdrop-filter:blur(8px);color:#FFFFFF;font-family:Inter,sans-serif;font-size:10px;font-weight:800;white-space:nowrap;border:1px solid rgba(251,207,232,0.55);box-shadow:0 4px 14px rgba(190,24,93,0.35);">
          ${liveLocation.isGps ? '● You (Live)' : '● Live Radar'}
        </div>
      </div>
    `;

    L.marker([liveLocation.lat, liveLocation.lng], {
      icon: L.divIcon({
        className: 'msgi-leaflet-divicon',
        html: liveBeaconHtml,
        iconSize: [0, 0],
      }),
      zIndexOffset: 1000,
    }).addTo(liveLayer);
  }, [liveLocation, cityHubs, activeHub]);

  // Render interactive Leaflet markers cleanly whenever filtered hubs or active selection change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    for (const hub of cityHubs) {
      const isSelected = activeHub?.key === hub.key;
      const isPinned = pinnedCityKey === hub.key;
      const theme = getRegionTheme(hub.region, hub.country);
      const iconHtml = `
        <div style="
          display:inline-flex;
          align-items:center;
          gap:5px;
          padding:${isSelected ? '5px 11px' : '4px 9px'};
          border-radius:999px;
          background:${isSelected ? theme.gradient : theme.bg};
          color:${isSelected ? '#FFFFFF' : theme.text};
          border:1.5px solid ${isPinned ? '#F59E0B' : isSelected ? '#FFFFFF' : theme.border};
          box-shadow:${
            isSelected
              ? `0 8px 20px ${theme.glow}, 0 0 0 3px rgba(255,255,255,0.65)`
              : `0 4px 12px rgba(157,23,77,0.14)`
          };
          font-family:Inter,sans-serif;
          font-size:11px;
          font-weight:800;
          white-space:nowrap;
          cursor:pointer;
          transform:translate(-50%,-50%);
        ">
          <span style="width:8px;height:8px;border-radius:999px;background:${
            isPinned ? '#FBBF24' : isSelected ? '#FFFFFF' : theme.dot
          };box-shadow:${isSelected ? 'none' : `0 0 0 2px ${theme.bg}`};display:inline-block;"></span>
          <span>${hub.city}</span>
          <span style="opacity:0.84;font-weight:700;">(${hub.members.length})</span>
          ${isPinned ? '<span style="color:#F59E0B;font-size:10px;font-weight:900;">★</span>' : ''}
        </div>
      `;

      const marker = L.marker([hub.latitude, hub.longitude], {
        icon: L.divIcon({
          className: 'msgi-leaflet-divicon',
          html: iconHtml,
          iconSize: [0, 0],
        }),
      });

      marker.on('click', () => {
        setSelectedCityKey(hub.key);
        setInspectorOpen(true);
        map.flyTo([hub.latitude, hub.longitude], Math.max(map.getZoom(), 5.5), {
          duration: 0.65,
        });
      });

      marker.addTo(layer);
    }
  }, [cityHubs, activeHub, pinnedCityKey]);

  const handleSelectHubFromControls = (hub: CityHubGroup) => {
    setSelectedCityKey(hub.key);
    setInspectorOpen(true);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([hub.latitude, hub.longitude], 5.5, { duration: 0.65 });
    }
  };

  const handleLocateMe = () => {
    if (!('geolocation' in navigator)) {
      toast.showToast('Centering on your live beacon radius.', 'info');
      if (mapInstanceRef.current) {
        mapInstanceRef.current.flyTo([liveLocation.lat, liveLocation.lng], 7, { duration: 0.85 });
      }
      return;
    }

    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setLiveLocation({
          lat: latitude,
          lng: longitude,
          accuracy: Math.max(40, Math.round(accuracy || 60)),
          isGps: true,
          label: `Live GPS (±${Math.round(accuracy || 50)}m)`,
        });
        setLocatingGps(false);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([latitude, longitude], 8.5, { duration: 1.0 });
        }
        toast.success('Centered on your live GPS location!');
      },
      () => {
        setLocatingGps(false);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([liveLocation.lat, liveLocation.lng], 6, { duration: 0.85 });
        }
        toast.showToast(
          'Browser GPS unavailable — centered on live home radar beacon.',
          'info'
        );
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const handleResetView = () => {
    setCountryFilter('All');
    setCityFilter('All');
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([22, 35], 2.5, { duration: 0.7 });
    }
  };

  const handleToggleConnect = async (alumnus: GeolocatedAlumnus) => {
    try {
      const res = await api.post(
        `/alumni/directory/${alumnus.id}/connect?follower_key=${followerKey}`
      );
      if (Array.isArray(res.data?.connectedIds)) {
        setConnectedIds(res.data.connectedIds);
        try {
          localStorage.setItem('msgi_connected_alumni_v1', JSON.stringify(res.data.connectedIds));
        } catch {
          // ignore
        }
        toast.success(
          res.data.connected
            ? `Connected with ${alumnus.name}`
            : `Removed connection with ${alumnus.name}`
        );
        return;
      }
    } catch {
      // Fallback to local connection state
    }
    const next = toggleConnectedId(alumnus.id);
    setConnectedIds(next);
    toast.success(
      next.includes(alumnus.id)
        ? `Connected with ${alumnus.name}`
        : `Removed connection with ${alumnus.name}`
    );
  };

  const handlePinSelfHere = (hub: CityHubGroup) => {
    setPinnedCityKey(hub.key);
    try {
      localStorage.setItem('msgi_user_pinned_city', hub.key);
    } catch {
      // ignore
    }
    toast.success(`Pinned your MSGI profile location to ${hub.city}, ${hub.country}!`);
  };

  const distanceToActiveKm = activeHub
    ? Math.round(haversineKm(liveLocation.lat, liveLocation.lng, activeHub.latitude, activeHub.longitude))
    : null;

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#EAF2FB]"
      style={{ minHeight: '420px', height: '100%' }}
    >
      {/* FULL-STAGE INTERACTIVE COLORFUL LEAFLET MAP (Sidebar & Top Bar stay visible) */}
      <div
        ref={mapElRef}
        style={{ width: '100%', height: '100%', minHeight: '420px' }}
        className={`msgi-fullscreen-map w-full h-full z-10 bg-[#EAF2FB] ${
          import.meta.env.VITE_CARTO_API_KEY?.trim() ? '' : 'msgi-leaflet-light'
        }`}
      />

      {/* TOP FLOATING LIQUID GLASS LIVE-LOCATION HUD BAR */}
      <div className="pointer-events-none absolute top-2.5 sm:top-3 left-2.5 sm:left-3 right-2.5 sm:right-3 z-30 flex flex-col xl:flex-row xl:items-center justify-between gap-2">
        {/* Left Live GPS Signal Telemetry */}
        <div className="pointer-events-auto inline-flex items-center justify-between gap-2 w-full sm:w-auto sm:self-start">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl bg-white/82 backdrop-blur-xl border border-white/95 shadow-[0_8px_22px_rgba(99,102,241,0.12)]">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-gradient-to-r from-sky-500 to-indigo-600" />
            </span>
            <div className="leading-tight min-w-0">
              <div className="text-[11px] sm:text-xs font-black text-slate-900">MSGI Live Atlas</div>
              <div className="text-[10px] font-bold text-indigo-600 truncate">
                {cityHubs.length} Hubs • {filteredAlumni.length} Alumni
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLocateMe}
            disabled={locatingGps}
            className="sm:hidden neu-btn-primary px-3 py-1.5 !rounded-2xl text-[11px] font-bold gap-1 shrink-0"
          >
            <Crosshair className={`w-3.5 h-3.5 ${locatingGps ? 'animate-spin' : ''}`} />
            <span>{locatingGps ? '...' : 'Locate'}</span>
          </button>
        </div>

        {/* Right Floating Filter + Live Locate Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none w-full xl:w-auto">
          <select
            value={countryFilter}
            onChange={(e) => {
              const chosenCountry = e.target.value;
              setCountryFilter(chosenCountry);
              setCityFilter('All');
              if (chosenCountry !== 'All') {
                const targetMember = alumni.find((a) => a.country === chosenCountry);
                if (targetMember && mapInstanceRef.current) {
                  const enriched = enrichCoords(targetMember);
                  setSelectedCityKey(`${enriched.city.toLowerCase()}|${enriched.country.toLowerCase()}`);
                  setInspectorOpen(true);
                  mapInstanceRef.current.flyTo(
                    [enriched.latitude ?? 13.0827, enriched.longitude ?? 80.2707],
                    4.8,
                    { duration: 0.65 }
                  );
                }
              } else if (mapInstanceRef.current) {
                mapInstanceRef.current.flyTo([22, 35], 2.5, { duration: 0.65 });
              }
            }}
            aria-label="Filter by Country"
            className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-2xl bg-white/85 backdrop-blur-xl border border-white/95 text-[11px] sm:text-xs font-bold text-slate-900 shadow-xs shrink-0 !min-h-[36px]"
          >
            {countries.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Countries' : c}
              </option>
            ))}
          </select>

          <select
            value={cityFilter}
            onChange={(e) => {
              const chosen = e.target.value;
              setCityFilter(chosen);
              if (chosen !== 'All') {
                const found = cityHubs.find((h) => h.city === chosen);
                if (found) handleSelectHubFromControls(found);
              }
            }}
            aria-label="Filter by City"
            className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-2xl bg-white/85 backdrop-blur-xl border border-white/95 text-[11px] sm:text-xs font-bold text-slate-900 shadow-xs shrink-0 !min-h-[36px]"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Cities' : c}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleLocateMe}
            disabled={locatingGps}
            className="hidden sm:inline-flex neu-btn-primary px-3.5 py-2 !rounded-2xl text-xs font-extrabold gap-1.5 shrink-0"
          >
            <Crosshair className={`w-3.5 h-3.5 ${locatingGps ? 'animate-spin' : ''}`} />
            <span>{locatingGps ? 'Locating...' : 'My Live Location'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetView}
            className="neu-btn px-2.5 sm:px-3 py-1.5 sm:py-2 !rounded-2xl text-[11px] sm:text-xs font-extrabold gap-1 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden sm:inline">World</span>
          </button>

          {!inspectorOpen && activeHub && (
            <button
              type="button"
              onClick={() => setInspectorOpen(true)}
              className="neu-btn px-2.5 sm:px-3 py-1.5 sm:py-2 !rounded-2xl text-[11px] sm:text-xs font-extrabold gap-1 shrink-0"
            >
              <PanelRightOpen className="w-3.5 h-3.5 text-sky-600" />
              <span>{activeHub.city}</span>
            </button>
          )}
        </div>
      </div>

      {/* BOTTOM FLOATING QUICK-JUMP LOCATION CHIPS */}
      <div
        className={`pointer-events-none absolute bottom-[74px] md:bottom-4 left-3 z-30 transition-all ${
          inspectorOpen ? 'right-3 lg:right-[385px]' : 'right-3 sm:right-auto sm:max-w-3xl'
        }`}
      >
        <div className="pointer-events-auto flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {cityHubs.slice(0, 6).map((hub) => {
            const active = activeHub?.key === hub.key;
            const theme = getRegionTheme(hub.region, hub.country);
            return (
              <button
                key={hub.key}
                type="button"
                onClick={() => handleSelectHubFromControls(hub)}
                className="px-3 py-2 text-left shrink-0 rounded-2xl border backdrop-blur-2xl transition-all cursor-pointer shadow-[0_8px_20px_rgba(157,23,77,0.12)]"
                style={
                  active
                    ? {
                        background: theme.gradient,
                        borderColor: theme.border,
                        boxShadow: `0 8px 18px ${theme.glow}`,
                      }
                    : {
                        background:
                          'linear-gradient(140deg, rgba(255, 255, 255, 0.72), rgba(255, 237, 213, 0.32), rgba(252, 231, 243, 0.45))',
                        borderColor: 'rgba(255, 255, 255, 0.9)',
                        boxShadow:
                          '0 8px 22px rgba(157, 23, 77, 0.12), inset 0 1.5px 1px rgba(255, 255, 255, 0.96)',
                      }
                }
              >
                <div
                  className={`flex items-center gap-1.5 text-xs font-extrabold truncate ${
                    active ? 'text-white' : 'text-[#7A1442]'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: active ? '#FFFFFF' : theme.dot }}
                  />
                  <span className="truncate">{hub.city}</span>
                </div>
                <div
                  className={`text-[10px] font-bold truncate mt-0.5 ${
                    active ? 'text-white/90' : 'text-[#9D3B68]'
                  }`}
                >
                  {hub.members.length} Alumni
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* FLOATING LIQUID GLASS LOCATION INSPECTOR DRAWER */}
      {inspectorOpen && (
        <div className="absolute right-3 left-3 sm:left-auto bottom-[74px] md:bottom-4 top-auto lg:top-20 sm:w-[360px] z-30 rounded-3xl bg-gradient-to-br from-white/62 via-white/36 to-pink-100/46 backdrop-blur-2xl backdrop-saturate-200 border border-white/90 shadow-[0_22px_54px_rgba(157,23,77,0.18),0_0_32px_rgba(244,114,182,0.2),inset_0_1.5px_1.5px_rgba(255,255,255,0.98),inset_0_-1.5px_2px_rgba(244,114,182,0.22)] p-5 flex flex-col justify-between gap-4 max-h-[62dvh] lg:max-h-none">
          {activeHub ? (
            <>
              <div className="space-y-3 min-h-0 flex flex-col flex-1">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-pink-100/85 text-[#9D174D] border border-pink-200/80 text-[10px] font-bold uppercase tracking-wider">
                      {activeHub.region}
                    </span>
                    <div className="flex items-center gap-2">
                      {distanceToActiveKm !== null && (
                        <span className="text-[11px] font-bold text-[#BE185D]">
                          {distanceToActiveKm < 35
                            ? 'Right near you'
                            : `${distanceToActiveKm.toLocaleString()} km away`}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setInspectorOpen(false)}
                        aria-label="Close city panel"
                        className="w-7 h-7 rounded-xl bg-white/80 hover:bg-white border border-pink-200/70 text-[#831843] flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <h2 className="text-xl font-black text-slate-900 mt-1.5 flex items-center gap-1.5">
                    <MapPin className="w-5 h-5 text-[#BE185D]" />
                    <span>{activeHub.city}</span>
                  </h2>
                  <p className="text-xs text-slate-600 font-medium">
                    {activeHub.country} • {activeHub.members.length} Alumni Here
                  </p>
                </div>

                <div className="space-y-2.5 overflow-y-auto pr-1 flex-1">
                  {activeHub.members.map((member) => {
                    const isConnected = connectedIds.includes(member.id);
                    return (
                      <div
                        key={member.id}
                        className="p-3.5 rounded-2xl bg-gradient-to-br from-white/64 to-pink-50/42 backdrop-blur-xl border border-white/88 space-y-2 shadow-[0_8px_22px_rgba(157,23,77,0.08),inset_0_1.5px_1px_rgba(255,255,255,0.96)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-9 h-9 rounded-xl bg-gradient-to-br from-[#831843] via-[#BE185D] to-[#F472B6] text-white font-black text-xs flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(244,114,182,0.35)]`}
                            >
                              {member.initials}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold text-slate-900 truncate">
                                {member.name}
                              </div>
                              <div className="text-[10.5px] font-bold text-[#9D174D] flex items-center gap-1">
                                <GraduationCap className="w-3 h-3 shrink-0" />
                                <span>
                                  {member.batch} • {member.department}
                                </span>
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleConnect(member)}
                            className={`px-2.5 py-1.5 text-[11px] gap-1 shrink-0 ${
                              isConnected ? 'ios-gloss-btn-emerald' : 'neu-btn-primary'
                            }`}
                          >
                            {isConnected ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>Connected</span>
                              </>
                            ) : (
                              <>
                                <UserPlus className="w-3 h-3" />
                                <span>Connect</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="text-[11.5px] font-semibold text-slate-700 flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-[#BE185D] shrink-0" />
                          <span className="truncate">
                            {member.role} at {member.company}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handlePinSelfHere(activeHub)}
                  className={`flex-1 py-2.5 px-3 text-xs gap-1.5 ${
                    pinnedCityKey === activeHub.key ? 'ios-gloss-btn-emerald' : 'neu-btn-primary'
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>
                    {pinnedCityKey === activeHub.key ? 'Pinned Here ✓' : 'Pin My Location'}
                  </span>
                </button>
                <Link to="/alumni-directory" className="neu-btn py-2.5 px-3.5 text-xs gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#BE185D]" />
                  <span>Directory</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center py-12 space-y-2">
              <MapPin className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-slate-600">No alumni found for that filter</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GlobalMapPage;
