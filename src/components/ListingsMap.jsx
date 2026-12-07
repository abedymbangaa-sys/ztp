import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { extractLatLng } from "../lib/mapUtils";
import { listingPath } from "../lib/slug";

// Same self-hosted marker icons as ZanzibarMap. Without this, pages that only
// use ListingsMap would ask Leaflet's bundled code for image paths that Vite
// doesn't serve, leaving pins invisible.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "/leaflet/marker-icon-2x.png",
  iconUrl: "/leaflet/marker-icon.png",
  shadowUrl: "/leaflet/marker-shadow.png",
});

// Renders an interactive Leaflet map with a pin for every listing that has
// real coordinates in its maps_link. Leaflet is imported from npm (same as
// ZanzibarMap) instead of being loaded from a CDN via index.html, so the map
// never depends on a third-party host being reachable.
export default function ListingsMap({ listings, sectionKey }) {
  const mapRef = useRef(null);
  const containerRef = useRef(null);
  const pointCountRef = useRef(0);

  useEffect(() => {
    if (!containerRef.current) return;

    const points = listings
      .map((item) => {
        const coords = extractLatLng(item.maps_link);
        return coords ? { ...coords, item } : null;
      })
      .filter(Boolean);
    pointCountRef.current = points.length;

    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current).setView([-6.1659, 39.2026], 10); // Zanzibar center
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(mapRef.current);
    }

    // Clear old markers before adding new ones (e.g. when filters change)
    mapRef.current.eachLayer((layer) => {
      if (layer instanceof L.Marker) mapRef.current.removeLayer(layer);
    });

    points.forEach(({ lat, lng, item }) => {
      const marker = L.marker([lat, lng]).addTo(mapRef.current);
      const popupDiv = document.createElement("div");
      // Link to the listing's own detail page (/<sectionKey>/<id>), same
      // route GenericCard uses - this used to hardcode "/ad/<id>" (the
      // paid-advertisement route), which sent every listing popup to the
      // wrong page.
      // Prefer the item's own category (needed on pages like /area/:key that
      // mix hotels, tours, restaurants etc in one map) and only fall back to
      // the page-level sectionKey for single-category listing pages.
      const linkCategory = item.category_key || sectionKey;
      // Built with DOM nodes + textContent (NOT innerHTML): listing titles are
      // typed in by business owners, so inserting them as HTML would let a
      // title like <img onerror=...> run script in every visitor's browser.
      const titleEl = document.createElement("strong");
      titleEl.textContent = item.title || "";
      const linkEl = document.createElement("a");
      linkEl.href = listingPath(item, linkCategory);
      linkEl.style.color = "#0f766e";
      linkEl.textContent = "View details \u2192";
      popupDiv.appendChild(titleEl);
      popupDiv.appendChild(document.createElement("br"));
      popupDiv.appendChild(linkEl);
      marker.bindPopup(popupDiv);
    });

    if (points.length > 0) {
      const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
      mapRef.current.fitBounds(bounds, { padding: [30, 30] });
    }
  }, [listings, sectionKey]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  const hasAnyMapsLink = listings.some((item) => !!item.maps_link);

  return (
    <div className="mb-8">
      <div
        ref={containerRef}
        className="w-full h-96 rounded-xl overflow-hidden border border-slate-200"
      />
      {!hasAnyMapsLink && listings.length > 0 && (
        <p className="text-sm text-slate-500 text-center mt-3">
          None of these listings have a map location saved yet, so no pins are shown. Switch to List view to browse them.
        </p>
      )}
    </div>
  );
}
