import React, { useEffect, useState } from "react";
import EarthquakeMap from "./EarthquakeMap";
import axios from "axios";

const USGS_URL =
  "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";

export default function App() {
  const [quakes, setQuakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [minMag, setMinMag] = useState(0);

  useEffect(() => {
    async function fetchQuakes() {
      setLoading(true);
      try {
        const res = await axios.get(USGS_URL);
        // res.data.features is the array of quakes
        setQuakes(res.data.features || []);
      } catch (err) {
        console.error("Failed to fetch USGS data", err);
      } finally {
        setLoading(false);
      }
    }
    fetchQuakes();
  }, []);

  const filtered = quakes.filter(
    (f) => (f.properties && f.properties.mag) >= minMag
  );

  return (
    <div className="app">
      <header className="header">
        <h1>Earthquake Visualizer</h1>
        <p className="sub">Recent earthquakes (past day) • Data from USGS</p>
      </header>

      <div className="controls">
        <label>
          Minimum magnitude: <strong>{minMag}</strong>
        </label>
        <input
          type="range"
          min="0"
          max="8"
          step="0.1"
          value={minMag}
          onChange={(e) => setMinMag(parseFloat(e.target.value))}
        />
      </div>

      <div className="main">
        <aside className="sidebar">
          <h2>Events ({filtered.length})</h2>
          {loading ? (
            <p>Loading…</p>
          ) : filtered.length === 0 ? (
            <p>No events match the filter.</p>
          ) : (
            <ul className="event-list">
              {filtered.map((feat) => {
                const { id } = feat;
                const p = feat.properties || {};
                const coords = feat.geometry?.coordinates || [];
                const mag = p.mag?.toFixed(1);
                const place = p.place || "Unknown location";
                const time = p.time ? new Date(p.time).toLocaleString() : "-";
                return (
                  <li key={id} className="event-item">
                    <div>
                      <strong> M{mag} </strong> — {place}
                      <div className="small">{time}</div>
                    </div>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link"
                    >
                      Details
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        <section className="map-wrap">
          <EarthquakeMap features={filtered} />
        </section>
      </div>

      <footer className="footer">
        <small>
          Data: USGS • Feed: all_day.geojson • Built for Casey, Geography student
        </small>
      </footer>
    </div>
  );
}
