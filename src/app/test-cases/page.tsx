import { db } from "@/lib/db";
import { Plus, Play, Code, Clipboard, Trash2, Calendar, FileText } from "lucide-react";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";

export const revalidate = 0;

async function deleteTestCase(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  if (id) {
    await db.testCase.delete({
      where: { id },
    });
    revalidatePath("/test-cases");
  }
}

export default async function TestCasesPage() {
  const user = await getCurrentUser();
  const userId = user?.id;

  const testCases = await db.testCase.findMany({
    where: { OR: [{ userId: null }, { userId }] },
    orderBy: { createdAt: "desc" },
    include: {
      runs: {
        orderBy: { startedAt: "desc" },
        take: 1,
      }
    }
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }} className="animate-fade-in">
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ fontSize: "1.6rem", fontWeight: 700, letterSpacing: "-0.5px" }}>Test Cases</h2>
          <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.85rem", marginTop: "0.15rem" }}>
            Manage, edit, and trigger Playwright testing configurations.
          </p>
        </div>

        <Link
          href="/test-cases/new"
          className="glow-btn gradient-bg"
          style={{
            padding: "0.6rem 1.1rem",
            borderRadius: "var(--radius)",
            color: "white",
            fontWeight: 600,
            fontSize: "0.8rem",
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
          }}
        >
          <Plus size={14} />
          Create Test Case
        </Link>
      </div>

      {/* Grid List */}
      {testCases.length > 0 ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "0.85rem" }}>
          {testCases.map((testCase) => {
            const lastRun = testCase.runs[0];
            return (
              <div key={testCase.id} className="glass" style={{
                padding: "1rem",
                borderRadius: "var(--radius)",
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
                justifyContent: "space-between",
                position: "relative",
              }}>
                <div>
                  {/* Badge & Meta */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                    <span style={{
                      fontSize: "0.65rem",
                      fontWeight: 700,
                      padding: "0.2rem 0.4rem",
                      borderRadius: "4px",
                      background: testCase.mode === "PROMPT" ? "rgba(167, 139, 250, 0.12)" : "rgba(99, 102, 241, 0.12)",
                      color: testCase.mode === "PROMPT" ? "#a78bfa" : "#818cf8",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.2rem",
                    }}>
                      {testCase.mode === "PROMPT" ? <Clipboard size={10} /> : <Code size={10} />}
                      {testCase.mode} MODE
                    </span>

                    <span style={{ fontSize: "0.7rem", color: "hsl(var(--muted-foreground))" }}>
                      Created: {new Date(testCase.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "0.25rem" }}>
                    {testCase.name}
                  </h3>
                  
                  <p style={{
                    fontSize: "0.8rem",
                    color: "hsl(var(--muted-foreground))",
                    lineHeight: "1.4",
                    marginBottom: "0.75rem",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                    height: "2.8em",
                  }}>
                    {testCase.description || "No description provided."}
                  </p>

                  {/* Last Run Indicator */}
                  {lastRun ? (
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      fontSize: "0.7rem",
                      background: "hsl(var(--secondary))",
                      padding: "0.35rem 0.6rem",
                      borderRadius: "6px",
                      border: "1px solid hsl(var(--border))",
                    }}>
                      <span style={{ color: "hsl(var(--muted-foreground))" }}>Last Run Status:</span>
                      <span style={{
                        fontWeight: 700,
                        color: lastRun.status === "PASSED" ? "#10b981" : lastRun.status === "FAILED" ? "#ef4444" : "#f59e0b",
                      }}>
                        {lastRun.status}
                      </span>
                      <span style={{ color: "hsl(var(--muted-foreground))", marginLeft: "auto" }}>
                        {new Date(lastRun.startedAt).toLocaleDateString()}
                      </span>
                    </div>
                  ) : (
                    <div style={{
                      fontSize: "0.7rem",
                      color: "hsl(var(--muted-foreground))",
                      fontStyle: "italic",
                    }}>
                      Never executed
                    </div>
                  )}
                </div>

                {/* Actions Row */}
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: "0.25rem",
                  borderTop: "1px solid hsl(var(--border) / 0.5)",
                  paddingTop: "0.75rem",
                }}>
                  <form action={deleteTestCase} style={{ display: "inline" }}>
                    <input type="hidden" name="id" value={testCase.id} />
                    <button
                      type="submit"
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "hsl(var(--destructive))",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.2rem",
                        fontSize: "0.75rem",
                        fontWeight: 500,
                        padding: "0.35rem",
                        borderRadius: "6px",
                        transition: "all 0.2s ease",
                      }}
                      className="delete-btn-hover"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </form>

                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <Link
                      href={`/test-cases/new?id=${testCase.id}`}
                      style={{
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        color: "hsl(var(--foreground))",
                        background: "hsl(var(--secondary))",
                        padding: "0.35rem 0.75rem",
                        borderRadius: "6px",
                        border: "1px solid hsl(var(--border))",
                      }}
                    >
                      Edit Config
                    </Link>

                    <Link
                      href={`/test-cases/${testCase.id}/run`}
                      className="glow-btn"
                      style={{
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        color: "white",
                        background: "#10b981",
                        padding: "0.35rem 0.9rem",
                        borderRadius: "6px",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                        border: "none",
                      }}
                    >
                      <Play size={12} fill="white" />
                      Run Test
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass" style={{
          padding: "5rem",
          borderRadius: "var(--radius)",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.5rem",
        }}>
          <div style={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            background: "hsl(var(--secondary))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "hsl(var(--muted-foreground))",
          }}>
            <FileText size={28} />
          </div>
          <div>
            <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.25rem" }}>No Test Cases Found</h3>
            <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.85rem", maxWidth: "400px", margin: "0 auto" }}>
              Get started by creating a natural language prompt test or direct playwright script, or return to dashboard and seed demo cases.
            </p>
          </div>
          <Link
            href="/test-cases/new"
            className="glow-btn gradient-bg"
            style={{
              padding: "0.75rem 1.5rem",
              borderRadius: "var(--radius)",
              color: "white",
              fontWeight: 600,
              fontSize: "0.85rem",
            }}
          >
            Create Your First Test Case
          </Link>
        </div>
      )}
    </div>
  );
}
