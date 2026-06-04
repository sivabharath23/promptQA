import { db } from "@/lib/db";
import DashboardCharts from "@/components/DashboardCharts";
import { Play, Calendar, CheckCircle2, XCircle, ArrowRight, Database, Zap, Clock } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export const revalidate = 0; // Disable caching so it's always live

async function handleSeed() {
  "use server";
  
  // Seed sample tests
  await db.testCase.createMany({
    data: [
      {
        name: "RenewalFlow - Login Page Load",
        description: "Checks if the auth page loads correctly with email and password fields.",
        mode: "PROMPT",
        content: `# Verify login interface
open https://renewal-flow-saas.vercel.app/login
assert-visible #email
assert-visible #password
assert-text "Sign In"
`,
      },
      {
        name: "RenewalFlow - Protected Route Redirect",
        description: "Verifies that direct dashboard access redirects unauthenticated users to login.",
        mode: "PROMPT",
        content: `# Check route shield
open https://renewal-flow-saas.vercel.app/dashboard
wait 1000
assert-url /login
`,
      },
      {
        name: "RenewalFlow - Invalid Credentials Fail",
        description: "Ensures wrong inputs fail authentication and do not redirect to dashboard.",
        mode: "PROMPT",
        content: `# Negative auth case
open https://renewal-flow-saas.vercel.app/login
type #email wrong@domain.com
type #password badpass123
click button[type="submit"]
wait 1500
assert-url /login
`,
      },
      {
        name: "Script Mode - Google Search Custom Demo",
        description: "Standard Playwright javascript automation script targeting Google Search.",
        mode: "SCRIPT",
        content: `// Navigates to Google and queries about Next.js
await page.goto("https://www.google.com");
// Wait for search input
await page.waitForSelector("textarea[name='q']");
// Type search query
await page.fill("textarea[name='q']", "Playwright testing tutorial");
// Press Enter key
await page.press("textarea[name='q']", "Enter");
// Wait for results
await page.waitForTimeout(2000);
`,
      }
    ]
  });

  redirect("/");
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const userId = user?.id;

  const totalTests = await db.testCase.count({
    where: { OR: [{ userId: null }, { userId }] }
  });
  const totalRuns = await db.testRun.count({
    where: { OR: [{ userId: null }, { userId }] }
  });
  const passedRuns = await db.testRun.count({
    where: { status: "PASSED", OR: [{ userId: null }, { userId }] }
  });
  const failedRuns = await db.testRun.count({
    where: { status: "FAILED", OR: [{ userId: null }, { userId }] }
  });
  
  const recentRuns = await db.testRun.findMany({
    where: { OR: [{ userId: null }, { userId }] },
    take: 5,
    orderBy: { startedAt: "desc" },
    include: { testCase: true },
  });

  // Calculate success rates
  const successRate = totalRuns > 0 ? Math.round((passedRuns / totalRuns) * 100) : 0;

  // Calculate avg duration
  const avgDurationResult = await db.testRun.aggregate({
    _avg: { duration: true },
    where: { status: { in: ["PASSED", "FAILED"] }, OR: [{ userId: null }, { userId }] },
  });
  const avgDuration = avgDurationResult._avg.duration 
    ? Math.round(avgDurationResult._avg.duration / 1000 * 10) / 10
    : 0;

  // Prepare chart data (past 7 executions)
  const recentRunsForChart = await db.testRun.findMany({
    where: { OR: [{ userId: null }, { userId }] },
    take: 7,
    orderBy: { startedAt: "asc" },
  });

  const historyData = recentRunsForChart.map((run, idx) => ({
    name: `Run #${idx + 1}`,
    passed: run.status === "PASSED" ? 1 : 0,
    failed: run.status === "FAILED" ? 1 : 0,
  }));

  const pieData = [
    { name: "Passed", value: passedRuns, color: "#10b981" },
    { name: "Failed", value: failedRuns, color: "#ef4444" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }} className="animate-fade-in">
      {/* Header */}
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ fontSize: "1.6rem", fontWeight: 700, letterSpacing: "-0.5px" }}>Testing Dashboard</h2>
          <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.85rem", marginTop: "0.15rem" }}>
            Real-time visual monitoring of browser test suites.
          </p>
        </div>

        {totalTests === 0 && (
          <form action={handleSeed}>
            <button
              type="submit"
              className="glow-btn gradient-bg"
              style={{
                padding: "0.6rem 1.1rem",
                borderRadius: "var(--radius)",
                color: "white",
                border: "none",
                fontWeight: 600,
                fontSize: "0.8rem",
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                cursor: "pointer",
              }}
            >
              <Database size={14} />
              Seed Demo Test Cases
            </button>
          </form>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div className="kpi-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.85rem" }}>
        {/* Card 1 */}
        <div className="glass" style={{ padding: "1rem", borderRadius: "var(--radius)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>Total Test Cases</span>
            <div style={{ padding: "0.3rem", borderRadius: "6px", background: "hsl(var(--secondary))" }}>
              <Database size={14} style={{ color: "hsl(var(--primary))" }} />
            </div>
          </div>
          <h3 style={{ fontSize: "1.75rem", fontWeight: 700 }}>{totalTests}</h3>
          <p style={{ fontSize: "0.7rem", color: "hsl(var(--muted-foreground))", marginTop: "0.15rem" }}>Configured in PostgreSQL</p>
        </div>

        {/* Card 2 */}
        <div className="glass" style={{ padding: "1rem", borderRadius: "var(--radius)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>Success Rate</span>
            <div style={{ padding: "0.3rem", borderRadius: "6px", background: "hsl(var(--secondary))" }}>
              <Zap size={14} style={{ color: "#10b981" }} />
            </div>
          </div>
          <h3 style={{ fontSize: "1.75rem", fontWeight: 700, color: totalRuns > 0 ? (successRate >= 80 ? "#10b981" : "#f59e0b") : "inherit" }}>
            {successRate}%
          </h3>
          <p style={{ fontSize: "0.7rem", color: "hsl(var(--muted-foreground))", marginTop: "0.15rem" }}>
            {passedRuns} of {totalRuns} runs passed
          </p>
        </div>

        {/* Card 3 */}
        <div className="glass" style={{ padding: "1rem", borderRadius: "var(--radius)", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>Average Duration</span>
            <div style={{ padding: "0.3rem", borderRadius: "6px", background: "hsl(var(--secondary))" }}>
              <Clock size={14} style={{ color: "#6366f1" }} />
            </div>
          </div>
          <h3 style={{ fontSize: "1.75rem", fontWeight: 700 }}>{avgDuration}s</h3>
          <p style={{ fontSize: "0.7rem", color: "hsl(var(--muted-foreground))", marginTop: "0.15rem" }}>Mean run completion time</p>
        </div>

        {/* Card 4 */}
        <div className="glass" style={{ padding: "1rem", borderRadius: "var(--radius)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>Total Run History</span>
            <div style={{ padding: "0.3rem", borderRadius: "6px", background: "hsl(var(--secondary))" }}>
              <Play size={14} style={{ color: "hsl(var(--primary))" }} />
            </div>
          </div>
          <h3 style={{ fontSize: "1.75rem", fontWeight: 700 }}>{totalRuns}</h3>
          <p style={{ fontSize: "0.7rem", color: "hsl(var(--muted-foreground))", marginTop: "0.15rem" }}>Executions stored</p>
        </div>
      </div>

      {/* Recharts Analytics Components */}
      <div className="chart-grid">
        <DashboardCharts historyData={historyData} pieData={pieData} />
      </div>

      {/* Recent Executions Table */}
      <div className="glass" style={{ padding: "1rem", borderRadius: "var(--radius)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
          <div>
            <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>Recent Executions</h3>
            <p style={{ fontSize: "0.75rem", color: "hsl(var(--muted-foreground))" }}>Latest runs from the test automation suite</p>
          </div>
          <Link href="/reports" style={{
            fontSize: "0.75rem",
            fontWeight: 600,
            color: "hsl(var(--primary))",
            display: "flex",
            alignItems: "center",
            gap: "0.2rem",
          }}>
            All Reports
            <ArrowRight size={12} />
          </Link>
        </div>

        {recentRuns.length > 0 ? (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.82rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}>
                  <th style={{ padding: "0.5rem 0.75rem", fontWeight: 500 }}>Test Case</th>
                  <th style={{ padding: "0.5rem 0.75rem", fontWeight: 500 }}>Mode</th>
                  <th style={{ padding: "0.5rem 0.75rem", fontWeight: 500 }}>Status</th>
                  <th style={{ padding: "0.5rem 0.75rem", fontWeight: 500 }}>Executed At</th>
                  <th style={{ padding: "0.5rem 0.75rem", fontWeight: 500 }}>Duration</th>
                  <th style={{ padding: "0.5rem 0.75rem", fontWeight: 500, textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentRuns.map((run) => (
                  <tr key={run.id} style={{ borderBottom: "1px solid hsl(var(--border) / 0.5)" }} className="table-row-hover">
                    <td style={{ padding: "0.5rem 0.75rem" }}>
                      <div style={{ fontWeight: 600 }}>{run.testCase.name}</div>
                      <div style={{ fontSize: "0.7rem", color: "hsl(var(--muted-foreground))", maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {run.testCase.description || "No description"}
                      </div>
                    </td>
                    <td style={{ padding: "0.5rem 0.75rem" }}>
                      <span style={{
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        padding: "0.15rem 0.4rem",
                        borderRadius: "4px",
                        background: run.testCase.mode === "PROMPT" ? "rgba(167, 139, 250, 0.12)" : "rgba(99, 102, 241, 0.12)",
                        color: run.testCase.mode === "PROMPT" ? "#a78bfa" : "#818cf8",
                      }}>
                        {run.testCase.mode}
                      </span>
                    </td>
                    <td style={{ padding: "0.5rem 0.75rem" }}>
                      <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.25rem",
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        padding: "0.15rem 0.5rem",
                        borderRadius: "50px",
                        background: run.status === "PASSED" ? "rgba(16, 185, 129, 0.08)" : run.status === "FAILED" ? "rgba(239, 68, 68, 0.08)" : "rgba(245, 158, 11, 0.08)",
                        color: run.status === "PASSED" ? "#10b981" : run.status === "FAILED" ? "#ef4444" : "#f59e0b",
                      }}>
                        {run.status === "PASSED" ? (
                          <CheckCircle2 size={10} />
                        ) : run.status === "FAILED" ? (
                          <XCircle size={10} />
                        ) : (
                          <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#f59e0b" }} className="live-pulse" />
                        )}
                        {run.status}
                      </span>
                    </td>
                    <td style={{ padding: "0.5rem 0.75rem", color: "hsl(var(--muted-foreground))" }}>
                      {new Date(run.startedAt).toLocaleString()}
                    </td>
                    <td style={{ padding: "0.5rem 0.75rem" }}>
                      {run.duration ? `${(run.duration / 1000).toFixed(2)}s` : "-"}
                    </td>
                    <td style={{ padding: "0.5rem 0.75rem", textAlign: "right" }}>
                      <Link href={`/reports/${run.id}`} style={{
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        color: "hsl(var(--primary))",
                        background: "hsl(var(--secondary))",
                        padding: "0.3rem 0.6rem",
                        borderRadius: "6px",
                        border: "1px solid hsl(var(--border))",
                      }}>
                        View Report
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{
            padding: "2rem",
            textAlign: "center",
            color: "hsl(var(--muted-foreground))",
            fontSize: "0.85rem",
          }}>
            No test runs recorded yet. Click "Seed Demo Test Cases" or navigate to "Test Cases" to create one!
          </div>
        )}
      </div>
    </div>
  );
}
