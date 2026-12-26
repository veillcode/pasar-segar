import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type Titik = { lat: number; lng: number };
const AWAL: Titik = { lat: -6.2, lng: 106.816 }; // Jakarta

export function MapPicker({ value, onChange }: { value?: Titik; onChange: (t: Titik) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const pin = useRef<L.CircleMarker | null>(null);
  const kirim = useRef(onChange);
  kirim.current = onChange;
  const [pesan, setPesan] = useState("");

  useEffect(() => {
    const m = L.map(el.current!).setView(AWAL, 11);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(m);
    m.on("click", (e: L.LeafletMouseEvent) => kirim.current({ lat: e.latlng.lat, lng: e.latlng.lng }));
    map.current = m;
    return () => { m.remove(); map.current = null; pin.current = null; };
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m || !value) return;
    if (pin.current) pin.current.setLatLng(value);
    else pin.current = L.circleMarker(value, { radius: 10, color: "#fff", weight: 3, fillColor: "#dc2626", fillOpacity: 1 }).addTo(m);
    m.setView(value, Math.max(m.getZoom(), 16));
  }, [value?.lat, value?.lng]);

  const lokasiSaya = () => {
    if (!navigator.geolocation) return setPesan("Browser tidak mendukung lokasi.");
    setPesan("Mencari lokasi...");
    navigator.geolocation.getCurrentPosition(
      (p) => { setPesan(""); kirim.current({ lat: p.coords.latitude, lng: p.coords.longitude }); },
      () => setPesan("Lokasi tidak bisa diambil. Ketuk peta saja."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div className="space-y-1.5">
      <div ref={el} className="isolate h-48 w-full rounded-xl border border-border" />
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground">{pesan || (value ? "Titik sudah dipilih" : "Ketuk peta untuk pasang titik")}</span>
        <button type="button" onClick={lokasiSaya} className="shrink-0 font-semibold text-primary">Pakai lokasi saya</button>
      </div>
    </div>
  );
}
