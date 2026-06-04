"use client";

import { useActionState } from "react";
import { loginUser } from "@/app/auth/actions";
import Link from "next/link";
import { Terminal, Lock, Mail, Loader2, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginUser, null);

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "hsl(var(--background))",
      fontFamily: "var(--font-sans)",
      padding: "1rem",
    }} className="animate-fade-in">
      <div className="glass" style={{
        width: "100%",
        maxWidth: "420px",
        padding: "2.5rem",
        borderRadius: "var(--radius)",
        border: "1px solid hsl(var(--card-border))",
        boxShadow: "0 20px 40px rgba(0, 0, 0, 0.4)",
        display: "flex",
        flexDirection: "column",
        gap: "2rem",
      }}>
        {/* Brand */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
          <div className="gradient-bg" style={{
            padding: "0.75rem",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            boxShadow: "0 4px 12px hsl(var(--primary) / 0.3)",
          }}>
            <Terminal size={28} />
          </div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.5px", marginTop: "0.5rem" }}>
            Sign In to <span className="gradient-text">PromptQA</span>
          </h2>
          <p style={{ fontSize: "0.8rem", color: "hsl(var(--muted-foreground))" }}>
            Enter your credentials to access the testing suite
          </p>
        </div>

        {/* Error message */}
        {state?.error && (
          <div style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "0.5rem",
            background: "rgba(239, 68, 68, 0.1)",
            border: "1px solid rgba(239, 68, 68, 0.2)",
            color: "#f87171",
            padding: "0.75rem 1rem",
            borderRadius: "8px",
            fontSize: "0.8rem",
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: "0.1rem" }} />
            <span>{state.error}</span>
          </div>
        )}

        {/* Form */}
        <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>Email Address</label>
            <div style={{ position: "relative" }}>
              <Mail size={16} style={{
                position: "absolute",
                left: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "hsl(var(--muted-foreground))",
              }} />
              <input
                type="email"
                name="email"
                required
                placeholder="you@domain.com"
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem 0.75rem 2.5rem",
                  borderRadius: "8px",
                  background: "hsl(var(--secondary))",
                  border: "1px solid hsl(var(--border))",
                  color: "white",
                  fontSize: "0.9rem",
                  outline: "none",
                  transition: "all 0.2s",
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>Password</label>
            <div style={{ position: "relative" }}>
              <Lock size={16} style={{
                position: "absolute",
                left: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "hsl(var(--muted-foreground))",
              }} />
              <input
                type="password"
                name="password"
                required
                placeholder="••••••••"
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem 0.75rem 2.5rem",
                  borderRadius: "8px",
                  background: "hsl(var(--secondary))",
                  border: "1px solid hsl(var(--border))",
                  color: "white",
                  fontSize: "0.9rem",
                  outline: "none",
                  transition: "all 0.2s",
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="glow-btn gradient-bg"
            style={{
              padding: "0.85rem",
              borderRadius: "8px",
              color: "white",
              fontWeight: 600,
              fontSize: "0.9rem",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              marginTop: "0.5rem",
            }}
          >
            {isPending ? (
              <>
                <Loader2 size={16} className="live-pulse" style={{ animation: "spin 1.5s linear infinite" }} />
                Authenticating...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Footer */}
        <p style={{
          textAlign: "center",
          fontSize: "0.8rem",
          color: "hsl(var(--muted-foreground))",
          borderTop: "1px solid hsl(var(--border) / 0.5)",
          paddingTop: "1.25rem",
          marginTop: "0.5rem",
        }}>
          Don't have an account?{" "}
          <Link href="/register" style={{ color: "hsl(var(--primary))", fontWeight: 600 }}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
