import React, { useState } from "react";
import { Sparkles, Plus, Trash2, Download, Lock, Loader2, FileText } from "lucide-react";

const emptyExp = () => ({ id: Date.now() + Math.random(), role: "", company: "", duration: "", bullets: "" });
const emptyEdu = () => ({ id: Date.now() + Math.random(), degree: "", school: "", year: "" });

const ACTION_VERBS = ["led", "built", "managed", "created", "improved", "increased", "reduced", "designed", "launched", "delivered", "developed", "achieved", "drove", "implemented", "optimized", "coordinated", "streamlined", "grew", "saved", "won"];

async function callClaude(prompt) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await res.json();
  const text = (data.content || []).map((b) => b.text || "").join("\n").trim();
  return text;
}

function scoreResume(data) {
  let score = 0;
  const notes = [];
  if (data.summary && data.summary.split(" ").length >= 15) score += 20;
  else notes.push("Add a 2-3 line summary");
  if (data.skills && data.skills.split(",").filter(Boolean).length >= 5) score += 20;
  else notes.push("List at least 5 skills");
  const expText = data.experience.map((e) => e.bullets).join(" ").toLowerCase();
  const verbHits = ACTION_VERBS.filter((v) => expText.includes(v)).length;
  if (verbHits >= 3) score += 30;
  else notes.push("Use more action verbs (led, built, improved...)");
  const hasNumbers = /\d/.test(expText);
  if (hasNumbers) score += 15;
  else notes.push("Add numbers/metrics to your bullet points");
  if (data.education.some((e) => e.degree)) score += 15;
  else notes.push("Add your education details");
  return { score, notes };
}

export default function ResumeBuilder() {
  const [tab, setTab] = useState("personal");
  const [template, setTemplate] = useState("classic");
  const [loadingField, setLoadingField] = useState(null);
  const [data, setData] = useState({
    name: "Aarav Sharma",
    title: "Frontend Developer",
    email: "aarav.sharma@email.com",
    phone: "+91 98765 43210",
    location: "Bengaluru, India",
    summary: "",
    skills: "React, JavaScript, HTML, CSS, Git",
    experience: [emptyExp()],
    education: [emptyEdu()],
  });

  const update = (field, value) => setData((d) => ({ ...d, [field]: value }));

  const updateExp = (id, field, value) =>
    setData((d) => ({ ...d, experience: d.experience.map((e) => (e.id === id ? { ...e, [field]: value } : e)) }));

  const updateEdu = (id, field, value) =>
    setData((d) => ({ ...d, education: d.education.map((e) => (e.id === id ? { ...e, [field]: value } : e)) }));

  const improveSummary = async () => {
    setLoadingField("summary");
    try {
      const prompt = `Write a punchy, ATS-friendly professional resume summary (2-3 sentences, no fluff, no first person "I") for a ${data.title || "professional"}. ${data.summary ? `Improve this draft: "${data.summary}"` : "Write a strong generic starting point they can edit."} Respond with ONLY the summary text, nothing else.`;
      const text = await callClaude(prompt);
      if (text) update("summary", text);
    } catch (e) {
      console.error(e);
    }
    setLoadingField(null);
  };

  const improveBullets = async (exp) => {
    setLoadingField(exp.id);
    try {
      const prompt = `Rewrite these resume bullet points for a "${exp.role || "role"}" at "${exp.company || "a company"}" to be ATS-friendly: start each with a strong action verb, include a metric or result where plausible, keep each under 20 words. Input:\n${exp.bullets || "(no draft provided, write 3 strong example bullets for this role)"}\n\nRespond with ONLY the bullet points, one per line, starting each with "- ". No preamble.`;
      const text = await callClaude(prompt);
      if (text) updateExp(exp.id, "bullets", text);
    } catch (e) {
      console.error(e);
    }
    setLoadingField(null);
  };

  const addExp = () => setData((d) => ({ ...d, experience: [...d.experience, emptyExp()] }));
  const removeExp = (id) => setData((d) => ({ ...d, experience: d.experience.filter((e) => e.id !== id) }));
  const addEdu = () => setData((d) => ({ ...d, education: [...d.education, emptyEdu()] }));
  const removeEdu = (id) => setData((d) => ({ ...d, education: d.education.filter((e) => e.id !== id) }));

  const { score, notes } = scoreResume(data);

  const tabs = [
    { id: "personal", label: "Personal" },
    { id: "summary", label: "Summary" },
    { id: "experience", label: "Experience" },
    { id: "education", label: "Education" },
    { id: "skills", label: "Skills" },
  ];

  return (
    <div style={{ fontFamily: "Inter, sans-serif", background: "#FAF9F5", minHeight: "100vh", color: "#1B2430" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        .serif { font-family: 'Fraunces', serif; }
        .mono { font-family: 'IBM Plex Mono', monospace; }
        input, textarea {
          width: 100%; padding: 10px 12px; border: 1px solid #DDD6C9; border-radius: 6px;
          background: #fff; font-family: 'Inter', sans-serif; font-size: 14px; color: #1B2430;
          outline: none; transition: border-color 0.15s;
        }
        input:focus, textarea:focus { border-color: #B8912F; }
        textarea { resize: vertical; min-height: 80px; }
        label { font-size: 12px; font-weight: 600; color: #4A5568; letter-spacing: 0.02em; text-transform: uppercase; display: block; margin-bottom: 6px; }
        .field { margin-bottom: 16px; }
        button:focus-visible, input:focus-visible, textarea:focus-visible { outline: 2px solid #B8912F; outline-offset: 2px; }
        @media print {
          .no-print { display: none !important; }
          .preview-page { box-shadow: none !important; margin: 0 !important; }
          body { background: white !important; }
        }
      `}</style>

      {/* Header */}
      <header className="no-print" style={{ borderBottom: "1px solid #DDD6C9", padding: "18px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <FileText size={22} color="#B8912F" />
        <span className="serif" style={{ fontSize: 20, fontWeight: 700 }}>Resume Craft</span>
        <span className="mono" style={{ fontSize: 11, color: "#4A5568", marginLeft: 4 }}>AI-assisted · India</span>
      </header>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, padding: 24, maxWidth: 1400, margin: "0 auto" }}>
        {/* LEFT: FORM */}
        <div className="no-print" style={{ flex: "1 1 440px", minWidth: 340 }}>
          {/* Tabs */}
          <div style={{ display: "flex", gap: 4, marginBottom: 20, borderBottom: "1px solid #DDD6C9", flexWrap: "wrap" }}>
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                style={{
                  padding: "10px 14px", border: "none", background: "none", cursor: "pointer",
                  fontSize: 13, fontWeight: 600, color: tab === t.id ? "#1B2430" : "#8A93A3",
                  borderBottom: tab === t.id ? "2px solid #B8912F" : "2px solid transparent",
                  marginBottom: -1,
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "personal" && (
            <div>
              <div className="field"><label>Full name</label><input value={data.name} onChange={(e) => update("name", e.target.value)} /></div>
              <div className="field"><label>Job title</label><input value={data.title} onChange={(e) => update("title", e.target.value)} placeholder="e.g. Frontend Developer" /></div>
              <div style={{ display: "flex", gap: 12 }}>
                <div className="field" style={{ flex: 1 }}><label>Email</label><input value={data.email} onChange={(e) => update("email", e.target.value)} /></div>
                <div className="field" style={{ flex: 1 }}><label>Phone</label><input value={data.phone} onChange={(e) => update("phone", e.target.value)} /></div>
              </div>
              <div className="field"><label>Location</label><input value={data.location} onChange={(e) => update("location", e.target.value)} /></div>
            </div>
          )}

          {tab === "summary" && (
            <div>
              <div className="field">
                <label>Professional summary</label>
                <textarea value={data.summary} onChange={(e) => update("summary", e.target.value)} placeholder="Write a couple lines about yourself, or click 'Improve with AI' to generate one." />
              </div>
              <button onClick={improveSummary} disabled={loadingField === "summary"} style={aiBtnStyle}>
                {loadingField === "summary" ? <Loader2 size={14} className="spin" style={{ animation: "spin 1s linear infinite" }} /> : <Sparkles size={14} />}
                {loadingField === "summary" ? "Improving..." : "Improve with AI"}
              </button>
            </div>
          )}

          {tab === "experience" && (
            <div>
              {data.experience.map((exp) => (
                <div key={exp.id} style={{ border: "1px solid #DDD6C9", borderRadius: 8, padding: 16, marginBottom: 14, background: "#fff" }}>
                  <div style={{ display: "flex", gap: 12 }}>
                    <div className="field" style={{ flex: 1 }}><label>Role</label><input value={exp.role} onChange={(e) => updateExp(exp.id, "role", e.target.value)} /></div>
                    <div className="field" style={{ flex: 1 }}><label>Company</label><input value={exp.company} onChange={(e) => updateExp(exp.id, "company", e.target.value)} /></div>
                  </div>
                  <div className="field"><label>Duration</label><input value={exp.duration} onChange={(e) => updateExp(exp.id, "duration", e.target.value)} placeholder="e.g. Jun 2023 - Present" /></div>
                  <div className="field"><label>What did you do?</label><textarea value={exp.bullets} onChange={(e) => updateExp(exp.id, "bullets", e.target.value)} placeholder="One point per line, plain language is fine — AI will sharpen it." /></div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => improveBullets(exp)} disabled={loadingField === exp.id} style={aiBtnStyle}>
                      {loadingField === exp.id ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : <Sparkles size={14} />}
                      {loadingField === exp.id ? "Improving..." : "Improve with AI"}
                    </button>
                    {data.experience.length > 1 && (
                      <button onClick={() => removeExp(exp.id)} style={ghostBtnStyle}><Trash2 size={14} /></button>
                    )}
                  </div>
                </div>
              ))}
              <button onClick={addExp} style={dashedBtnStyle}><Plus size={14} /> Add another role</button>
            </div>
          )}

          {tab === "education" && (
            <div>
              {data.education.map((edu) => (
                <div key={edu.id} style={{ border: "1px solid #DDD6C9", borderRadius: 8, padding: 16, marginBottom: 14, background: "#fff" }}>
                  <div className="field"><label>Degree</label><input value={edu.degree} onChange={(e) => updateEdu(edu.id, "degree", e.target.value)} placeholder="e.g. B.Tech Computer Science" /></div>
                  <div style={{ display: "flex", gap: 12 }}>
                    <div className="field" style={{ flex: 1 }}><label>School / College</label><input value={edu.school} onChange={(e) => updateEdu(edu.id, "school", e.target.value)} /></div>
                    <div className="field" style={{ flex: 1 }}><label>Year</label><input value={edu.year} onChange={(e) => updateEdu(edu.id, "year", e.target.value)} placeholder="2024" /></div>
                  </div>
                  {data.education.length > 1 && (
                    <button onClick={() => removeEdu(edu.id)} style={ghostBtnStyle}><Trash2 size={14} /></button>
                  )}
                </div>
              ))}
              <button onClick={addEdu} style={dashedBtnStyle}><Plus size={14} /> Add education</button>
            </div>
          )}

          {tab === "skills" && (
            <div className="field">
              <label>Skills (comma separated)</label>
              <textarea value={data.skills} onChange={(e) => update("skills", e.target.value)} placeholder="React, Python, Team leadership..." />
            </div>
          )}

          {/* Score card */}
          <div style={{ marginTop: 24, border: "1px solid #DDD6C9", borderRadius: 8, padding: 16, background: "#fff" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>Resume strength</span>
              <span className="mono" style={{ fontSize: 20, fontWeight: 700, color: score >= 70 ? "#3D7A4E" : score >= 40 ? "#B8912F" : "#B4442E" }}>{score}/100</span>
            </div>
            <div style={{ height: 6, background: "#EFEAE0", borderRadius: 3, overflow: "hidden", marginBottom: 12 }}>
              <div style={{ height: "100%", width: `${score}%`, background: score >= 70 ? "#3D7A4E" : score >= 40 ? "#B8912F" : "#B4442E", transition: "width 0.3s" }} />
            </div>
            {notes.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "#4A5568", lineHeight: 1.7 }}>
                {notes.map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            )}
          </div>
        </div>

        {/* RIGHT: PREVIEW */}
        <div style={{ flex: "1 1 480px", minWidth: 340 }}>
          <div className="no-print" style={{ display: "flex", gap: 8, marginBottom: 14, alignItems: "center" }}>
            <button onClick={() => setTemplate("classic")} style={template === "classic" ? templateBtnActive : templateBtn}>Classic</button>
            <button onClick={() => setTemplate("modern")} style={{ ...templateBtn, opacity: 0.6, cursor: "default", display: "flex", alignItems: "center", gap: 4 }} disabled>
              <Lock size={12} /> Modern (Pro)
            </button>
            <div style={{ flex: 1 }} />
            <button onClick={() => window.print()} style={downloadBtnStyle}><Download size={14} /> Download PDF</button>
          </div>

          <div className="preview-page" style={{ background: "#fff", boxShadow: "0 1px 2px rgba(27,36,48,0.06), 0 8px 30px rgba(27,36,48,0.10)", padding: "48px 44px", minHeight: 700, maxWidth: 640, margin: "0 auto" }}>
            <div style={{ borderBottom: "2px solid #1B2430", paddingBottom: 14, marginBottom: 18 }}>
              <div className="serif" style={{ fontSize: 30, fontWeight: 700 }}>{data.name || "Your Name"}</div>
              <div style={{ fontSize: 15, color: "#B8912F", fontWeight: 600, marginTop: 2 }}>{data.title || "Your Job Title"}</div>
              <div className="mono" style={{ fontSize: 11.5, color: "#4A5568", marginTop: 8, display: "flex", gap: 12, flexWrap: "wrap" }}>
                {data.email && <span>{data.email}</span>}
                {data.phone && <span>{data.phone}</span>}
                {data.location && <span>{data.location}</span>}
              </div>
            </div>

            {data.summary && (
              <div style={{ marginBottom: 20 }}>
                <div style={sectionLabel}>Summary</div>
                <div style={{ fontSize: 13.5, lineHeight: 1.6, color: "#2D3648" }}>{data.summary}</div>
              </div>
            )}

            {data.experience.some((e) => e.role || e.bullets) && (
              <div style={{ marginBottom: 20 }}>
                <div style={sectionLabel}>Experience</div>
                {data.experience.map((exp) => (exp.role || exp.bullets) && (
                  <div key={exp.id} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, fontWeight: 700 }}>
                      <span>{exp.role || "Role"} {exp.company && `· ${exp.company}`}</span>
                      <span className="mono" style={{ fontSize: 11, color: "#8A93A3", fontWeight: 400 }}>{exp.duration}</span>
                    </div>
                    <div style={{ fontSize: 13, lineHeight: 1.7, color: "#2D3648", whiteSpace: "pre-line", marginTop: 4 }}>{exp.bullets}</div>
                  </div>
                ))}
              </div>
            )}

            {data.education.some((e) => e.degree) && (
              <div style={{ marginBottom: 20 }}>
                <div style={sectionLabel}>Education</div>
                {data.education.map((edu) => edu.degree && (
                  <div key={edu.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, marginBottom: 4 }}>
                    <span><strong>{edu.degree}</strong>{edu.school && `, ${edu.school}`}</span>
                    <span className="mono" style={{ fontSize: 11, color: "#8A93A3" }}>{edu.year}</span>
                  </div>
                ))}
              </div>
            )}

            {data.skills && (
              <div>
                <div style={sectionLabel}>Skills</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {data.skills.split(",").map((s) => s.trim()).filter(Boolean).map((s, i) => (
                    <span key={i} style={{ fontSize: 11.5, padding: "3px 10px", borderRadius: 12, background: "#F4EFE3", color: "#8A6D1F", fontWeight: 600 }}>{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const sectionLabel = { fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#B8912F", marginBottom: 8, borderBottom: "1px solid #EFEAE0", paddingBottom: 4 };
const aiBtnStyle = { display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", background: "#1B2430", color: "#fff", border: "none", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer" };
const ghostBtnStyle = { display: "flex", alignItems: "center", gap: 6, padding: "8px 10px", background: "none", color: "#B4442E", border: "1px solid #EFDAD3", borderRadius: 6, fontSize: 13, cursor: "pointer" };
const dashedBtnStyle = { display: "flex", alignItems: "center", gap: 6, padding: "10px 14px", background: "none", color: "#4A5568", border: "1px dashed #DDD6C9", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer", width: "100%", justifyContent: "center" };
const templateBtn = { padding: "7px 12px", borderRadius: 6, border: "1px solid #DDD6C9", background: "#fff", fontSize: 12.5, fontWeight: 600, cursor: "pointer", color: "#4A5568" };
const templateBtnActive = { ...templateBtn, background: "#1B2430", color: "#fff", borderColor: "#1B2430" };
const downloadBtnStyle = { display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", background: "#B8912F", color: "#fff", border: "none", borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: "pointer" };
