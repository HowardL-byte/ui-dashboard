import { useEffect, useMemo, useRef, useState } from "react";
import React from 'react';


type Health = "Healthy" | "Warning" | "Critical";
type Device = {
  deviceId: string;
  name?: string;
  online: boolean;
  health: Health;
  reason?: string;
  ts: string;
  lastMessage?: Record<string, any>;
};

const mockDevices: Device[] = [
  { deviceId: "gw-001", name: "Gateway-001", online: true, health: "Healthy", reason: "",
    ts: new Date().toISOString(), lastMessage: { cpu: 0.23, mem: 0.41, temp: 45.2, uptime: 86400 } },
  { deviceId: "gw-002", name: "Gateway-002", online: true, health: "Warning", reason: "High memory",
    ts: new Date().toISOString(), lastMessage: { cpu: 0.55, mem: 0.86, temp: 61.0, uptime: 1200 } },
  { deviceId: "gw-003", name: "Gateway-003", online: false, health: "Critical", reason: "Service offline",
    ts: new Date(Date.now() - 5 * 60_000).toISOString(), lastMessage: { cpu: 0.00, mem: 0.00, temp: 0, uptime: 0 } },
];

export default function App() {
  const [items, setItems] = useState<Device[]>(mockDevices);
  const [q, setQ] = useState("");
  const [health, setHealth] = useState<"all" | Health>("all");
  const [selected, setSelected] = useState<Device | null>(null);

  // Simulated realtime updates every 3s
  useEffect(() => {
    const id = setInterval(() => {
      setItems(prev => prev.map(d => {
        if (!d.online) return d;
        const r = Math.random();
        return {
          ...d,
          ts: new Date().toISOString(),
          health: r < 0.4 ? "Healthy" : r < 0.75 ? "Warning" : "Critical",
          reason: r < 0.4 ? "" : r < 0.75 ? "High memory" : "High temperature",
        };
      }));
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const filtered = useMemo(() => items.filter(d => {
    if (health !== "all" && d.health !== health) return false;
    const k = q.toLowerCase();
    return !k || d.deviceId.toLowerCase().includes(k) || (d.name ?? "").toLowerCase().includes(k);
  }), [items, q, health]);

  return (
    <div style={{padding: 24}}>
      {/* Top Nav */}
      <div style={{
        background: "#0d1b2a", color: "#fff", padding: "14px 24px",
        borderRadius: 8, fontSize: 20, fontWeight: 600, marginBottom: 20
      }}>
        AI-Powered Edge Device Health Check
      </div>

      {/* Controls */}
      <div style={{display: "flex", gap: 12, marginBottom: 14}}>
        <input
          placeholder="Search deviceId/name..."
          value={q}
          onChange={e => setQ(e.target.value)}
          style={inputStyle}
        />
        <select value={health} onChange={e => setHealth(e.target.value as any)} style={inputStyle}>
          <option value="all">All</option>
          <option value="Healthy">Healthy</option>
          <option value="Warning">Warning</option>
          <option value="Critical">Critical</option>
        </select>
        <div style={{marginLeft: "auto", color: "#6b7280", marginTop: 6}}>
          Realtime: simulated every 3s
        </div>
      </div>

      {/* Table */}
      <table style={table}>
        <thead>
          <tr>
            {["Device", "Online", "Health", "Reason", "Updated"].map((h) =>
              <th key={h} style={th}>{h}</th>
            )}
          </tr>
        </thead>
        <tbody>
          {filtered.map(d => (
            <tr key={d.deviceId}
              style={row}
              onClick={() => setSelected(d)}
            >
              <td style={td}>{d.name ?? d.deviceId}</td>
              <td style={td}>{d.online ? "Online" : "Offline"}</td>
              <td style={td}><Badge h={d.health} /></td>
              <td style={td}>{d.reason || "-"}</td>
              <td style={td}>{new Date(d.ts).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {selected && <Detail device={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function Badge({ h }: { h: Health }) {
  const color = h === "Healthy" ? "#16a34a" : h === "Warning" ? "#eab308" : "#dc2626";
  return <span style={{background: color, padding: "3px 10px", borderRadius: 12, color: "#fff", fontSize: 13}}>{h}</span>;
}

// Detail Drawer
function Detail({ device, onClose }: { device: Device, onClose: () => void }) {
  return (
    <div style={drawer}>
      <div style={drawerHeader}>
        <strong>{device.name}</strong>
        <button onClick={onClose} style={closeBtn}>✕</button>
      </div>
      <div style={{fontSize: 14, marginTop: 10}}>
        <p><b>Status:</b> {device.health}</p>
        <p><b>Reason:</b> {device.reason || "-"}</p>
        <p><b>Updated:</b> {new Date(device.ts).toLocaleString()}</p>

        <h4 style={{marginTop: 20}}>Latest Data</h4>
        <pre style={jsonBox}>{JSON.stringify(device.lastMessage ?? {}, null, 2)}</pre>

        <button style={actionBtn}>Run SSH Diagnostics (Mock)</button>
      </div>
    </div>
  );
}

/* Styles */
const inputStyle = { padding: "8px 12px", borderRadius: 6, border: "1px solid #d1d5db" };
const table: React.CSSProperties = { 
  width: "100%", 
  borderCollapse: "collapse", 
  background: "#fff", 
  borderRadius: 8
};

const th: React.CSSProperties = { 
  textAlign: "left" as const, 
  padding: 12, 
  borderBottom: "1px solid #e5e7eb", 
  background: "#f1f5f9" 
};

const td: React.CSSProperties = { 
  padding: 12, 
  borderBottom: "1px solid #e5e7eb", 
  fontSize: 14 
};

const row: React.CSSProperties = { 
  cursor: "pointer", 
  background: "#fff" 
};

const drawer: React.CSSProperties = { 
  position: "fixed", 
  right: 0, 
  top: 0, 
  bottom: 0, 
  width: 380, 
  background: "#fff", 
  padding: 20, 
  boxShadow: "-2px 0 18px rgba(0,0,0,0.18)" 
};

const drawerHeader = { display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 18 };
const closeBtn = { background: "transparent", border: "none", fontSize: 18, cursor: "pointer" };
const jsonBox = { background: "#f9fafb", padding: 12, borderRadius: 6, fontSize: 13, overflow: "auto" };
const actionBtn = { marginTop: 10, background: "#0d1b2a", color: "#fff", borderRadius: 6, padding: "8px 12px", cursor: "pointer", border: "none" };
