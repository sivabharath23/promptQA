"use client";

import { useState } from "react";
import { ArrowLeft, Printer, Calendar, Clock, CheckCircle2, XCircle, FileCode2, Terminal, AlertTriangle } from "lucide-react";
import Link from "next/link";

interface Step {
  id: string;
  description: string;
  status: "PENDING" | "RUNNING" | "PASSED" | "FAILED";
  screenshotUrl?: string;
  error?: string;
}

interface ReportDetailsProps {
  report: {
    id: string;
    status: string;
    logs: string;
    startedAt: Date;
    duration: number | null;
    steps: any; // Step[]
    testCase: {
      name: string;
      description: string | null;
      mode: string;
      content: string;
    };
  };
}

export default function ReportDetails({ report }: ReportDetailsProps) {
  const steps = (report.steps as Step[]) || [];
  const [activeStepId, setActiveStepId] = useState<string | null>(
    steps.length > 0 ? steps[0].id : null
  );

  const activeStep = steps.find(s => s.id === activeStepId);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }} className="report-print-container">
      {/* Header (Hidden on print) */}
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link href="/reports" style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0.5rem",
            borderRadius: "50%",
            background: "hsl(var(--secondary))",
            border: "1px solid hsl(var(--border))",
            color: "hsl(var(--muted-foreground))",
          }}>
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h2 style={{ fontSize: "1.75rem", fontWeight: 700 }}>Execution Report</h2>
            <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.9rem", marginTop: "0.25rem" }}>
              Detailed step diagnostics and screenshots of run session.
            </p>
          </div>
        </div>

        <button
          onClick={handlePrint}
          className="glow-btn"
          style={{
            padding: "0.6rem 1.25rem",
            borderRadius: "var(--radius)",
            background: "hsl(var(--secondary))",
            border: "1px solid hsl(var(--border))",
            fontWeight: 600,
            fontSize: "0.85rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            cursor: "pointer",
            color: "white",
          }}
        >
          <Printer size={16} />
          Export to PDF / Print
        </button>
      </div>

      {/* Meta Cards Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr", gap: "1.5rem" }}>
        {/* Test case info */}
        <div className="glass" style={{ padding: "1.5rem", borderRadius: "var(--radius)" }}>
          <span style={{ fontSize: "0.75rem", color: "hsl(var(--muted-foreground))", fontWeight: 600 }}>Test Case</span>
          <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginTop: "0.5rem", marginBottom: "0.25rem" }}>
            {report.testCase.name}
          </h3>
          <p style={{ fontSize: "0.8rem", color: "hsl(var(--muted-foreground))" }}>
            {report.testCase.description || "No description"}
          </p>
        </div>

        {/* Execution details */}
        <div className="glass" style={{ padding: "1.5rem", borderRadius: "var(--radius)", display: "flex", gap: "1rem", alignItems: "center" }}>
          <div style={{
            padding: "0.75rem",
            borderRadius: "8px",
            background: report.status === "PASSED" ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
            color: report.status === "PASSED" ? "#10b981" : "#ef4444",
          }}>
            {report.status === "PASSED" ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
          </div>
          <div>
            <span style={{ fontSize: "0.75rem", color: "hsl(var(--muted-foreground))", fontWeight: 600 }}>Outcome Status</span>
            <h3 style={{ fontSize: "1.4rem", fontWeight: 700, color: report.status === "PASSED" ? "#10b981" : "#ef4444" }}>
              {report.status}
            </h3>
          </div>
        </div>

        {/* Time statistics */}
        <div className="glass" style={{ padding: "1.5rem", borderRadius: "var(--radius)", display: "flex", flexDirection: "column", gap: "0.5rem", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem" }}>
            <Calendar size={14} style={{ color: "hsl(var(--muted-foreground))" }} />
            <span style={{ color: "hsl(var(--muted-foreground))" }}>Executed:</span>
            <span style={{ fontWeight: 600 }}>{new Date(report.startedAt).toLocaleString()}</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem" }}>
            <Clock size={14} style={{ color: "hsl(var(--muted-foreground))" }} />
            <span style={{ color: "hsl(var(--muted-foreground))" }}>Duration:</span>
            <span style={{ fontWeight: 600 }}>{report.duration ? `${(report.duration / 1000).toFixed(2)}s` : "Pending"}</span>
          </div>
        </div>
      </div>

      {/* Main Content: Left Steps Tracker, Right Image Explorer */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "2rem" }} className="print-grid-layout">
        {/* Steps Audit Log */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 600 }}>Execution Trace Log</h3>

          <div className="glass" style={{ padding: "1.5rem", borderRadius: "var(--radius)", display: "flex", flexDirection: "column", gap: "1rem" }}>
            {steps.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {steps.map((step, idx) => {
                  const isActive = step.id === activeStepId;
                  return (
                    <div
                      key={step.id || idx}
                      onClick={() => step.screenshotUrl && setActiveStepId(step.id)}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.5rem",
                        padding: "0.75rem 1rem",
                        borderRadius: "8px",
                        background: isActive ? "rgba(167, 139, 250, 0.08)" : "hsl(var(--secondary) / 0.4)",
                        border: isActive ? "1px solid hsl(var(--primary) / 0.4)" : "1px solid hsl(var(--border) / 0.5)",
                        cursor: step.screenshotUrl ? "pointer" : "default",
                        transition: "all 0.2s",
                      }}
                      className="print-step-item"
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          {step.status === "PASSED" ? (
                            <CheckCircle2 size={16} style={{ color: "#10b981", flexShrink: 0 }} />
                          ) : (
                            <XCircle size={16} style={{ color: "#ef4444", flexShrink: 0 }} />
                          )}
                          <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Step {idx + 1}</span>
                        </div>
                        {step.screenshotUrl && (
                          <span style={{ fontSize: "0.7rem", color: "hsl(var(--primary))", fontWeight: 600 }} className="no-print">
                            View Screenshot
                          </span>
                        )}
                      </div>

                      <p style={{ fontSize: "0.8rem", color: "hsl(var(--foreground))", paddingLeft: "1.5rem" }}>
                        {step.description}
                      </p>

                      {/* Error details if failed */}
                      {step.error && (
                        <div style={{
                          margin: "0.5rem 0 0 1.5rem",
                          padding: "0.75rem",
                          borderRadius: "6px",
                          background: "rgba(239, 68, 68, 0.08)",
                          border: "1px solid rgba(239, 68, 68, 0.2)",
                          color: "#ef4444",
                          fontSize: "0.75rem",
                          fontFamily: "monospace",
                          display: "flex",
                          gap: "0.5rem",
                          alignItems: "flex-start",
                        }}>
                          <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: "0.1rem" }} />
                          <div>{step.error}</div>
                        </div>
                      )}

                      {/* Print only: show image inline for report export */}
                      {step.screenshotUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={step.screenshotUrl}
                          alt={`Step ${idx + 1}`}
                          className="print-only-image"
                          style={{
                            display: "none",
                            width: "100%",
                            marginTop: "1rem",
                            borderRadius: "6px",
                            border: "1px solid hsl(var(--border))",
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: "2rem", textAlign: "center", color: "hsl(var(--muted-foreground))", fontSize: "0.85rem" }}>
                No steps tracked for this execution.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: High-res Image Inspector */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }} className="no-print">
          <h3 style={{ fontSize: "1.05rem", fontWeight: 600 }}>Screenshot Inspector</h3>
          
          <div className="glass" style={{
            padding: "1.5rem",
            borderRadius: "var(--radius)",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "350px",
          }}>
            {activeStep && activeStep.screenshotUrl ? (
              <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <div style={{ fontSize: "0.8rem", color: "hsl(var(--muted-foreground))", fontWeight: 500 }}>
                  Active screenshot for: <strong style={{ color: "white" }}>"{activeStep.description}"</strong>
                </div>
                <div style={{
                  borderRadius: "8px",
                  overflow: "hidden",
                  border: "1px solid hsl(var(--border))",
                  background: "#090f1d",
                  height: "300px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeStep.screenshotUrl}
                    alt="Trace screenshot"
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  />
                </div>
              </div>
            ) : (
              <div style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.85rem", textAlign: "center" }}>
                Select a step with a screenshot to inspect it in high resolution.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Raw logs panel */}
      <div className="glass" style={{
        padding: "1.5rem",
        borderRadius: "var(--radius)",
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
        background: "#05070c",
        border: "1px solid #111a2e",
        pageBreakBefore: "always",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", borderBottom: "1px solid #111a2e", paddingBottom: "0.5rem" }}>
          <Terminal size={14} style={{ color: "hsl(var(--muted-foreground))" }} />
          <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>RAW STDOUT LOGGER</span>
        </div>

        <pre style={{
          maxHeight: "300px",
          overflowY: "auto",
          fontFamily: "Courier New, monospace",
          fontSize: "0.75rem",
          lineHeight: "1.4",
          color: "#e2e8f0",
          whiteSpace: "pre-wrap",
          padding: "0.5rem 0",
        }}>
          {report.logs || "No console output recorded."}
        </pre>
      </div>
    </div>
  );
}
