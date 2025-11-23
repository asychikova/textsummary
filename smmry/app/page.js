"use client";

import { useState, useEffect } from "react";

export default function Home() {
  const [mode, setMode] = useState("text");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [clearClicked, setClearClicked] = useState(false);
  const [summarizeClicked, setSummarizeClicked] = useState(false);

  const [bgLoaded, setBgLoaded] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.src = "/background.jpg";
    img.onload = () => setBgLoaded(true);
  }, []);

  function switchMode(newMode) {
    setMode(newMode);

    setSummary("");
    setErr("");
    setStats(null);
    setLoading(false);

    if (newMode === "text") setUrl("");
    if (newMode === "url") setText("");
  }

  async function handleSummarize() {
    setErr("");
    setSummary("");
    setStats(null);

    if (mode === "text" && text.trim().length < 20) {
      setErr("Please paste at least ~20 characters of text.");
      return;
    }
    if (mode === "url" && !url.trim()) {
      setErr("Please enter a valid URL.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "text" ? { raw_text: text } : { web_url: url }
        ),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unknown error");

      setSummary(data.summary);
      setStats(data.stats);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.page}>
      <div
        style={{
          ...styles.bgLayer,
          opacity: bgLoaded ? 1 : 0,
        }}
      />

      <div style={styles.card}>
        <h1 style={styles.title}>AI Summarizer</h1>
        <p style={styles.subtitle}>
          Paste text or a URL and get a clean summary.
        </p>

        <div style={styles.tabs}>
          <button
            onClick={() => switchMode("text")}
            style={{
              ...styles.tab,
              ...(mode === "text" ? styles.tabActive : {}),
            }}
          >
            Text
          </button>

          <button
            onClick={() => switchMode("url")}
            style={{
              ...styles.tab,
              ...(mode === "url" ? styles.tabActive : {}),
            }}
          >
            URL
          </button>
        </div>

        {mode === "text" ? (
          <textarea
            placeholder="Paste your text here..."
            style={styles.textarea}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        ) : (
          <input
            placeholder="https://example.com/article"
            style={styles.input}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        )}

        <button
          onClick={() => {
            setText("");
            setUrl("");

            setClearClicked(true);
            setTimeout(() => setClearClicked(false), 150);
          }}
          style={{
            ...styles.clearButton,
            ...(clearClicked ? styles.clearButtonActive : {}),
          }}
        >
          Clear
        </button>

        <button
          onClick={() => {
            setSummarizeClicked(true);
            setTimeout(() => setSummarizeClicked(false), 150);

            handleSummarize();
          }}
          style={{
            ...styles.button,
            ...(summarizeClicked ? styles.buttonActive : {}),
          }}
          disabled={loading}
        >
          {loading ? "Summarizing..." : "Summarize"}
        </button>

        {err && <div style={styles.error}>{err}</div>}

        {summary && (
          <div style={styles.output}>
            <h2 style={styles.outputTitle}>Summary</h2>
            <p style={styles.summaryText}>{summary}</p>

            {stats && (
              <div style={styles.stats}>
                <div>
                  <b>Original words:</b> {stats.original_words}
                </div>
                <div>
                  <b>Summary words:</b> {stats.summary_words}
                </div>
                <div>
                  <b>Reduction:</b> {stats.reduction_percent}%
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    padding: 24,
    position: "relative",
    overflow: "hidden",
    color: "white",
    fontFamily: "system-ui, sans-serif",
  },

  // BACKGROUND fade-in layer
  bgLayer: {
    position: "absolute",
    inset: 0,
    backgroundImage: 'url("/background.jpg")',
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    transition: "opacity 1.2s ease",
    zIndex: 0,
  },

  card: {
    width: "100%",
    maxWidth: 760,
    background: "rgba(21,21,28,0.85)",
    borderRadius: 16,
    padding: 24,
    boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
    position: "relative",
    zIndex: 1,
    backdropFilter: "blur(8px)",
  },

  title: {
    fontSize: 38,
    marginBottom: 6,
    fontFamily: '"DM Serif Text", serif',
    fontWeight: 400,
  },

  subtitle: { opacity: 0.8, marginBottom: 16 },

  tabs: {
    display: "flex",
    gap: 8,
    marginBottom: 12,
  },

  tab: {
    flex: 1,
    padding: "10px 12px",
    background: "#222232",
    color: "white",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
  },

  tabActive: {
    background: "#3b3bf5",
    fontWeight: 700,
  },

  textarea: {
    width: "100%",
    minHeight: 180,
    padding: 12,
    borderRadius: 12,
    border: "1px solid #2e2e40",
    background: "#0f0f16",
    color: "white",
    outline: "none",
    marginBottom: 12,
    fontSize: 15,
    lineHeight: 1.5,
    resize: "none",
  },

  input: {
    width: "100%",
    padding: 12,
    borderRadius: 12,
    border: "1px solid #2e2e40",
    background: "#0f0f16",
    color: "white",
    outline: "none",
    marginBottom: 12,
    fontSize: 15,
  },

  clearButton: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 12,
    fontSize: 16,
    fontWeight: 700,
    color: "white",
    cursor: "pointer",
    marginBottom: 12,
    background: "#222232",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    boxShadow:
      "0 8px 20px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.08)",
    transition: "background 0.15s ease",
  },

  clearButtonActive: {
    background: "rgba(59, 59, 245, 0.40)",
  },

  buttonActive: {
    background: "rgba(59, 59, 245, 0.75)",
  },

  button: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 12,
    background: "#3b3bf5",
    color: "white",
    fontWeight: 700,
    border: "none",
    cursor: "pointer",
    fontSize: 16,
    transition: "background 0.15s ease",
  },

  error: {
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    background: "#3a1010",
    border: "1px solid #7a1e1e",
  },

  output: {
    marginTop: 18,
    padding: 14,
    borderRadius: 12,
    background: "#0f0f16",
    border: "1px solid #2e2e40",
  },

  outputTitle: { fontSize: 18, marginBottom: 8 },

  summaryText: { whiteSpace: "pre-wrap", lineHeight: 1.6 },

  stats: {
    marginTop: 10,
    fontSize: 14,
    opacity: 0.9,
    display: "grid",
    gap: 4,
  },
};

