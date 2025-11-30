"use client";
import { useState, useEffect, useRef } from "react";

export default function Home() {
  const [content, setContent] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const lastSavedContent = useRef("");

  useEffect(() => {
    fetch("/api/versions")
      .then(res => res.json())
      .then(data => {
        setHistory(data);
        if (data.length) lastSavedContent.current = data[data.length - 1].content || "";
      });
  }, []);

  const saveVersion = async () => {
    const trimmed = (content || "").replace(/\s+/g, " ").trim();
    if (trimmed === (lastSavedContent.current || "").replace(/\s+/g, " ").trim()) {
      // nothing changed — avoid duplicate save
      return;
    }

    setLoading(true);
    const res = await fetch("/api/save-version", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: content }),
    });
    const newHistory = await res.json();
    setHistory(newHistory);
    if (newHistory.length) lastSavedContent.current = newHistory[newHistory.length - 1].content || "";
    setLoading(false);
  };

  return (
    <div style={{
      maxWidth: 900,
      margin: "24px auto",
      fontFamily: "Inter, Arial, sans-serif",
      color: "#e6e6e6",
      background: "#0b0b0b",
      minHeight: "90vh",
      padding: 24,
      borderRadius: 8
    }}>
      <h1 style={{ margin: 0 }}>Mini Audit Trail Generator</h1>

      <p style={{ color: "#bfbfbf", marginTop: 8 }}>
        Edit text below and click <strong>Save Version</strong> to record changes.
      </p>

      <textarea
        rows={8}
        style={{
          width: "100%",
          padding: 12,
          marginTop: 12,
          borderRadius: 6,
          border: "1px solid #333",
          background: "#111",
          color: "#fff",
          fontSize: 16
        }}
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
        <button
          onClick={saveVersion}
          disabled={loading}
          style={{
            padding: "8px 14px",
            borderRadius: 6,
            border: "none",
            cursor: "pointer",
            background: "#0ea5a4",
            color: "#042f2f",
            fontWeight: 600
          }}
        >
          {loading ? "Saving..." : "Save Version"}
        </button>

        <button
          onClick={() => { setContent(""); }}
          style={{
            padding: "8px 14px",
            borderRadius: 6,
            border: "1px solid #333",
            background: "transparent",
            color: "#fff"
          }}
        >
          Clear
        </button>
      </div>

      <h2 style={{ marginTop: 24 }}>Version History</h2>

      <div style={{
        marginTop: 12,
        background: "#070707",
        padding: 12,
        borderRadius: 6,
        maxHeight: "50vh",
        overflow: "auto"
      }}>
        {history.length === 0 && <div style={{ color: "#999" }}>No versions saved yet.</div>}

        <ul style={{ listStyle: "none", paddingLeft: 0, margin: 0 }}>
          {history.slice().reverse().map(v => (
            <li key={v.id} style={{ padding: 10, borderBottom: "1px solid #111" }}>
              <div style={{ fontSize: 13, color: "#a6f1ee", fontWeight: 700 }}>{v.timestamp}</div>
              <div style={{ fontSize: 14, marginTop: 6 }}>
                <strong>Added:</strong> {v.addedWords.length ? v.addedWords.join(", ") : <span style={{ color: "#999" }}>None</span>}
              </div>
              <div style={{ fontSize: 14 }}>
                <strong>Removed:</strong> {v.removedWords.length ? v.removedWords.join(", ") : <span style={{ color: "#999" }}>None</span>}
              </div>
              <div style={{ fontSize: 13, color: "#cfcfcf", marginTop: 6 }}>
                Length: {v.oldLength} → {v.newLength}
              </div>
              <details style={{ marginTop: 8 }}>
                <summary style={{ color: "#bfbfbf", cursor: "pointer" }}>View content</summary>
                <pre style={{ whiteSpace: "pre-wrap", marginTop: 8, color: "#eee", background: "#000", padding: 8, borderRadius: 6 }}>{v.content}</pre>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
