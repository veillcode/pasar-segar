import { useMap, useMapEvents, MapContainer, TileLayer, CircleMarker } from "react-leaflet";
import L, { type LatLngExpression } from "leaflet";
import { MapPin } from "lucide-react";
import { useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { DeliveryCoordinates } from "@/lib/store";

const STARTING_VIEW: LatLngExpression = [-6.4025, 106.7942];

function PickerEvents({ onChange }: { onChange?: (coordinates: DeliveryCoordinates) => void }) {
  const map = useMap();
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useMapEvents({
    click(event) {
      const coordinates = { lat: event.latlng.lat, lng: event.latlng.lng };
      map.setView(event.latlng, map.getZoom());
      onChangeRef.current?.(coordinates);
    },
    dragend() {
      const center = map.getCenter();
      onChangeRef.current?.({ lat: center.lat, lng: center.lng });
    },
  });

  return null;
}

export function DeliveryMap({
  value,
  onChange,
  interactive = true,
  className,
}: {
  value: DeliveryCoordinates | null;
  onChange?: (coordinates: DeliveryCoordinates) => void;
  interactive?: boolean;
  className: string;
}) {
  const center: LatLngExpression = value ? [value.lat, value.lng] : STARTING_VIEW;

  return (
    <div className={`relative overflow-hidden rounded-xl border border-border ${className}`}>
      <MapContainer
        center={center}
        zoom={value ? 16 : 13}
        className="h-full w-full"
        scrollWheelZoom={interactive}
        dragging={interactive}
        doubleClickZoom={interactive}
        touchZoom={interactive}
        zoomControl={interactive}
        keyboard={interactive}
        attributionControl
      >
        <TileLayer
          attribution="&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap contributors</a>"
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {interactive ? (
          <PickerEvents onChange={onChange} />
        ) : value ? (
          <CircleMarker center={[value.lat, value.lng]} radius={8} pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#2e7d32", fillOpacity: 1 }} />
        ) : null}
      </MapContainer>
      {interactive && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-[500] -translate-x-1/2 -translate-y-full text-secondary drop-shadow-md">
          <MapPin className="h-9 w-9 fill-white" strokeWidth={2.25} />
        </div>
      )}
    </div>
  );
}
