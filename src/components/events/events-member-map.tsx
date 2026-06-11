"use client";

import { MapContainer, Marker, Popup, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { MeetupStatus, Member } from "@/types/member";
import { yiwuMeetupEvent } from "@/data/event-yiwu";

const statusLabel: Record<MeetupStatus, string> = {
  yes: "愿意参加",
  maybe: "暂不确定",
  no: "暂时来不了",
};

const markerColors: Record<MeetupStatus, string> = {
  yes: "#22c55e",
  maybe: "#f59e0b",
  no: "#71717a",
};

function createIcon(color: string, size = 12) {
  return L.divIcon({
    className: "",
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:2px solid rgba(255,255,255,0.9);box-shadow:0 2px 8px rgba(0,0,0,0.4)"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

const venueIcon = L.divIcon({
  className: "",
  html: `<div style="width:18px;height:18px;border-radius:50%;background:#5E6AD2;border:3px solid white;box-shadow:0 0 12px rgba(94,106,210,0.8)"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

interface EventsMemberMapProps {
  members: Member[];
  className?: string;
  height?: string;
}

export function EventsMemberMap({
  members,
  className,
  height = "420px",
}: EventsMemberMapProps) {
  const mappable = members.filter(
    (m) => m.meetupOriginLat != null && m.meetupOriginLng != null,
  );

  return (
    <div className={className}>
      <div
        className="overflow-hidden rounded-xl border border-[var(--border)] [&_.leaflet-container]:z-0"
        style={{ height }}
      >
        <MapContainer
          center={[yiwuMeetupEvent.venueLat, yiwuMeetupEvent.venueLng]}
          zoom={5}
          scrollWheelZoom
          className="h-full w-full"
          style={{ background: "#0a0a0a" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          <Marker
            position={[yiwuMeetupEvent.venueLat, yiwuMeetupEvent.venueLng]}
            icon={venueIcon}
          >
            <Popup>
              <strong>{yiwuMeetupEvent.title}</strong>
              <br />
              {yiwuMeetupEvent.venue}
            </Popup>
          </Marker>
          {mappable.map((m) => (
            <Marker
              key={m.id}
              position={[m.meetupOriginLat!, m.meetupOriginLng!]}
              icon={createIcon(markerColors[m.meetupStatus])}
            >
              <Popup>
                <strong>{m.name}</strong>
                <br />
                {m.title}
                <br />
                出发地：{m.meetupOriginCity || "—"}
                <br />
                {statusLabel[m.meetupStatus]}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-[var(--muted)]">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#5E6AD2]" /> 活动地（义乌）
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> 愿意参加
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> 暂不确定
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-500" /> 暂时来不了
        </span>
      </div>
    </div>
  );
}

interface DraggablePickerProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}

function DraggableMarker({ lat, lng, onChange }: DraggablePickerProps) {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    },
  });

  return (
    <Marker
      position={[lat, lng]}
      icon={createIcon("#5E6AD2", 14)}
      draggable
      eventHandlers={{
        dragend: (e) => {
          const { lat: newLat, lng: newLng } = e.target.getLatLng();
          onChange(newLat, newLng);
        },
      }}
    />
  );
}

export function MeetupMapPicker({
  lat,
  lng,
  onChange,
  height = "220px",
}: DraggablePickerProps & { height?: string }) {
  return (
    <div
      className="overflow-hidden rounded-lg border border-[var(--border)] [&_.leaflet-container]:z-0"
      style={{ height }}
    >
      <MapContainer center={[lat, lng]} zoom={8} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
        <DraggableMarker lat={lat} lng={lng} onChange={onChange} />
      </MapContainer>
    </div>
  );
}
