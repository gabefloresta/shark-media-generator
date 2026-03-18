import { useState, useEffect, useCallback } from "react";

/* ── Storage ─────────────────────────────────────────────────────── */
const S = {
  async get(k) {
    try {
      if (window.storage) {
        const r = await window.storage.get(k);
        return r ? JSON.parse(r.value) : null;
      }
      const v = localStorage.getItem("sd_" + k);
      return v ? JSON.parse(v) : null;
    } catch { return null; }
  },
  async set(k, v) {
    try {
      const s = JSON.stringify(v);
      if (window.storage) await window.storage.set(k, s);
      else localStorage.setItem("sd_" + k, s);
    } catch {}
  }
};

/* ── Theme ───────────────────────────────────────────────────────── */
const themes = {
  dark: {
    bg: "#0B0B0F", card: "#14141A", input: "#1C1C24", border: "#262630",
    text: "#E8E8EC", muted: "#8888A0", dim: "#55556A",
    accent: "#3D5AFE", accentBg: "rgba(61,90,254,0.12)",
    green: "#00E676", greenBg: "rgba(0,230,118,0.12)",
    red: "#FF5252", redBg: "rgba(255,82,82,0.1)",
    orange: "#FFAB40", orangeBg: "rgba(255,171,64,0.1)",
    gold: "#FFD740", goldBg: "rgba(255,215,64,0.12)",
    purple: "#B388FF", purpleBg: "rgba(179,136,255,0.12)",
  },
  light: {
    bg: "#F2F2F6", card: "#FFFFFF", input: "#ECECF2", border: "#DCDCE4",
    text: "#1A1A2E", muted: "#6B6B80", dim: "#9999AD",
    accent: "#3D5AFE", accentBg: "rgba(61,90,254,0.08)",
    green: "#00C853", greenBg: "rgba(0,200,83,0.1)",
    red: "#D32F2F", redBg: "rgba(211,47,47,0.08)",
    orange: "#EF6C00", orangeBg: "rgba(239,108,0,0.08)",
    gold: "#F9A825", goldBg: "rgba(249,168,37,0.08)",
    purple: "#7C4DFF", purpleBg: "rgba(124,77,255,0.08)",
  }
};

const STEPS = ["Scripted", "Rendered", "Edited", "Posted"];

const DEFAULT_ANGLES = {
  "Cardiovascular / BP": ["The number one food to unclog your arteries", "Eating too much salt causes high blood pressure", "A stroke often sends warning signs before it hits", "Your blood pressure medication isn't fixing the root cause"],
  "Circulation / Symptoms": ["If your butt looks like this your eyes look like this", "Most people brush these off thinking it's just stress", "Your dermatologist will never tell you what these mean", "If your chin looks like this your belly looks like this"],
  "Anti-Aging / Longevity": ["I am eighty five years old and I live without doctors", "The number one anti-aging vegetable is not what you think", "We just found her on the street and couldn't believe her age", "Baby let me tell you — five health hacks that changed my life"],
  "Male Performance": ["All men should pay closer attention to their morning erection", "If you watch porn or used to masturbate a lot listen carefully", "Most men over 40 are losing strength and don't know why"],
  "Transformation / Proof": ["This is what we look like on day one", "I'm 22 years older than the average woman", "People come back weeks later saying they feel different"],
  "Viral Hooks / Growth": ["Sleeping with a fan on is extremely dangerous", "If you take one tablespoon of olive oil before bed", "Soak your feet in vinegar and salt for ten minutes", "If you wake up every morning feeling like this"]
};

const CATS = Object.keys(DEFAULT_ANGLES);

export default function App() {
  const [dark, setDark] = useState(true);
  const [tab, setTab] = useState("accounts");
  const [loaded, setLoaded] = useState(false);

  // Accounts & Products
  const [accounts, setAccounts] = useState([
    { id: 1, name: "", product: "", avatar: "", lang: "en" }
  ]);
  const [products, setProducts] = useState([
    "Rosabella Beetroot", "JiYu Hydration Cream", "Rosabella Fast Hydration Electrolytes"
  ]);
  const [newProd, setNewProd] = useState("");
  const [showProds, setShowProds] = useState(false);

  // Angles
  const [angleMode, setAngleMode] = useState("bank");
  const [angles, setAngles] = useState(DEFAULT_ANGLES);
  const [customAngles, setCustomAngles] = useState([]);
  const [selected, setSelected] = useState([]);
  const [newCustom, setNewCustom] = useState("");

  // Scripts
  const [scripts, setScripts] = useState(null);
  const [scriptCards, setScriptCards] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [expandedCard, setExpandedCard] = useState(null);
  const [copied, setCopied] = useState(false);

  // Tracker
  const [tracker, setTracker] = useState({});
  const [captions, setCaptions] = useState({});
  const [expandedVid, setExpandedVid] = useState(null);
  const [copiedCap, setCopiedCap] = useState(null);
  const [ratings, setRatings] = useState({});
  const [notes, setNotes] = useState({});

  // Library
  const [winners, setWinners] = useState([]);
  const [history, setHistory] = useState([]);
  const [libTab, setLibTab] = useState("winners");
  const [expandedHist, setExpandedHist] = useState(null);

  const t = dark ? themes.dark : themes.light;

  // ── Load ────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const g = async (k) => { try { return await S.get(k); } catch { return null; } };
      const data = {};
      for (const k of ["accounts","products","angles","angleMode","customAngles","selected","tracker","darkMode","scripts","captions","winners","history","ratings","notes"]) {
        data[k] = await g(k);
      }
      if (cancelled) return;
      if (data.accounts) setAccounts(data.accounts);
      if (data.products) setProducts(data.products);
      if (data.angles) setAngles(data.angles);
      if (data.angleMode) setAngleMode(data.angleMode);
      if (data.customAngles) setCustomAngles(data.customAngles);
      if (data.selected) setSelected(data.selected);
      if (data.tracker) setTracker(data.tracker);
      if (data.darkMode != null) setDark(data.darkMode);
      if (data.scripts) {
        setScripts(data.scripts);
        setScriptCards(parseScripts(data.scripts));
      }
      if (data.captions) setCaptions(data.captions);
      if (data.winners) setWinners(data.winners);
      if (data.history) setHistory(data.history);
      if (data.ratings) setRatings(data.ratings);
      if (data.notes) setNotes(data.notes);
      setLoaded(true);
    })();
    return () => { cancelled = true; };
  }, []);

  // Auto-save
  const save = useCallback((k, v) => { if (loaded) S.set(k, v); }, [loaded]);
  useEffect(() => save("accounts", accounts), [accounts, loaded]);
  useEffect(() => save("products", products), [products, loaded]);
  useEffect(() => save("angles", angles), [angles, loaded]);
  useEffect(() => save("angleMode", angleMode), [angleMode, loaded]);
  useEffect(() => save("customAngles", customAngles), [customAngles, loaded]);
  useEffect(() => save("selected", selected), [selected, loaded]);
  useEffect(() => save("tracker", tracker), [tracker, loaded]);
  useEffect(() => save("darkMode", dark), [dark, loaded]);
  useEffect(() => save("scripts", scripts), [scripts, loaded]);
  useEffect(() => save("captions", captions), [captions, loaded]);
  useEffect(() => save("winners", winners), [winners, loaded]);
  useEffect(() => save("history", history), [history, loaded]);
  useEffect(() => save("ratings", ratings), [ratings, loaded]);
  useEffect(() => save("notes", notes), [notes, loaded]);

  // ── Derived ─────────────────────────────────────────────────────
  const cfgAccts = accounts.filter(a => a.name);
  const videoKeys = [];
  cfgAccts.forEach(a => {
    videoKeys.push({ key: a.id + "-A", label: a.name + " — Video A", acct: a });
    videoKeys.push({ key: a.id + "-B", label: a.name + " — Video B", acct: a });
  });
  const doneCount = videoKeys.filter(v => STEPS.every(s => tracker[v.key]?.[s])).length;
  const pct = videoKeys.length ? Math.round((doneCount / videoKeys.length) * 100) : 0;

  // ── Account helpers ─────────────────────────────────────────────
  const updateAcct = (id, field, val) =>
    setAccounts(p => p.map(a => a.id === id ? { ...a, [field]: val } : a));

  const addAccount = () => {
    if (accounts.length >= 5) return;
    const nextId = Math.max(...accounts.map(a => a.id)) + 1;
    setAccounts(p => [...p, { id: nextId, name: "", product: "", avatar: "", lang: "en" }]);
  };

  const removeAccount = (id) => {
    if (accounts.length <= 1) return;
    setAccounts(p => p.filter(a => a.id !== id));
  };

  // ── Angle helpers ───────────────────────────────────────────────
  const toggleSel = (a) =>
    setSelected(p => p.includes(a) ? p.filter(x => x !== a) : p.length < 10 ? [...p, a] : p);

  // ── Parse scripts into cards ────────────────────────────────────
  const parseScripts = (txt) => {
    if (!txt) return [];
    return txt.split(/={3,}/).filter(p => p.trim()).map((p, i) => {
      const body = p.trim();
      const m = body.match(/CAPTION:\s*([\s\S]*?)(?=\n(?:HOOK:|COMMENT|===|$))/i);
      return { id: i, title: "Script " + (i + 1), body, caption: m ? m[1].trim() : "" };
    });
  };

  // ── Build prompt ────────────────────────────────────────────────
  const buildPrompt = () => {
    if (!cfgAccts.length || selected.length < 5) return "";
    let p = `You are a direct-response health & wellness script engine. You write short-form video scripts that stop scrolls, educate fast, and drive link clicks on Facebook Reels.

=== CONTENT DNA (follow this EXACTLY) ===

HOOK FORMULA (first 3 seconds, ≤20 words):
Use ONE of these proven hook types:
- Contrarian claim: "The number one food to unclog your arteries is NOT fish, NOT olive oil…"
- Visual symptom callout: "If your butt looks like this, your eyes look like this…"
- Credibility statement: "I am eighty five years old and I live without doctors."
- Bold warning: "All men should pay closer attention to their morning erection."
- Curiosity gap: "Most people brush these off thinking it's just stress."
The hook must create an instant pattern interrupt. Never start soft. Never start generic.

VALUE SECTION (3-5 lines, each ≤25 words):
Follow this EXACT education engine:
1. Surface problem the viewer already feels (fatigue, skin issues, high BP, weak circulation)
2. Root cause reveal — always tie back to CIRCULATION and NITRIC OXIDE as the real mechanism
3. Why common solutions fail ("most people try X but that only treats the symptom")
4. Layer 2-3 stepping stone tips first (garlic, turmeric, magnesium, hydration) to build credibility
5. Then reveal the MAIN solution — the product — as the missing piece
Each line gets a [VISUAL: description] tag for B-roll direction.
Tone: educational, confident, calm authority. Like a health expert explaining to a friend. NOT hype. NOT salesy.

PRODUCT BRIDGE (2-3 lines):
Follow these exact beats:
1. "Most brands are garbage" — call out heat-processed, fillers, weak doses, synthetic ingredients
2. Product differentiation — cold-processed, pure, USA-made, third-party tested, real bioavailability
3. Social proof — "People come back weeks later saying they feel like a different person"
4. Scarcity — "Small batch. Sells out fast. If it's still in stock, grab it."

CTA (must include ALL of these):
1. Comment trigger — give viewer a specific word to type ("type BEETROOT if you want the link")
2. Link direction — "Link is in my profile" or "Check the link in my bio"
3. Urgency — "If it's still in stock" or "Before they run out"

AVATAR VOICE ADAPTATION:
- Match the avatar's persona. An older avatar speaks from lived experience ("At my age, I've tried everything").
- A health expert speaks clinically but accessibly ("The research is clear").
- A male performance angle shifts the surface problem but keeps the SAME nitric oxide / circulation engine underneath.
- Spanish avatars get FULL Spanish translation — not Spanglish, not half-translated. Every word including the disclaimer and caption.

CAPTION FORMAT:
Line 1: Pain-point hook (matches video hook angle)
Line 2: Social proof ("Thousands of people over 40 are switching to this")
Line 3: CTA ("Link in bio — grab yours before it sells out")
Line 4: FDA disclaimer

FDA DISCLAIMER (include in EVERY script):
"These statements have not been evaluated by the FDA. This product is not intended to diagnose, treat, cure, or prevent any disease."

=== ACCOUNTS ===
`;
    const hasProductAccts = cfgAccts.filter(a => a.product);
    const noProductAccts = cfgAccts.filter(a => !a.product);
    cfgAccts.forEach((a, i) => {
      const mode = a.product ? "PRODUCT" : "GROWTH";
      p += `${i + 1}. "${a.name}" — Product: ${a.product || "NONE (GROWTH MODE)"} | Avatar: ${a.avatar || "TBD"} | Lang: ${a.lang === "es" ? "Spanish" : "English"} | Mode: ${mode}\n`;
    });

    if (noProductAccts.length) {
      p += `\n=== GROWTH MODE RULES (for accounts with NO product) ===
When an account is in GROWTH MODE:
- SKIP the product bridge section entirely. Do NOT mention any product, supplement, or link.
- The VALUE section should be pure education — give real actionable health tips the viewer can use immediately.
- CTA becomes engagement-focused:
  * "Follow me for more tips like this"
  * "Share this with someone who needs to hear it"
  * "Save this video — you'll want to come back to it"
  * Comment trigger: ask a genuine question ("What symptoms have you been ignoring? Drop it below")
- CAPTION becomes: Hook line → education teaser → "Follow for daily health tips" → engagement CTA
- NO FDA disclaimer needed for growth mode scripts (no product claims being made)
- The goal is REACH and FOLLOWERS, not sales. Make content people want to share.
`;
    }

    p += `\n=== SELECTED ANGLES (distribute across scripts, no repeats) ===\n`;
    selected.forEach((s, i) => { p += `${i + 1}. ${s}\n`; });
    p += `\n=== OUTPUT FORMAT ===
For each of the ${cfgAccts.length * 2} scripts, output:

=== [Account Name — Video A or B] ===
HOOK: (the scroll-stopping opener, ≤20 words)
VALUE:
- Line 1 [VISUAL: description]
- Line 2 [VISUAL: description]
- Line 3 [VISUAL: description]
- Line 4 [VISUAL: description]
PRODUCT BRIDGE: (ONLY for PRODUCT MODE accounts — skip entirely for GROWTH MODE)
- Line 1 [VISUAL: description]
- Line 2 [VISUAL: description]
CTA: (PRODUCT MODE: comment trigger + link + urgency | GROWTH MODE: follow + share + engagement question)
DISCLAIMER: (PRODUCT MODE only — FDA disclaimer | GROWTH MODE: skip)
COMMENT TRIGGER: (the exact question/phrase to boost comments)
CAPTION: (PRODUCT MODE: hook → social proof → link CTA → disclaimer | GROWTH MODE: hook → education teaser → follow CTA → share CTA)

=== HARD RULES ===
- Every line ≤25 words. No exceptions.
- No fluff, no filler, no motivational padding.
- No generic health advice. Every script must feel specific and urgent.
- Vary the hook type across scripts — don't use the same pattern twice in a row.
- GROWTH MODE accounts must NEVER mention a product, supplement, or purchase link.
- Use === markers between every script.

Write all ${cfgAccts.length * 2} scripts now.`;
    return p;
  };

  // ── Generate ────────────────────────────────────────────────────
  const generate = async () => {
    const prompt = buildPrompt();
    if (!prompt) return;
    setGenerating(true);
    setScripts(null);
    setScriptCards([]);
    try {
      const isArt = !!window.storage;
      let data;
      if (isArt) {
        const r = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 4096,
            messages: [{ role: "user", content: prompt }]
          })
        });
        data = await r.json();
      } else {
        const r = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt })
        });
        data = await r.json();
      }
      const tb = data.content?.find(b => b.type === "text");
      if (tb?.text) {
        setScripts(tb.text);
        const cards = parseScripts(tb.text);
        setScriptCards(cards);
        const nc = {};
        cards.forEach((cd, i) => {
          if (cd.caption && videoKeys[i]) nc[videoKeys[i].key] = cd.caption;
        });
        if (Object.keys(nc).length) setCaptions(nc);
        setTracker(prev => {
          const next = { ...prev };
          videoKeys.forEach(v => { next[v.key] = { ...(next[v.key] || {}), Scripted: true }; });
          return next;
        });
      }
    } catch (e) {
      console.error(e);
      setScripts("Error generating.");
    }
    setGenerating(false);
  };

  // ── New Day ─────────────────────────────────────────────────────
  const newDay = () => {
    if (videoKeys.length && scripts) {
      setHistory(p => [{
        date: new Date().toLocaleDateString(),
        accounts: cfgAccts.map(a => a.name),
        angles: [...selected],
        total: videoKeys.length,
        done: doneCount,
        videos: videoKeys.map(v => ({
          label: v.label,
          rating: ratings[v.key] || 0,
          note: notes[v.key] || "",
          posted: STEPS.every(s => tracker[v.key]?.[s])
        }))
      }, ...p].slice(0, 30));
    }
    setTracker({});
    setScripts(null);
    setScriptCards([]);
    setCaptions({});
    setSelected([]);
    setRatings({});
    setNotes({});
    setTab("angles");
  };

  // ── Style helpers ───────────────────────────────────────────────
  const font = "'DM Sans', system-ui, sans-serif";
  const mono = "'JetBrains Mono', monospace";

  const card = {
    background: t.card, border: `1px solid ${t.border}`,
    borderRadius: "12px", padding: "16px", marginBottom: "12px"
  };
  const input = {
    width: "100%", background: t.input, border: `1px solid ${t.border}`,
    borderRadius: "8px", padding: "10px 12px", color: t.text,
    fontSize: "14px", outline: "none", boxSizing: "border-box", fontFamily: font
  };
  const label = {
    fontSize: "11px", fontWeight: 600, textTransform: "uppercase",
    letterSpacing: "0.05em", color: t.muted, marginBottom: "6px",
    display: "block", fontFamily: mono
  };
  const badge = (color, bg) => ({
    display: "inline-flex", padding: "2px 8px", borderRadius: "4px",
    fontSize: "11px", fontWeight: 700, fontFamily: mono, color, background: bg
  });
  const btn = (bg, color) => ({
    display: "inline-flex", alignItems: "center", gap: "6px",
    padding: "10px 18px", borderRadius: "8px", cursor: "pointer",
    fontSize: "13px", fontWeight: 600, border: "none",
    fontFamily: mono, background: bg, color
  });
  const pill = (active) => ({
    display: "inline-flex", alignItems: "center", gap: "6px",
    padding: "8px 14px", borderRadius: "8px", cursor: "pointer", fontSize: "13px",
    background: active ? t.accentBg : t.input,
    color: active ? t.accent : t.muted,
    fontWeight: active ? 600 : 400,
    border: `1px solid ${active ? t.accent + "40" : t.border}`
  });
  const modeB = (active) => ({
    flex: 1, padding: "10px", borderRadius: "8px", cursor: "pointer",
    border: `1.5px solid ${active ? t.accent : t.border}`,
    background: active ? t.accentBg : "transparent",
    color: active ? t.accent : t.dim,
    fontFamily: mono, fontSize: "12px", fontWeight: 600, textAlign: "center"
  });

  if (!loaded) {
    return (
      <div style={{ minHeight: "100vh", background: t.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: mono, color: t.muted }}>Loading...</span>
      </div>
    );
  }

  const TABS = [
    { id: "accounts", label: "Accounts" },
    { id: "angles", label: "Angles" },
    { id: "prompt", label: "Scripts" },
    { id: "tracker", label: "Tracker" },
    { id: "library", label: "Library" }
  ];

  return (
    <div style={{ minHeight: "100vh", background: t.bg, color: t.text, fontFamily: font }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderBottom: `1px solid ${t.border}`, background: t.card }}>
        <span style={{ fontFamily: mono, fontSize: "15px", fontWeight: 700 }}>
          <span style={{ color: t.accent }}>SHARK</span> DIGITAL
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={badge(t.green, t.greenBg)}>{doneCount}/{videoKeys.length}</span>
          <button style={{ ...btn(t.input, t.muted), padding: "6px 10px" }} onClick={() => setDark(!dark)}>
            {dark ? "☀" : "🌙"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: `1px solid ${t.border}`, background: t.card, overflowX: "auto" }}>
        {TABS.map(tb => (
          <button key={tb.id} onClick={() => setTab(tb.id)} style={{
            flex: 1, padding: "12px 8px", cursor: "pointer", fontSize: "12px",
            fontWeight: tab === tb.id ? 600 : 400, fontFamily: mono,
            color: tab === tb.id ? t.accent : t.muted,
            borderBottom: tab === tb.id ? `2px solid ${t.accent}` : "2px solid transparent",
            background: "none", border: "none", borderBottomStyle: "solid",
            whiteSpace: "nowrap"
          }}>{tb.label}</button>
        ))}
      </div>

      <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>

        {/* ─── ACCOUNTS ─── */}
        {tab === "accounts" && (
          <div>
            {/* Product Library */}
            <div style={{ ...card, borderColor: showProds ? t.accent + "40" : t.border }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }} onClick={() => setShowProds(!showProds)}>
                <span style={{ fontFamily: mono, fontSize: "11px", fontWeight: 700, color: t.accent }}>PRODUCT LIBRARY ({products.length})</span>
                <span style={{ color: t.dim }}>{showProds ? "▲" : "▼"}</span>
              </div>
              {showProds && (
                <div style={{ marginTop: "12px" }}>
                  <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                    <input style={{ ...input, flex: 1 }} value={newProd} placeholder="New product…"
                      onChange={e => setNewProd(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter" && newProd.trim()) { setProducts(p => [...p, newProd.trim()]); setNewProd(""); } }} />
                    <button style={btn(t.accent, "#fff")} onClick={() => { if (newProd.trim()) { setProducts(p => [...p, newProd.trim()]); setNewProd(""); } }}>+ Add</button>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {products.map((p, i) => (
                      <span key={i} style={{ ...pill(false), cursor: "default", position: "relative", paddingRight: "28px" }}>
                        {p}
                        <span onClick={() => setProducts(pr => pr.filter((_, j) => j !== i))} style={{ position: "absolute", right: "8px", cursor: "pointer", color: t.red, fontWeight: 700 }}>×</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Account cards */}
            {accounts.map(a => (
              <div key={a.id} style={card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                    <span style={badge(t.accent, t.accentBg)}>ACCOUNT {a.id}</span>
                    <span style={badge(a.product ? t.green : t.orange, a.product ? t.greenBg : t.orangeBg)}>{a.product ? "PRODUCT" : "GROWTH"}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{ display: "flex", gap: "2px", background: t.input, borderRadius: "6px", padding: "2px" }}>
                      {["en", "es"].map(l => (
                        <button key={l} onClick={() => updateAcct(a.id, "lang", l)} style={{
                          padding: "5px 12px", borderRadius: "5px", border: "none", cursor: "pointer",
                          fontSize: "11px", fontWeight: 600, fontFamily: mono,
                          background: a.lang === l ? t.accentBg : "transparent",
                          color: a.lang === l ? t.accent : t.dim
                        }}>{l.toUpperCase()}</button>
                      ))}
                    </div>
                    {accounts.length > 1 && (
                      <button onClick={() => removeAccount(a.id)} style={{ ...btn(t.redBg, t.red), padding: "5px 10px", fontSize: "11px" }}>Remove</button>
                    )}
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <div>
                    <label style={label}>Account Name</label>
                    <input style={input} value={a.name} placeholder="e.g. Barry Health" onChange={e => updateAcct(a.id, "name", e.target.value)} />
                  </div>
                  <div>
                    <label style={label}>Product</label>
                    <select style={{ ...input, cursor: "pointer" }} value={a.product} onChange={e => updateAcct(a.id, "product", e.target.value)}>
                      <option value="">Select…</option>
                      {products.map((p, i) => <option key={i} value={p}>{p}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ marginTop: "10px" }}>
                  <label style={label}>Avatar Name</label>
                  <input style={input} value={a.avatar} placeholder="e.g. Dr. Barry" onChange={e => updateAcct(a.id, "avatar", e.target.value)} />
                </div>
              </div>
            ))}

            {accounts.length < 5 && (
              <button style={{ ...btn(t.input, t.muted), width: "100%", justifyContent: "center", border: `1px dashed ${t.border}` }} onClick={addAccount}>
                + Add Account ({accounts.length}/5)
              </button>
            )}

            {cfgAccts.length > 0 && (
              <button style={{ ...btn(t.accent, "#fff"), width: "100%", justifyContent: "center", marginTop: "12px" }} onClick={() => setTab("angles")}>
                Next: Pick Angles →
              </button>
            )}
          </div>
        )}

        {/* ─── ANGLES ─── */}
        {tab === "angles" && (
          <div>
            <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
              <button style={modeB(angleMode === "bank")} onClick={() => setAngleMode("bank")}>Angle Bank</button>
              <button style={modeB(angleMode === "custom")} onClick={() => setAngleMode("custom")}>Custom</button>
            </div>

            <div style={{ marginBottom: "16px", fontFamily: mono, fontSize: "12px", color: selected.length >= 5 ? t.green : t.orange }}>
              Selected: {selected.length}/10 {selected.length >= 5 ? "✓" : "(need 5+)"}
            </div>

            {angleMode === "custom" && (
              <div>
                <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
                  <input style={{ ...input, flex: 1 }} value={newCustom} placeholder="Type your angle…"
                    onChange={e => setNewCustom(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && newCustom.trim()) { setCustomAngles(p => [...p, newCustom.trim()]); setNewCustom(""); } }} />
                  <button style={btn(t.accent, "#fff")} onClick={() => { if (newCustom.trim()) { setCustomAngles(p => [...p, newCustom.trim()]); setNewCustom(""); } }}>Add</button>
                </div>
                {!customAngles.length && <div style={{ ...card, textAlign: "center", color: t.muted, padding: "24px" }}>Type your angles above.</div>}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {customAngles.map((a, i) => (
                    <div key={i} style={{ position: "relative", display: "inline-flex" }}>
                      <button style={pill(selected.includes(a))} onClick={() => toggleSel(a)}>
                        {selected.includes(a) && "✓ "}{a}
                      </button>
                      <span onClick={() => { setCustomAngles(p => p.filter((_, j) => j !== i)); setSelected(p => p.filter(x => x !== a)); }}
                        style={{ position: "absolute", top: -4, right: -4, width: 18, height: 18, borderRadius: "50%", background: t.red, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "11px" }}>×</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {angleMode === "bank" && (
              <div>
                {CATS.map(cat => (
                  <div key={cat} style={{ marginBottom: "18px" }}>
                    <div style={{ fontFamily: mono, fontSize: "11px", fontWeight: 700, color: t.dim, marginBottom: "8px", textTransform: "uppercase" }}>
                      {cat} ({(angles[cat] || []).length})
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                      {(angles[cat] || []).map((a, i) => (
                        <div key={i} style={{ position: "relative", display: "inline-flex" }}>
                          <button style={pill(selected.includes(a))} onClick={() => toggleSel(a)}>
                            {selected.includes(a) && "✓ "}{a}
                          </button>
                          <span onClick={() => { setAngles(p => ({ ...p, [cat]: p[cat].filter((_, j) => j !== i) })); setSelected(p => p.filter(x => x !== a)); }}
                            style={{ position: "absolute", top: -4, right: -4, width: 18, height: 18, borderRadius: "50%", background: t.red, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "11px" }}>×</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selected.length >= 5 && (
              <button style={{ ...btn(t.accent, "#fff"), width: "100%", justifyContent: "center", marginTop: "12px" }} onClick={() => setTab("prompt")}>
                Next: Generate Scripts →
              </button>
            )}
          </div>
        )}

        {/* ─── SCRIPTS ─── */}
        {tab === "prompt" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "8px" }}>
              <div style={{ display: "flex", gap: "6px" }}>
                <span style={badge(t.accent, t.accentBg)}>{cfgAccts.length} accts</span>
                <span style={badge(t.green, t.greenBg)}>{selected.length} angles</span>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button style={btn(t.input, t.muted)} onClick={async () => { try { await navigator.clipboard.writeText(buildPrompt()); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {} }} disabled={!buildPrompt()}>
                  {copied ? "✓ Copied" : "Copy Prompt"}
                </button>
                <button style={btn(t.accent, "#fff")} onClick={generate} disabled={!buildPrompt() || generating}>
                  {generating ? "Generating…" : "⚡ Generate"}
                </button>
              </div>
            </div>

            {!cfgAccts.length && <div style={{ ...card, textAlign: "center", color: t.muted, padding: "32px" }}>Set up accounts first.</div>}
            {cfgAccts.length > 0 && selected.length < 5 && <div style={{ ...card, textAlign: "center", color: t.muted, padding: "32px" }}>Select 5+ angles first.</div>}

            {generating && (
              <div style={{ ...card, textAlign: "center", padding: "40px" }}>
                <div style={{ fontSize: "24px", marginBottom: "8px", animation: "spin 1s linear infinite", display: "inline-block" }}>⚡</div>
                <div style={{ fontFamily: mono, color: t.muted, fontSize: "13px" }}>Writing {cfgAccts.length * 2} scripts…</div>
              </div>
            )}

            {scriptCards.length > 0 && !generating && (
              <div>
                <div style={{ marginBottom: "12px", fontFamily: mono, fontSize: "11px", color: t.green }}>
                  ✓ {scriptCards.length} SCRIPTS READY
                  <button style={{ ...btn("transparent", t.muted), padding: "4px 10px", fontSize: "11px", marginLeft: "8px", border: `1px solid ${t.border}` }}
                    onClick={() => { setScripts(null); setScriptCards([]); setCaptions({}); }}>Redo</button>
                </div>
                {scriptCards.map((c2, i) => {
                  const exp = expandedCard === i;
                  const isW = winners.some(w => w.text === c2.body);
                  return (
                    <div key={i} style={{ ...card, borderColor: isW ? t.gold + "40" : t.border }}>
                      <div style={{ display: "flex", justifyContent: "space-between", cursor: "pointer" }} onClick={() => setExpandedCard(exp ? null : i)}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span style={badge(t.accent, t.accentBg)}>{i + 1}</span>
                          <span style={{ fontWeight: 600, fontSize: "13px" }}>{c2.title}</span>
                          {isW && <span style={badge(t.gold, t.goldBg)}>★</span>}
                        </div>
                        <span style={{ color: t.dim }}>{exp ? "▲" : "▼"}</span>
                      </div>
                      {exp && (
                        <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: `1px solid ${t.border}` }}>
                          <pre style={{ fontFamily: mono, fontSize: "12px", lineHeight: 1.7, whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0, color: t.text }}>{c2.body}</pre>
                          <button style={{ ...btn(isW ? t.goldBg : t.input, isW ? t.gold : t.muted), marginTop: "12px" }}
                            onClick={() => {
                              if (isW) setWinners(p => p.filter(w => w.text !== c2.body));
                              else setWinners(p => [{ type: "script", text: c2.body, label: c2.title, date: new Date().toLocaleDateString() }, ...p]);
                            }}>{isW ? "★ Saved" : "☆ Save to Winners"}</button>
                        </div>
                      )}
                    </div>
                  );
                })}
                <button style={{ ...btn(t.accent, "#fff"), width: "100%", justifyContent: "center", marginTop: "12px" }} onClick={() => setTab("tracker")}>
                  Next: Produce & Post →
                </button>
              </div>
            )}

            {buildPrompt() && !scripts && !generating && (
              <div style={{ ...card, fontFamily: mono, fontSize: "11px", lineHeight: 1.7, whiteSpace: "pre-wrap", color: t.dim, maxHeight: "300px", overflowY: "auto" }}>
                {buildPrompt()}
              </div>
            )}
          </div>
        )}

        {/* ─── TRACKER ─── */}
        {tab === "tracker" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "8px" }}>
              <span style={{ fontFamily: mono, fontSize: "12px", color: t.muted }}>{doneCount}/{videoKeys.length} complete</span>
              <button style={btn(t.redBg, t.red)} onClick={newDay}>↻ New Day</button>
            </div>

            {/* Progress */}
            <div style={{ ...card, padding: "12px 16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span style={{ fontFamily: mono, fontSize: "11px", color: t.muted }}>PROGRESS</span>
                <span style={{ fontFamily: mono, fontSize: "11px", fontWeight: 700, color: pct === 100 ? t.green : t.accent }}>{pct}%</span>
              </div>
              <div style={{ height: 6, borderRadius: 3, background: t.input, overflow: "hidden" }}>
                <div style={{ width: pct + "%", height: "100%", borderRadius: 3, background: pct === 100 ? t.green : t.accent, transition: "width 0.5s" }} />
              </div>
            </div>

            {!videoKeys.length && <div style={{ ...card, textAlign: "center", color: t.muted, padding: "32px" }}>Configure accounts first.</div>}

            {videoKeys.map(v => {
              const done = STEPS.every(s => tracker[v.key]?.[s]);
              const exp = expandedVid === v.key;
              return (
                <div key={v.key} style={{ ...card, opacity: done ? 0.5 : 1, background: done ? t.greenBg : t.card }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                    <div style={{ flex: 1, minWidth: 140, cursor: "pointer" }} onClick={() => setExpandedVid(exp ? null : v.key)}>
                      <div style={{ fontSize: "13px", fontWeight: 600 }}>
                        {v.label}
                        {captions[v.key] && <span style={{ ...badge(t.green, t.greenBg), marginLeft: 6 }}>CAP</span>}
                        {(ratings[v.key] || 0) > 0 && <span style={{ ...badge(t.gold, t.goldBg), marginLeft: 4 }}>{"★".repeat(ratings[v.key])}</span>}
                        <span style={{ color: t.dim, marginLeft: 6 }}>{exp ? "▲" : "▼"}</span>
                      </div>
                      <div style={{ fontSize: "11px", color: t.dim }}>{v.acct.product || "—"} · {v.acct.lang === "es" ? "ES" : "EN"}</div>
                    </div>
                    <div style={{ display: "flex", gap: "6px" }}>
                      {STEPS.map((s, i) => (
                        <button key={s} title={s} onClick={() => setTracker(p => ({ ...p, [v.key]: { ...(p[v.key] || {}), [s]: !(p[v.key] || {})[s] } }))}
                          style={{
                            width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
                            cursor: "pointer", fontSize: "10px", fontWeight: 700, fontFamily: mono, border: "none",
                            background: tracker[v.key]?.[s] ? t.greenBg : t.input,
                            color: tracker[v.key]?.[s] ? t.green : t.dim,
                            borderWidth: "1.5px", borderStyle: "solid",
                            borderColor: tracker[v.key]?.[s] ? t.green + "50" : t.border
                          }}>{tracker[v.key]?.[s] ? "✓" : i + 1}</button>
                      ))}
                    </div>
                  </div>

                  {exp && (
                    <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: `1px solid ${t.border}` }}>
                      <label style={label}>Caption</label>
                      <textarea style={{ ...input, minHeight: 70, resize: "vertical", lineHeight: 1.5 }}
                        value={captions[v.key] || ""} placeholder="Paste or generate…"
                        onChange={e => setCaptions(p => ({ ...p, [v.key]: e.target.value }))} />
                      <div style={{ display: "flex", gap: "8px", marginTop: "10px", flexWrap: "wrap" }}>
                        <button style={btn(copiedCap === v.key ? t.greenBg : t.input, copiedCap === v.key ? t.green : t.muted)}
                          onClick={async () => { if (!captions[v.key]) return; try { await navigator.clipboard.writeText(captions[v.key]); setCopiedCap(v.key); setTimeout(() => setCopiedCap(null), 2000); } catch {} }}>
                          {copiedCap === v.key ? "✓ Copied" : "Copy Caption"}
                        </button>
                        <a href="https://business.facebook.com/latest/home" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                          <button style={btn(t.accent, "#fff")}>Open Meta Suite ↗</button>
                        </a>
                      </div>

                      {/* Performance */}
                      <div style={{ marginTop: "14px", paddingTop: "12px", borderTop: `1px solid ${t.border}` }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                          <label style={{ ...label, margin: 0 }}>Performance</label>
                          <div style={{ display: "flex", gap: "2px" }}>
                            {[1, 2, 3, 4, 5].map(n => (
                              <button key={n} onClick={(e) => { e.stopPropagation(); setRatings(p => ({ ...p, [v.key]: (p[v.key] === n ? 0 : n) })); }}
                                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "18px", padding: "2px", color: n <= (ratings[v.key] || 0) ? t.gold : t.dim }}>
                                {n <= (ratings[v.key] || 0) ? "★" : "☆"}
                              </button>
                            ))}
                          </div>
                        </div>
                        <input style={input} value={notes[v.key] || ""} placeholder="Quick note…"
                          onChange={e => setNotes(p => ({ ...p, [v.key]: e.target.value }))} />
                      </div>

                      {/* Checklist */}
                      <div style={{ marginTop: "12px" }}>
                        <label style={{ ...label, marginBottom: "8px" }}>Posting Checklist</label>
                        {["Caption copied", "Video uploaded", "Thumbnail set", "Published"].map((item, i) => {
                          const ck = `pc_${v.key}_${i}`;
                          const chk = tracker[ck]?.done;
                          return (
                            <div key={i} onClick={() => setTracker(p => ({ ...p, [ck]: { done: !(p[ck]?.done) } }))}
                              style={{ display: "flex", alignItems: "center", gap: "8px", padding: "7px 0", cursor: "pointer", color: chk ? t.green : t.muted }}>
                              <div style={{ width: 20, height: 20, borderRadius: 4, border: `1.5px solid ${chk ? t.green : t.border}`, background: chk ? t.greenBg : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px" }}>
                                {chk && "✓"}
                              </div>
                              <span style={{ fontSize: "13px", textDecoration: chk ? "line-through" : "none" }}>{item}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {pct === 100 && videoKeys.length > 0 && (
              <div style={{ ...card, textAlign: "center", padding: "24px", borderColor: t.green + "40", background: t.greenBg }}>
                <div style={{ fontSize: "16px", fontWeight: 700, color: t.green }}>All posted!</div>
                <div style={{ fontSize: "13px", color: t.muted, marginTop: "4px" }}>Rate performance, then hit "New Day".</div>
              </div>
            )}
          </div>
        )}

        {/* ─── LIBRARY ─── */}
        {tab === "library" && (
          <div>
            <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
              <button style={modeB(libTab === "winners")} onClick={() => setLibTab("winners")}>Winners ({winners.length})</button>
              <button style={modeB(libTab === "history")} onClick={() => setLibTab("history")}>History ({history.length})</button>
            </div>

            {libTab === "winners" && (
              <div>
                {!winners.length && <div style={{ ...card, textAlign: "center", color: t.muted, padding: "32px" }}>Star scripts to build your winner bank.</div>}
                {winners.map((w, i) => (
                  <div key={i} style={{ ...card, borderColor: t.gold + "20" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
                          <span style={{ color: t.gold }}>★</span>
                          <span style={badge(t.accent, t.accentBg)}>{w.type}</span>
                          <span style={{ fontSize: "11px", color: t.dim, fontFamily: mono }}>{w.date}</span>
                        </div>
                        {w.label && <div style={{ fontSize: "13px", fontWeight: 600, marginBottom: "4px" }}>{w.label}</div>}
                        <div style={{ fontSize: "12px", color: t.muted, lineHeight: 1.6, maxHeight: 80, overflow: "hidden" }}>{w.text}</div>
                      </div>
                      <button onClick={() => setWinners(p => p.filter((_, j) => j !== i))}
                        style={{ ...btn(t.redBg, t.red), padding: "4px 10px", fontSize: "11px", flexShrink: 0 }}>×</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {libTab === "history" && (
              <div>
                {!history.length && <div style={{ ...card, textAlign: "center", color: t.muted, padding: "32px" }}>Complete a day and hit "New Day" to log it.</div>}
                {history.map((h, i) => {
                  const exp = expandedHist === i;
                  return (
                    <div key={i} style={card}>
                      <div style={{ display: "flex", justifyContent: "space-between", cursor: "pointer" }} onClick={() => setExpandedHist(exp ? null : i)}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span style={{ fontSize: "13px", fontWeight: 600 }}>{h.date}</span>
                          <span style={badge(t.green, t.greenBg)}>{h.done}/{h.total} posted</span>
                        </div>
                        <span style={{ color: t.dim }}>{exp ? "▲" : "▼"}</span>
                      </div>
                      {exp && (
                        <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: `1px solid ${t.border}` }}>
                          <div style={{ marginBottom: "8px" }}>
                            <label style={label}>Accounts</label>
                            <div style={{ fontSize: "13px" }}>{h.accounts.join(", ")}</div>
                          </div>
                          <div style={{ marginBottom: "8px" }}>
                            <label style={label}>Angles ({h.angles.length})</label>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                              {h.angles.map((a, j) => <span key={j} style={{ ...pill(false), fontSize: "11px", padding: "3px 8px", cursor: "default" }}>{a}</span>)}
                            </div>
                          </div>
                          <label style={label}>Videos</label>
                          {h.videos.map((v, j) => (
                            <div key={j} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "5px 0", fontSize: "12px", borderBottom: j < h.videos.length - 1 ? `1px solid ${t.border}` : "none" }}>
                              <span style={{ flex: 1 }}>{v.label}</span>
                              {v.rating > 0 && <span style={badge(t.gold, t.goldBg)}>{"★".repeat(v.rating)}</span>}
                              {v.posted && <span style={badge(t.green, t.greenBg)}>POSTED</span>}
                              {v.note && <span style={{ color: t.dim, fontStyle: "italic", fontSize: "11px" }}>{v.note}</span>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input:focus, select:focus, textarea:focus { border-color: ${t.accent} !important; box-shadow: 0 0 0 2px ${t.accent}20; }
        button:hover { filter: brightness(1.08); }
        button:active { transform: scale(0.97); }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: ${t.border}; border-radius: 3px; }
      `}</style>
    </div>
  );
}
