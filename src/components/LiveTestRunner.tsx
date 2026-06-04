"use client";

import { useState, useEffect, useRef } from "react";
import { Play, Square, Terminal, ShieldAlert, CheckCircle2, AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";

interface TestCase {
  id: string;
  name: string;
  description: string | null;
  mode: string;
  content: string;
}

interface Step {
  id: string;
  description: string;
  status: "PENDING" | "RUNNING" | "PASSED" | "FAILED";
  screenshotUrl?: string;
  error?: string;
}

interface LiveTestRunnerProps {
  testCase: TestCase;
}

export default function LiveTestRunner({ testCase }: LiveTestRunnerProps) {
  const [headed, setHeaded] = useState(true);
  const [status, setStatus] = useState<"idle" | "running" | "passed" | "failed">("idle");
  const [steps, setSteps] = useState<Step[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [activeScreenshot, setActiveScreenshot] = useState<string | null>(null);
  
  const eventSourceRef = useRef<EventSource | null>(null);
  const terminalEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll logs terminal
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  // Clean up SSE on unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const startTest = () => {
    if (status === "running") return;

    setStatus("running");
    setLogs(["[PromptQA] Connecting to Playwright SSE Runner...\n"]);
    
    // Parse initial steps from content for visual placeholders
    if (testCase.mode === "PROMPT") {
      const parsedLines = testCase.content
        .split("\n")
        .map(l => l.trim())
        .filter(l => l.length > 0 && !l.startsWith("#"));
      setSteps(parsedLines.map((line, idx) => ({
        id: idx.toString(),
        description: line,
        status: "PENDING"
      })));
    } else {
      setSteps([
        { id: "init", description: "Initialize Playwright script context", status: "PENDING" },
        { id: "run", description: "Execute test scripts actions", status: "PENDING" }
      ]);
    }
    
    setActiveScreenshot(null);

    const es = new EventSource(`/api/run-test?id=${testCase.id}&headed=${headed}`);
    eventSourceRef.current = es;

    es.addEventListener("init", (event: any) => {
      const data = JSON.parse(event.data);
      setLogs(prev => [...prev, `[System] Created run session: ${data.runId}\n`]);
    });

    es.addEventListener("log", (event: any) => {
      const data = JSON.parse(event.data);
      setLogs(prev => [...prev, data.message]);
    });

    es.addEventListener("steps", (event: any) => {
      const data = JSON.parse(event.data);
      setSteps(data.steps);
      
      // Auto-focus the latest screenshot
      const stepsWithScreenshots = data.steps.filter((s: Step) => s.screenshotUrl);
      if (stepsWithScreenshots.length > 0) {
        const latest = stepsWithScreenshots[stepsWithScreenshots.length - 1];
        setActiveScreenshot(latest.screenshotUrl);
      }
    });

    es.addEventListener("done", (event: any) => {
      const data = JSON.parse(event.data);
      setStatus(data.status.toLowerCase() as any);
      setSteps(data.steps);
      es.close();
    });

    es.onerror = (err) => {
      console.error("SSE Error:", err);
      setLogs(prev => [...prev, "[Error] Execution stream disconnected unexpectedly.\n"]);
      setStatus("failed");
      es.close();
    };
  };

  const stopTest = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      setLogs(prev => [...prev, "\n[System] Execution aborted by user.\n"]);
      setStatus("idle");
    }
  };

  // Find the URL to display in our virtual address bar
  // Let's parse it from active steps or show a default placeholder
  const getCurrentUrl = () => {
    if (testCase.mode === "PROMPT") {
      const activeStep = steps.find(s => s.status === "RUNNING" || s.status === "PASSED");
      if (activeStep) {
        const match = activeStep.description.match(/(?:open|goto)\s+(https?:\/\/[^\s]+)/i);
        if (match) return match[1];
      }
    }
    return "http://localhost:browser";
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {/* Header Info */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ fontSize: "1.75rem", fontWeight: 700 }}>Live Runner: {testCase.name}</h2>
          <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.9rem", marginTop: "0.25rem" }}>
            {testCase.mode} Mode &bull; {testCase.description || "No description provided."}
          </p>
        </div>

        {/* Options / Action Trigger */}
        <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          {/* Headed / Headless Toggle */}
          {status === "idle" && (
            <button
              onClick={() => setHeaded(!headed)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.85rem",
                fontWeight: 600,
                color: "hsl(var(--muted-foreground))",
                background: "hsl(var(--secondary))",
                border: "1px solid hsl(var(--border))",
                padding: "0.6rem 1rem",
                borderRadius: "var(--radius)",
                cursor: "pointer",
              }}
            >
              {headed ? (
                <>
                  <Eye size={16} style={{ color: "hsl(var(--primary))" }} />
                  Local Headed Browser Window (ON)
                </>
              ) : (
                <>
                  <EyeOff size={16} />
                  Headless Mode (Background Only)
                </>
              )}
            </button>
          )}

          {status === "running" ? (
            <button
              onClick={stopTest}
              className="glow-btn"
              style={{
                padding: "0.75rem 1.5rem",
                borderRadius: "var(--radius)",
                color: "white",
                background: "hsl(var(--destructive))",
                fontWeight: 600,
                fontSize: "0.85rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                border: "none",
                cursor: "pointer",
              }}
            >
              <Square size={16} fill="white" />
              Abort Execution
            </button>
          ) : (
            <button
              onClick={startTest}
              className="glow-btn gradient-bg"
              style={{
                padding: "0.75rem 1.5rem",
                borderRadius: "var(--radius)",
                color: "white",
                fontWeight: 600,
                fontSize: "0.85rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                border: "none",
                cursor: "pointer",
              }}
            >
              <Play size={16} fill="white" />
              Execute Test Case
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Left Virtual Browser Viewport, Right Tracker & Logs */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "2rem" }}>
        {/* Left Side: Virtual Browser Viewport */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.5rem" }}>
            Browser Viewport Screencast
            {status === "running" && (
              <span style={{ fontSize: "0.75rem", background: "rgba(16, 185, 129, 0.15)", color: "#10b981", padding: "0.15rem 0.4rem", borderRadius: "4px", display: "inline-flex", alignItems: "center", gap: "0.25rem", fontWeight: 600 }}>
                <Loader2 size={12} className="live-pulse" style={{ animation: "spin 1.5s linear infinite" }} />
                STREAMING LIVE
              </span>
            )}
          </h3>

          {/* Virtual Chromium Window */}
          <div className="glass" style={{
            borderRadius: "var(--radius)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            border: "1px solid hsl(var(--card-border))",
            boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
          }}>
            {/* Browser Header Bar */}
            <div style={{
              background: "#182235",
              padding: "0.6rem 1rem",
              display: "flex",
              alignItems: "center",
              gap: "1.25rem",
              borderBottom: "1px solid hsl(var(--border))",
            }}>
              {/* Fake window buttons */}
              <div style={{ display: "flex", gap: "0.35rem" }}>
                <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#ef4444" }} />
                <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#f59e0b" }} />
                <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#10b981" }} />
              </div>

              {/* Fake address bar */}
              <div style={{
                flex: 1,
                background: "#0c1322",
                borderRadius: "6px",
                padding: "0.3rem 0.75rem",
                fontSize: "0.75rem",
                color: "hsl(var(--muted-foreground))",
                fontFamily: "monospace",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                border: "1px solid rgba(255,255,255,0.05)",
                overflow: "hidden",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
              }}>
                <span style={{ color: "#10b981" }}>https://</span>
                <span>{getCurrentUrl().replace(/^https?:\/\//, "")}</span>
              </div>
            </div>

            {/* Viewport Screen */}
            <div style={{
              height: "400px",
              background: "#090f1d",
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}>
              {activeScreenshot ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeScreenshot}
                  alt="Live Test Viewport Screenshot"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    transition: "all 0.3s ease",
                  }}
                />
              ) : (
                <div style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "1rem",
                  color: "hsl(var(--muted-foreground))",
                  fontSize: "0.85rem",
                  textAlign: "center",
                  padding: "2rem",
                }}>
                  {status === "idle" && (
                    <>
                      <Eye size={36} />
                      <p>Click "Execute Test Case" to watch the browser actions visually inside this screen</p>
                    </>
                  )}
                  {status === "running" && (
                    <>
                      <Loader2 size={36} className="live-pulse" style={{ animation: "spin 1.5s linear infinite", color: "hsl(var(--primary))" }} />
                      <p>Running test... waiting for first browser action screenshot</p>
                    </>
                  )}
                </div>
              )}

              {/* Status overlay */}
              {status !== "idle" && status !== "running" && (
                <div className="glass" style={{
                  position: "absolute",
                  bottom: "1rem",
                  right: "1rem",
                  padding: "0.5rem 1rem",
                  borderRadius: "6px",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  color: status === "passed" ? "#10b981" : "#ef4444",
                  border: status === "passed" ? "1px solid rgba(16,185,129,0.3)" : "1px solid rgba(239,68,68,0.3)",
                }}>
                  {status === "passed" ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                  Test Suite: {status.toUpperCase()}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Step Tracker & Live Logs */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Step Progress Tracker */}
          <div className="glass" style={{
            padding: "1.5rem",
            borderRadius: "var(--radius)",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            maxHeight: "260px",
            overflowY: "auto",
          }}>
            <h4 style={{ fontSize: "0.95rem", fontWeight: 600 }}>Test Steps Progress</h4>
            
            {steps.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {steps.map((step, idx) => (
                  <div
                    key={step.id || idx}
                    onClick={() => step.screenshotUrl && setActiveScreenshot(step.screenshotUrl)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "1rem",
                      padding: "0.5rem 0.75rem",
                      borderRadius: "6px",
                      background: step.screenshotUrl && activeScreenshot === step.screenshotUrl ? "rgba(167, 139, 250, 0.1)" : "transparent",
                      border: step.screenshotUrl && activeScreenshot === step.screenshotUrl ? "1px solid hsl(var(--primary) / 0.3)" : "1px solid transparent",
                      cursor: step.screenshotUrl ? "pointer" : "default",
                      fontSize: "0.8rem",
                      transition: "all 0.2s",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", overflow: "hidden" }}>
                      {step.status === "PENDING" && (
                        <div style={{ width: "12px", height: "12px", borderRadius: "50%", border: "2px solid hsl(var(--border))" }} />
                      )}
                      {step.status === "RUNNING" && (
                        <Loader2 size={14} className="live-pulse" style={{ animation: "spin 1.5s linear infinite", color: "hsl(var(--primary))" }} />
                      )}
                      {step.status === "PASSED" && (
                        <CheckCircle2 size={14} style={{ color: "#10b981", flexShrink: 0 }} />
                      )}
                      {step.status === "FAILED" && (
                        <AlertCircle size={14} style={{ color: "hsl(var(--destructive))", flexShrink: 0 }} />
                      )}
                      <span style={{
                        textDecoration: step.status === "PASSED" ? "line-through" : "none",
                        color: step.status === "PENDING" ? "hsl(var(--muted-foreground))" : "hsl(var(--foreground))",
                        fontWeight: step.status === "RUNNING" ? 600 : 400,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}>
                        {step.description}
                      </span>
                    </div>

                    {step.screenshotUrl && (
                      <span style={{
                        fontSize: "0.65rem",
                        color: "hsl(var(--primary))",
                        fontWeight: 600,
                        background: "rgba(167, 139, 250, 0.15)",
                        padding: "0.15rem 0.4rem",
                        borderRadius: "4px",
                      }}>
                        Show Image
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ fontSize: "0.8rem", color: "hsl(var(--muted-foreground))", fontStyle: "italic" }}>
                Steps checklist will generate when execution starts.
              </div>
            )}
          </div>

          {/* Terminal Logs Panel */}
          <div className="glass" style={{
            padding: "1.5rem",
            borderRadius: "var(--radius)",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            background: "#05070c",
            border: "1px solid #111a2e",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #111a2e", paddingBottom: "0.5rem" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.8rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>
                <Terminal size={14} />
                CONSOLE LOGGER
              </span>
              <span style={{ fontSize: "0.65rem", color: "#64748b", fontFamily: "monospace" }}>localhost:stream</span>
            </div>

            <div style={{
              height: "200px",
              overflowY: "auto",
              fontFamily: "Courier New, monospace",
              fontSize: "0.75rem",
              lineHeight: "1.4",
              color: "#38bdf8",
              display: "flex",
              flexDirection: "column",
              gap: "0.2rem",
            }}>
              {logs.length > 0 ? (
                logs.map((logLine, idx) => (
                  <div key={idx} style={{
                    color: logLine.includes("Error") || logLine.includes("FAILED") ? "#f87171" : logLine.includes("Success") || logLine.includes("PASSED") ? "#4ade80" : "#38bdf8",
                    whiteSpace: "pre-wrap"
                  }}>
                    {logLine}
                  </div>
                ))
              ) : (
                <div style={{ color: "#475569" }}>System idle. Ready to record logs.</div>
              )}
              <div ref={terminalEndRef} />
            </div>
          </div>
        </div>
      </div>

      {/* Styles for loader spin */}
      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
