const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(express.json());

// ─── In-memory data store ─────────────────────────────────────────────────────
let leads = [
  {
    id: "1",
    name: "Priya Sharma",
    email: "priya@techcorp.in",
    company: "TechCorp India",
    phone: "+91 98765 43210",
    status: "hot",
    score: 87,
    dealValue: 250000,
    source: "LinkedIn",
    notes: "Interested in enterprise plan. Follow up on demo.",
    createdAt: new Date("2024-05-01"),
    lastContact: new Date("2024-05-20"),
    tags: ["enterprise", "demo-done"],
  },
  {
    id: "2",
    name: "Rahul Mehta",
    email: "rahul@startup.io",
    company: "Startup.io",
    phone: "+91 91234 56789",
    status: "warm",
    score: 65,
    dealValue: 80000,
    source: "Cold Email",
    notes: "Startup founder. Needs basic plan.",
    createdAt: new Date("2024-05-05"),
    lastContact: new Date("2024-05-18"),
    tags: ["startup", "price-sensitive"],
  },
  {
    id: "3",
    name: "Ananya Iyer",
    email: "ananya@fintech.com",
    company: "FinTech Solutions",
    phone: "+91 99887 76655",
    status: "cold",
    score: 32,
    dealValue: 120000,
    source: "Website",
    notes: "Visited pricing page twice.",
    createdAt: new Date("2024-05-10"),
    lastContact: new Date("2024-05-12"),
    tags: ["fintech"],
  },
  {
    id: "4",
    name: "Vikram Singh",
    email: "vikram@healthai.co",
    company: "HealthAI Co.",
    phone: "+91 97654 32109",
    status: "converted",
    score: 95,
    dealValue: 500000,
    source: "Referral",
    notes: "Signed contract. Onboarding in progress.",
    createdAt: new Date("2024-04-15"),
    lastContact: new Date("2024-05-22"),
    tags: ["closed-won", "enterprise"],
  },
];

let activities = [
  { id: "a1", leadId: "1", type: "call", note: "Demo scheduled for next week", date: new Date("2024-05-20") },
  { id: "a2", leadId: "2", type: "email", note: "Sent pricing brochure", date: new Date("2024-05-18") },
  { id: "a3", leadId: "4", type: "meeting", note: "Contract signed!", date: new Date("2024-05-22") },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function computeScore(lead) {
  let score = 0;
  if (lead.dealValue >= 300000) score += 30;
  else if (lead.dealValue >= 100000) score += 20;
  else score += 10;

  if (lead.source === "Referral") score += 20;
  else if (lead.source === "LinkedIn") score += 15;
  else score += 5;

  if (lead.notes && lead.notes.length > 30) score += 10;
  if (lead.tags && lead.tags.length > 0) score += lead.tags.length * 5;

  const daysSinceContact = Math.floor(
    (Date.now() - new Date(lead.lastContact).getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysSinceContact < 3) score += 20;
  else if (daysSinceContact < 7) score += 10;
  else score -= 5;

  return Math.min(100, Math.max(0, score));
}

function getAISuggestion(lead) {
  const score = lead.score;
  const daysSince = Math.floor(
    (Date.now() - new Date(lead.lastContact).getTime()) / (1000 * 60 * 60 * 24)
  );

  if (lead.status === "converted") return "Great job! Keep this client engaged with regular check-ins and upsell opportunities.";
  if (score >= 80) return `High-value lead! Schedule a demo or proposal call ASAP. Last contacted ${daysSince} days ago.`;
  if (score >= 60 && daysSince > 5) return `Warm lead going cold. Send a personalized follow-up email referencing their interest in ${lead.tags?.[0] || "your solution"}.`;
  if (score < 40) return "Low engagement. Try a re-engagement campaign or update contact info. Consider discounting the deal.";
  return "Nurture this lead with educational content. They're in the consideration phase.";
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET /api/dashboard — summary stats
app.get("/api/dashboard", (req, res) => {
  const total = leads.length;
  const hot = leads.filter((l) => l.status === "hot").length;
  const warm = leads.filter((l) => l.status === "warm").length;
  const converted = leads.filter((l) => l.status === "converted").length;
  const totalRevenue = leads
    .filter((l) => l.status === "converted")
    .reduce((sum, l) => sum + l.dealValue, 0);
  const pipeline = leads
    .filter((l) => l.status !== "converted")
    .reduce((sum, l) => sum + l.dealValue, 0);
  const avgScore = Math.round(leads.reduce((s, l) => s + l.score, 0) / (leads.length || 1));

  res.json({ total, hot, warm, converted, totalRevenue, pipeline, avgScore });
});

// GET /api/leads — list with optional filter
app.get("/api/leads", (req, res) => {
  const { status, search, sortBy } = req.query;
  let result = [...leads];

  if (status && status !== "all") result = result.filter((l) => l.status === status);
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q)
    );
  }

  if (sortBy === "score") result.sort((a, b) => b.score - a.score);
  else if (sortBy === "dealValue") result.sort((a, b) => b.dealValue - a.dealValue);
  else if (sortBy === "recent") result.sort((a, b) => new Date(b.lastContact) - new Date(a.lastContact));

  res.json(result);
});

// GET /api/leads/:id — single lead with AI suggestion
app.get("/api/leads/:id", (req, res) => {
  const lead = leads.find((l) => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: "Lead not found" });

  const leadActivities = activities.filter((a) => a.leadId === req.params.id);
  res.json({ ...lead, aiSuggestion: getAISuggestion(lead), activities: leadActivities });
});

// POST /api/leads — create lead
app.post("/api/leads", (req, res) => {
  const { name, email, company, phone, status, dealValue, source, notes, tags } = req.body;

  if (!name || !email) return res.status(400).json({ error: "Name and email are required" });

  const newLead = {
    id: uuidv4(),
    name,
    email,
    company: company || "",
    phone: phone || "",
    status: status || "cold",
    dealValue: Number(dealValue) || 0,
    source: source || "Other",
    notes: notes || "",
    tags: tags || [],
    createdAt: new Date(),
    lastContact: new Date(),
  };
  newLead.score = computeScore(newLead);
  leads.push(newLead);
  res.status(201).json(newLead);
});

// PUT /api/leads/:id — update lead
app.put("/api/leads/:id", (req, res) => {
  const idx = leads.findIndex((l) => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Lead not found" });

  leads[idx] = { ...leads[idx], ...req.body, id: leads[idx].id };
  leads[idx].score = computeScore(leads[idx]);
  leads[idx].lastContact = new Date();
  res.json(leads[idx]);
});

// DELETE /api/leads/:id
app.delete("/api/leads/:id", (req, res) => {
  const idx = leads.findIndex((l) => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Lead not found" });
  leads.splice(idx, 1);
  res.json({ success: true });
});

// POST /api/leads/:id/activity — log activity
app.post("/api/leads/:id/activity", (req, res) => {
  const lead = leads.find((l) => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: "Lead not found" });

  const { type, note } = req.body;
  const activity = { id: uuidv4(), leadId: req.params.id, type, note, date: new Date() };
  activities.push(activity);

  const idx = leads.findIndex((l) => l.id === req.params.id);
  leads[idx].lastContact = new Date();
  leads[idx].score = computeScore(leads[idx]);

  res.status(201).json(activity);
});

// GET /api/ai/score/:id — AI score breakdown
app.get("/api/ai/score/:id", (req, res) => {
  const lead = leads.find((l) => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: "Lead not found" });

  res.json({
    score: lead.score,
    suggestion: getAISuggestion(lead),
    breakdown: {
      dealValue: lead.dealValue >= 300000 ? 30 : lead.dealValue >= 100000 ? 20 : 10,
      source: lead.source === "Referral" ? 20 : lead.source === "LinkedIn" ? 15 : 5,
      notes: lead.notes?.length > 30 ? 10 : 0,
      tags: Math.min(lead.tags?.length * 5, 20),
    },
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Smart AI Sales API running on http://localhost:${PORT}`));
