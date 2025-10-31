import React, { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";

// utility: convert magnitude to radius
function magToRadius(mag) {
    if (!mag && mag !== 0) return 4;
    return Math.max(4, Math.pow(2, mag / 1.5)); // tweak as needed
}

// color by depth
function depthToColor(depth) {
    if (depth === null || depth === undefined) return "#888";
    if (depth < 10) return "#00ff00";
    if (depth < 30) return "#aaff00";
    if (depth < 70) return "#ffd700";
    if (depth < 150) return "#ff8c00";
    return "#ff0000";
}

// optional: fit map to markers on mount/update
function FitBounds({ features }) {
    const map = useMap();

    useEffect(() => {
        if (!features || features.length === 0) return;
        const latlngs = features
            .map((f) => {
                const coords = f.geometry?.coordinates;
                if (!coords) return null;
                return [coords[1], coords[0]];
            })
            .filter(Boolean);
        if (latlngs.length === 0) return;
        const bounds = latlngs.length === 1 ? [latlngs[0], latlngs[0]] : latlngs;
        try {
            map.fitBounds(bounds, { padding: [50, 50] });
        } catch (e) {
            console.warn("fitBounds failed", e);
        }
    }, [features, map]);

    return null;
}

export default function EarthquakeMap({ features = [] }) {
    // default center if no features
    const center = [20, 0];

    return (
        <MapContainer center={center} zoom={2} style={{ height: "100%", width: "100%" }}>
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <FitBounds features={features} />

            {features.map((f) => {
                const { id } = f;
                const p = f.properties || {};
                const coords = f.geometry?.coordinates || [];
                const lon = coords[0];
                const lat = coords[1];
                const depth = coords[2];
                const mag = p.mag;
                const time = p.time ? new Date(p.time).toLocaleString() : "-";
                const place = p.place || "Unknown location";

                return (
                    <CircleMarker
                        key={id}
                        center={[lat, lon]}
                        radius={magToRadius(mag)}
                        pathOptions={{
                            color: depthToColor(depth),
                            fillOpacity: 0.6,
                            weight: 1,
                        }}
                    >
                        <Popup>
                            <div style={{ minWidth: 200 }}>
                                <h3 style={{ margin: "0 0 6px 0" }}>{place}</h3>
                                <div><strong>Magnitude:</strong> {mag}</div>
                                <div><strong>Depth (km):</strong> {depth}</div>
                                <div><strong>Time:</strong> {time}</div>
                                <div style={{ marginTop: 6 }}>
                                    <a href={p.url} target="_blank" rel="noreferrer">Open USGS details</a>
                                </div>
                            </div>
                        </Popup>
                    </CircleMarker>
                );
            })}
        </MapContainer>
    );
}
