"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Sparkles, Code, Clipboard } from "lucide-react";
import Link from "next/link";

interface TestCaseFormProps {
  initialData?: {
    id: string;
    name: string;
    description: string | null;
    mode: string;
    content: string;
  };
}

const PROMPT_TEMPLATE = `# Write your testing prompt steps here
open https://renewal-flow-saas.vercel.app/login
type #email admin@renewalflow.com
type #password admin123
click button[type="submit"]
wait 2000
assert-url /dashboard
`;

const SCRIPT_TEMPLATE = `// Playwright Script Mode
// You have access to: page, chromium, context, browser
// Actions are automatically screenshotted and logged!

await page.goto("https://renewal-flow-saas.vercel.app/login");
await page.fill("#email", "admin@renewalflow.com");
await page.fill("#password", "admin123");
await page.click("button[type='submit']");
await page.waitForTimeout(2000);
`;

export default function TestCaseForm({ initialData }: TestCaseFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [mode, setMode] = useState(initialData?.mode || "PROMPT");
  const [content, setContent] = useState(
    initialData?.content || (initialData?.mode === "SCRIPT" ? SCRIPT_TEMPLATE : PROMPT_TEMPLATE)
  );
  const [loading, setLoading] = useState(false);

  const handleModeChange = (newMode: string) => {
    setMode(newMode);
    // If the user hasn't edited the content from default templates, switch the templates automatically
    if (content === PROMPT_TEMPLATE && newMode === "SCRIPT") {
      setContent(SCRIPT_TEMPLATE);
    } else if (content === SCRIPT_TEMPLATE && newMode === "PROMPT") {
      setContent(PROMPT_TEMPLATE);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !content.trim()) return;

    setLoading(true);

    try {
      const res = await fetch("/api/test-cases", {
        method: initialData ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: initialData?.id,
          name,
          description,
          mode,
          content,
        }),
      });

      if (res.ok) {
        router.push("/test-cases");
        router.refresh();
      } else {
        alert("Failed to save test case.");
      }
    } catch (err) {
      console.error(err);
      alert("Error saving test case.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link href="/test-cases" style={{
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
            <h2 style={{ fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.5px" }}>
              {initialData ? "Edit Test Case" : "Create Test Case"}
            </h2>
            <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.9rem", marginTop: "0.25rem" }}>
              Define testing details and step-by-step browser interactions.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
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
            opacity: loading ? 0.7 : 1,
          }}
        >
          <Save size={16} />
          {loading ? "Saving..." : "Save Configuration"}
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "2rem" }}>
        {/* Left Side: Inputs and Editor */}
        <div className="glass" style={{ padding: "2rem", borderRadius: "var(--radius)", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Test Case Details */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>Test Case Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Verify Login Validation Flow"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                width: "100%",
                padding: "0.75rem 1rem",
                borderRadius: "8px",
                background: "hsl(var(--secondary))",
                border: "1px solid hsl(var(--border))",
                color: "white",
                fontSize: "0.9rem",
                outline: "none",
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>Description (Optional)</label>
            <textarea
              placeholder="Provide a brief explanation of what this test case asserts..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              style={{
                width: "100%",
                padding: "0.75rem 1rem",
                borderRadius: "8px",
                background: "hsl(var(--secondary))",
                border: "1px solid hsl(var(--border))",
                color: "white",
                fontSize: "0.9rem",
                outline: "none",
                resize: "none",
              }}
            />
          </div>

          {/* Mode Selector */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>Execution Mode</label>
            <div style={{ display: "flex", gap: "1rem" }}>
              <button
                type="button"
                onClick={() => handleModeChange("PROMPT")}
                style={{
                  flex: 1,
                  padding: "1rem",
                  borderRadius: "8px",
                  background: mode === "PROMPT" ? "rgba(167, 139, 250, 0.08)" : "hsl(var(--secondary))",
                  border: mode === "PROMPT" ? "1px solid hsl(var(--primary))" : "1px solid hsl(var(--border))",
                  color: mode === "PROMPT" ? "#a78bfa" : "hsl(var(--muted-foreground))",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  transition: "all 0.2s",
                }}
              >
                <Clipboard size={18} />
                Prompt Mode
              </button>

              <button
                type="button"
                onClick={() => handleModeChange("SCRIPT")}
                style={{
                  flex: 1,
                  padding: "1rem",
                  borderRadius: "8px",
                  background: mode === "SCRIPT" ? "rgba(99, 102, 241, 0.08)" : "hsl(var(--secondary))",
                  border: mode === "SCRIPT" ? "1px solid hsl(var(--primary))" : "1px solid hsl(var(--border))",
                  color: mode === "SCRIPT" ? "#818cf8" : "hsl(var(--muted-foreground))",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  transition: "all 0.2s",
                }}
              >
                <Code size={18} />
                Script Mode
              </button>
            </div>
          </div>

          {/* Code/Prompt Editor */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>
              {mode === "PROMPT" ? "Prompt Test Steps" : "Playwright Script Code"}
            </label>
            <textarea
              required
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              style={{
                width: "100%",
                padding: "1rem",
                borderRadius: "8px",
                background: "#090d16",
                border: "1px solid hsl(var(--border))",
                color: "#e2e8f0",
                fontFamily: "Courier New, monospace",
                fontSize: "0.85rem",
                lineHeight: "1.5",
                outline: "none",
              }}
            />
          </div>
        </div>

        {/* Right Side: Quick Sheet / Instructions Documentation */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {mode === "PROMPT" ? (
            <div className="glass animate-fade-in" style={{ padding: "1.5rem", borderRadius: "var(--radius)", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Sparkles size={18} style={{ color: "#a78bfa" }} />
                <h4 style={{ fontWeight: 600, fontSize: "0.95rem" }}>Prompt Commands Guide</h4>
              </div>
              <p style={{ fontSize: "0.8rem", color: "hsl(var(--muted-foreground))", lineHeight: "1.4" }}>
                Use simple natural language lines to define your tests. The system interprets them step-by-step and displays live logs and screenshots.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "1rem", fontSize: "0.8rem" }}>
                <div style={{ borderBottom: "1px solid hsl(var(--border) / 0.5)", paddingBottom: "0.75rem" }}>
                  <code style={{ color: "#a78bfa", fontWeight: 600 }}>open [url]</code>
                  <p style={{ color: "hsl(var(--muted-foreground))", marginTop: "0.25rem" }}>Navigates to the specified URL.</p>
                  <code style={{ fontSize: "0.75rem", color: "#64748b" }}>e.g. open https://google.com</code>
                </div>

                <div style={{ borderBottom: "1px solid hsl(var(--border) / 0.5)", paddingBottom: "0.75rem" }}>
                  <code style={{ color: "#a78bfa", fontWeight: 600 }}>type [selector] [value]</code>
                  <p style={{ color: "hsl(var(--muted-foreground))", marginTop: "0.25rem" }}>Fills an input selector with text values.</p>
                  <code style={{ fontSize: "0.75rem", color: "#64748b" }}>e.g. type #username admin</code>
                </div>

                <div style={{ borderBottom: "1px solid hsl(var(--border) / 0.5)", paddingBottom: "0.75rem" }}>
                  <code style={{ color: "#a78bfa", fontWeight: 600 }}>click [selector]</code>
                  <p style={{ color: "hsl(var(--muted-foreground))", marginTop: "0.25rem" }}>Triggers click events on matching targets.</p>
                  <code style={{ fontSize: "0.75rem", color: "#64748b" }}>e.g. click button[type="submit"]</code>
                </div>

                <div style={{ borderBottom: "1px solid hsl(var(--border) / 0.5)", paddingBottom: "0.75rem" }}>
                  <code style={{ color: "#a78bfa", fontWeight: 600 }}>wait [ms]</code>
                  <p style={{ color: "hsl(var(--muted-foreground))", marginTop: "0.25rem" }}>Pauses the browser execution thread.</p>
                  <code style={{ fontSize: "0.75rem", color: "#64748b" }}>e.g. wait 2000</code>
                </div>

                <div style={{ borderBottom: "1px solid hsl(var(--border) / 0.5)", paddingBottom: "0.75rem" }}>
                  <code style={{ color: "#a78bfa", fontWeight: 600 }}>assert-url [path-substring]</code>
                  <p style={{ color: "hsl(var(--muted-foreground))", marginTop: "0.25rem" }}>Asserts page URL path contents match.</p>
                  <code style={{ fontSize: "0.75rem", color: "#64748b" }}>e.g. assert-url /dashboard</code>
                </div>

                <div>
                  <code style={{ color: "#a78bfa", fontWeight: 600 }}>assert-text [value]</code>
                  <p style={{ color: "hsl(var(--muted-foreground))", marginTop: "0.25rem" }}>Asserts the page content includes text.</p>
                  <code style={{ fontSize: "0.75rem", color: "#64748b" }}>e.g. assert-text Welcome Back</code>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass animate-fade-in" style={{ padding: "1.5rem", borderRadius: "var(--radius)", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Code size={18} style={{ color: "#818cf8" }} />
                <h4 style={{ fontWeight: 600, fontSize: "0.95rem" }}>Script Execution Details</h4>
              </div>
              <p style={{ fontSize: "0.8rem", color: "hsl(var(--muted-foreground))", lineHeight: "1.4" }}>
                Write raw JavaScript/TypeScript using the native Playwright library API.
              </p>
              <div style={{ fontSize: "0.8rem", color: "hsl(var(--muted-foreground))", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <p>
                  You are supplied with a preconfigured <code style={{ color: "#818cf8", fontWeight: 600 }}>page</code> object, representing the browser tab.
                </p>
                <p>
                  Actions performed on <code style={{ color: "#818cf8", fontWeight: 600 }}>page</code> or page locators are automatically recorded as test steps with live screenshots!
                </p>
                <div style={{ background: "#090d16", padding: "0.75rem", borderRadius: "6px", border: "1px solid hsl(var(--border))", fontFamily: "monospace", fontSize: "0.75rem" }}>
                  <span style={{ color: "#64748b" }}>// Example locator usage</span>
                  <br />
                  <span style={{ color: "#f87171" }}>await</span> page.locator(<span style={{ color: "#34d399" }}>"#email"</span>).fill(<span style={{ color: "#34d399" }}>"user@domain"</span>);
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
