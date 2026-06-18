import { useState, useEffect, useCallback } from "react";

const API = "http://localhost:5000/api";

const STATUS_COLOR = {
  hot: { bg: "#FEE2E2", text: "#991B1B", dot: "#EF4444" },
  warm: { bg: "#FEF3C7", text: "#92400E", dot: "#F59E0B" },
  cold: { bg: "#DBEAFE", text: "#1E40AF", dot: "#3B82F6" },
  converted: { bg: "#D1FAE5", text: "#065F46", dot: "#10B981" },
};

function ScoreBadge({ score }) {
  const color = score >= 75 ? "#10B981" : score >= 50 ? "#F59E0B" : "#EF4444";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <svg width="36" height="36" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="15" fill="none" stroke="#E5E7EB" strokeWidth="3" />
        <circle
          cx="18" cy="18" r="15" fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={`${(score / 100) * 94.2} 94.2`}
          strokeLinecap="round" strokeDashoffset="23.55"
          transform="rotate(-90 18 18)"
        />
        <text x="18" y="22" textAnchor="middle" fontSize="10" fontWeight="600" fill={color}>{score}</text>
      </svg>
    </div>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB",
      padding: "16px 20px", display: "flex", alignItems: "center", gap: 14,
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: 10, background: color + "20",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: 13, color: "#6B7280", marginBottom: 2 }}>{label}</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#111827" }}>{value}</div>
      </div>
    </div>
  );
}

function LeadRow({ lead, onSelect }) {
  const s = STATUS_COLOR[lead.status] || STATUS_COLOR.cold;
  return (
    <tr
      onClick={() => onSelect(lead)}
      style={{ cursor: "pointer", borderBottom: "1px solid #F3F4F6" }}
      onMouseEnter={e => e.currentTarget.style.background = "#F9FAFB"}
      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
    >
      <td style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: "#6366F120", display: "flex", alignItems: "center",
            justifyContent: "center", fontWeight: 700, color: "#6366F1", fontSize: 13,
          }}>
            {lead.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
          </div>
          <div>
            <div style={{ fontWeight: 600, color: "#111827", fontSize: 14 }}>{lead.name}</div>
            <div style={{ fontSize: 12, color: "#9CA3AF" }}>{lead.email}</div>
          </div>
        </div>
      </td>
      <td style={{ padding: "14px 16px", fontSize: 13, color: "#6B7280" }}>{lead.company}</td>
      <td style={{ padding: "14px 16px" }}>
        <span style={{
          background: s.bg, color: s.text, borderRadius: 20, padding: "3px 10px",
          fontSize: 12, fontWeight: 600, textTransform: "capitalize",
        }}>{lead.status}</span>
      </td>
      <td style={{ padding: "14px 16px" }}><ScoreBadge score={lead.score} /></td>
      <td style={{ padding: "14px 16px", fontSize: 13, color: "#111827", fontWeight: 600 }}>
        ₹{lead.dealValue.toLocaleString("en-IN")}
      </td>
      <td style={{ padding: "14px 16px", fontSize: 12, color: "#9CA3AF" }}>{lead.source}</td>
    </tr>
  );
}

function AddLeadModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    name: "", email: "", company: "", phone: "",
    status: "cold", dealValue: "", source: "Website", notes: "",
  });

  function handleSubmit() {
    if (!form.name || !form.email) return alert("Name and email are required.");
    onSave(form);
  }

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
    }}>
      <div style={{
        background: "#fff", borderRadius: 16, padding: 32, width: 480, maxHeight: "90vh",
        overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Add New Lead</h2>
          <button onClick={onClose} style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer", color: "#6B7280" }}>✕</button>
        </div>

        {[
          { label: "Full Name *", key: "name", type: "text" },
          { label: "Email *", key: "email", type: "email" },
          { label: "Company", key: "company", type: "text" },
          { label: "Phone", key: "phone", type: "text" },
          { label: "Deal Value (₹)", key: "dealValue", type: "number" },
        ].map(({ label, key, type }) => (
          <div key={key} style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>{label}</label>
            <input
              type={type} value={form[key]}
              onChange={e => setForm({ ...form, [key]: e.target.value })}
              style={{
                width: "100%", padding: "9px 12px", border: "1px solid #D1D5DB",
                borderRadius: 8, fontSize: 14, outline: "none", boxSizing: "border-box",
              }}
            />
          </div>
        ))}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Status</label>
            <select
              value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
              style={{ width: "100%", padding: "9px 12px", border: "1px solid #D1D5DB", borderRadius: 8, fontSize: 14 }}
            >
              {["cold", "warm", "hot", "converted"].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Source</label>
            <select
              value={form.source} onChange={e => setForm({ ...form, source: e.target.value })}
              style={{ width: "100%", padding: "9px 12px", border: "1px solid #D1D5DB", borderRadius: 8, fontSize: 14 }}
            >
              {["Website", "LinkedIn", "Referral", "Cold Email", "Other"].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Notes</label>
          <textarea
            value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
            rows={3} style={{
              width: "100%", padding: "9px 12px", border: "1px solid #D1D5DB",
              borderRadius: 8, fontSize: 14, resize: "vertical", boxSizing: "border-box",
            }}
          />
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{
            padding: "9px 20px", border: "1px solid #D1D5DB", borderRadius: 8,
            background: "#fff", cursor: "pointer", fontWeight: 600, fontSize: 14,
          }}>Cancel</button>
          <button onClick={handleSubmit} style={{
            padding: "9px 20px", border: "none", borderRadius: 8,
            background: "linear-gradient(135deg,#6366F1,#8B5CF6)", color: "#fff",
            cursor: "pointer", fontWeight: 600, fontSize: 14,
          }}>Add Lead</button>
        </div>
      </div>
    </div>
  );
}

function LeadDetail({ lead, onClose, onUpdate, onDelete }) {
  const [fullLead, setFullLead] = useState(null);
  const [activityNote, setActivityNote] = useState("");
  const [activityType, setActivityType] = useState("call");
  const [editStatus, setEditStatus] = useState(lead.status);

  useEffect(() => {
    fetch(`${API}/leads/${lead.id}`)
      .then(r => r.json())
      .then(setFullLead)
      .catch(() => setFullLead(lead));
  }, [lead.id]);

  async function logActivity() {
    if (!activityNote) return;
    await fetch(`${API}/leads/${lead.id}/activity`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: activityType, note: activityNote }),
    });
    setActivityNote("");
    const updated = await fetch(`${API}/leads/${lead.id}`).then(r => r.json());
    setFullLead(updated);
    onUpdate();
  }

  async function updateStatus() {
    await fetch(`${API}/leads/${lead.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: editStatus }),
    });
    onUpdate();
    const updated = await fetch(`${API}/leads/${lead.id}`).then(r => r.json());
    setFullLead(updated);
  }

  const s = STATUS_COLOR[lead.status] || STATUS_COLOR.cold;
  const d = fullLead || lead;

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
    }}>
      <div style={{
        background: "#fff", borderRadius: 16, width: 560, maxHeight: "90vh",
        overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
      }}>
        <div style={{
          background: "linear-gradient(135deg,#6366F1,#8B5CF6)", padding: "24px 28px",
          borderRadius: "16px 16px 0 0", color: "#fff",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{
                width: 50, height: 50, borderRadius: "50%", background: "rgba(255,255,255,0.25)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, fontSize: 18,
              }}>
                {d.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{d.name}</div>
                <div style={{ fontSize: 13, opacity: 0.85 }}>{d.company}</div>
              </div>
            </div>
            <button onClick={onClose} style={{
              background: "rgba(255,255,255,0.2)", border: "none", borderRadius: "50%",
              width: 32, height: 32, color: "#fff", fontSize: 16, cursor: "pointer",
            }}>✕</button>
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 16, flexWrap: "wrap" }}>
            <span style={{ fontSize: 13, opacity: 0.9 }}>📧 {d.email}</span>
            <span style={{ fontSize: 13, opacity: 0.9 }}>📱 {d.phone}</span>
            <span style={{ fontSize: 13, opacity: 0.9 }}>💰 ₹{d.dealValue?.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <div style={{ padding: "24px 28px" }}>
          {d.aiSuggestion && (
            <div style={{
              background: "#F0FDF4", border: "1px solid #86EFAC", borderRadius: 10,
              padding: "12px 16px", marginBottom: 20, display: "flex", gap: 10,
            }}>
              <span style={{ fontSize: 18 }}>🤖</span>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#166534", marginBottom: 4 }}>AI SUGGESTION</div>
                <div style={{ fontSize: 13, color: "#166534" }}>{d.aiSuggestion}</div>
              </div>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            <div style={{ background: "#F9FAFB", borderRadius: 10, padding: "12px 14px" }}>
              <div style={{ fontSize: 11, color: "#9CA3AF", marginBottom: 4 }}>AI SCORE</div>
              <ScoreBadge score={d.score || 0} />
            </div>
            <div style={{ background: "#F9FAFB", borderRadius: 10, padding: "12px 14px" }}>
              <div style={{ fontSize: 11, color: "#9CA3AF", marginBottom: 4 }}>STATUS</div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <select
                  value={editStatus}
                  onChange={e => setEditStatus(e.target.value)}
                  style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #D1D5DB", fontSize: 13 }}
                >
                  {["cold", "warm", "hot", "converted"].map(s => <option key={s}>{s}</option>)}
                </select>
                <button onClick={updateStatus} style={{
                  padding: "4px 10px", background: "#6366F1", color: "#fff",
                  border: "none", borderRadius: 6, fontSize: 12, cursor: "pointer",
                }}>Save</button>
              </div>
            </div>
          </div>

          {d.notes && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#6B7280", marginBottom: 8 }}>NOTES</div>
              <p style={{ margin: 0, fontSize: 14, color: "#374151", lineHeight: 1.6 }}>{d.notes}</p>
            </div>
          )}

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#6B7280", marginBottom: 10 }}>LOG ACTIVITY</div>
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              {["call", "email", "meeting", "note"].map(t => (
                <button key={t} onClick={() => setActivityType(t)} style={{
                  padding: "5px 12px", borderRadius: 20, border: "1px solid",
                  borderColor: activityType === t ? "#6366F1" : "#E5E7EB",
                  background: activityType === t ? "#EEF2FF" : "#fff",
                  color: activityType === t ? "#6366F1" : "#6B7280",
                  fontSize: 12, fontWeight: 600, cursor: "pointer", textTransform: "capitalize",
                }}>{t}</button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                value={activityNote} onChange={e => setActivityNote(e.target.value)}
                placeholder="Add a note..."
                style={{
                  flex: 1, padding: "8px 12px", border: "1px solid #D1D5DB",
                  borderRadius: 8, fontSize: 13, outline: "none",
                }}
              />
              <button onClick={logActivity} style={{
                padding: "8px 16px", background: "#6366F1", color: "#fff",
                border: "none", borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: "pointer",
              }}>Log</button>
            </div>
          </div>

          {d.activities?.length > 0 && (
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#6B7280", marginBottom: 10 }}>ACTIVITY TIMELINE</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {d.activities.slice(-5).reverse().map(a => (
                  <div key={a.id} style={{
                    display: "flex", gap: 10, padding: "10px 12px",
                    background: "#F9FAFB", borderRadius: 8, alignItems: "flex-start",
                  }}>
                    <span style={{ fontSize: 16 }}>
                      {a.type === "call" ? "📞" : a.type === "email" ? "✉️" : a.type === "meeting" ? "🤝" : "📝"}
                    </span>
                    <div>
                      <div style={{ fontSize: 13, color: "#374151" }}>{a.note}</div>
                      <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>
                        {new Date(a.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button onClick={() => { if (confirm("Delete this lead?")) { onDelete(lead.id); onClose(); } }}
            style={{
              marginTop: 20, width: "100%", padding: "9px", border: "1px solid #FECACA",
              borderRadius: 8, background: "#FEF2F2", color: "#DC2626", fontSize: 13,
              fontWeight: 600, cursor: "pointer",
            }}>🗑 Delete Lead</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({});
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("score");
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: filter, search, sortBy });
      const [leadsRes, statsRes] = await Promise.all([
        fetch(`${API}/leads?${params}`),
        fetch(`${API}/dashboard`),
      ]);
      setLeads(await leadsRes.json());
      setStats(await statsRes.json());
    } catch {
      console.error("API not reachable. Start your backend server.");
    } finally {
      setLoading(false);
    }
  }, [filter, search, sortBy]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  async function addLead(form) {
    await fetch(`${API}/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setShowAdd(false);
    fetchAll();
  }

  async function deleteLead(id) {
    await fetch(`${API}/leads/${id}`, { method: "DELETE" });
    fetchAll();
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F3F4F6", fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg,#6366F1,#8B5CF6)",
        padding: "0 32px", height: 64,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.25)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
          }}>🧠</div>
          <span style={{ color: "#fff", fontWeight: 700, fontSize: 20 }}>Smart AI Sales</span>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          style={{
            padding: "8px 18px", background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.4)",
            borderRadius: 8, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer",
          }}
        >+ Add Lead</button>
      </div>

      <div style={{ padding: "28px 32px" }}>
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 28 }}>
          <StatCard label="Total Leads" value={stats.total || 0} icon="👥" color="#6366F1" />
          <StatCard label="Hot Leads" value={stats.hot || 0} icon="🔥" color="#EF4444" />
          <StatCard label="Converted" value={stats.converted || 0} icon="✅" color="#10B981" />
          <StatCard label="Pipeline Value" value={`₹${((stats.pipeline || 0) / 100000).toFixed(1)}L`} icon="💰" color="#F59E0B" />
          <StatCard label="Avg AI Score" value={stats.avgScore || 0} icon="🤖" color="#8B5CF6" />
        </div>

        {/* Filters */}
        <div style={{
          background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB",
          padding: "16px 20px", marginBottom: 20,
          display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center",
        }}>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="🔍  Search leads..."
            style={{
              flex: "1 1 200px", padding: "8px 14px", border: "1px solid #E5E7EB",
              borderRadius: 8, fontSize: 14, outline: "none",
            }}
          />
          <div style={{ display: "flex", gap: 6 }}>
            {["all", "hot", "warm", "cold", "converted"].map(s => (
              <button key={s} onClick={() => setFilter(s)} style={{
                padding: "6px 14px", borderRadius: 20, border: "1px solid",
                borderColor: filter === s ? "#6366F1" : "#E5E7EB",
                background: filter === s ? "#EEF2FF" : "#fff",
                color: filter === s ? "#6366F1" : "#6B7280",
                fontSize: 13, fontWeight: 600, cursor: "pointer", textTransform: "capitalize",
              }}>{s}</button>
            ))}
          </div>
          <select
            value={sortBy} onChange={e => setSortBy(e.target.value)}
            style={{ padding: "8px 12px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 13 }}
          >
            <option value="score">Sort: AI Score</option>
            <option value="dealValue">Sort: Deal Value</option>
            <option value="recent">Sort: Recent</option>
          </select>
        </div>

        {/* Table */}
        <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", overflow: "hidden" }}>
          {loading ? (
            <div style={{ padding: 40, textAlign: "center", color: "#9CA3AF" }}>Loading leads...</div>
          ) : leads.length === 0 ? (
            <div style={{ padding: 40, textAlign: "center", color: "#9CA3AF" }}>No leads found.</div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#F9FAFB", borderBottom: "1px solid #E5E7EB" }}>
                  {["Lead", "Company", "Status", "AI Score", "Deal Value", "Source"].map(h => (
                    <th key={h} style={{
                      padding: "12px 16px", textAlign: "left",
                      fontSize: 12, fontWeight: 700, color: "#6B7280", letterSpacing: "0.05em",
                    }}>{h.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leads.map(lead => (
                  <LeadRow key={lead.id} lead={lead} onSelect={setSelected} />
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showAdd && <AddLeadModal onClose={() => setShowAdd(false)} onSave={addLead} />}
      {selected && (
        <LeadDetail
          lead={selected}
          onClose={() => setSelected(null)}
          onUpdate={fetchAll}
          onDelete={deleteLead}
        />
      )}
    </div>
  );
}
