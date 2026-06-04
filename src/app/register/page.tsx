"use client";

import { useState } from "react";
import { useActionState } from "react";
import { registerUser } from "@/app/auth/actions";
import Link from "next/link";
import {
  Terminal,
  Lock,
  Mail,
  User,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerUser, null);

  // Password visibility toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Client-side confirm password validation
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const passwordMismatch = confirmPassword.length > 0 && password !== confirmPassword;
  const passwordStrong = password.length >= 8;

  const inputStyle = {
    width: "100%",
    padding: "0.75rem 2.75rem 0.75rem 2.5rem",
    borderRadius: "8px",
    background: "hsl(var(--secondary))",
    border: "1px solid hsl(var(--border))",
    color: "hsl(var(--foreground))",
    fontSize: "0.9rem",
    outline: "none",
    transition: "all 0.2s",
  } as React.CSSProperties;

  const iconLeft = {
    position: "absolute" as const,
    left: "1rem",
    top: "50%",
    transform: "translateY(-50%)",
    color: "hsl(var(--muted-foreground))",
    pointerEvents: "none" as const,
  };

  const iconRight = {
    position: "absolute" as const,
    right: "0.85rem",
    top: "50%",
    transform: "translateY(-50%)",
    color: "hsl(var(--muted-foreground))",
    cursor: "pointer",
    background: "none",
    border: "none",
    padding: 0,
    display: "flex",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "hsl(var(--background))",
        fontFamily: "var(--font-sans)",
        padding: "1rem",
      }}
      className="animate-fade-in"
    >
      <div
        className="glass"
        style={{
          width: "100%",
          maxWidth: "440px",
          padding: "2.5rem",
          borderRadius: "var(--radius)",
          border: "1px solid hsl(var(--card-border))",
          boxShadow: "0 20px 40px rgba(0, 0, 0, 0.4)",
          display: "flex",
          flexDirection: "column",
          gap: "1.75rem",
        }}
      >
        {/* Brand */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
          <div
            className="gradient-bg"
            style={{
              padding: "0.75rem",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              boxShadow: "0 4px 12px hsl(var(--primary) / 0.3)",
            }}
          >
            <Terminal size={28} />
          </div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.5px", marginTop: "0.5rem" }}>
            Create Account
          </h2>
          <p style={{ fontSize: "0.8rem", color: "hsl(var(--muted-foreground))" }}>
            Get started with your custom testing sandbox
          </p>
        </div>

        {/* Server error */}
        {state?.error && (
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "0.5rem",
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.25)",
              color: "#f87171",
              padding: "0.75rem 1rem",
              borderRadius: "8px",
              fontSize: "0.8rem",
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: "0.1rem" }} />
            <span>{state.error}</span>
          </div>
        )}

        {/* Form */}
        <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>

          {/* Full Name */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>
              Full Name
            </label>
            <div style={{ position: "relative" }}>
              <User size={15} style={iconLeft} />
              <input
                type="text"
                name="name"
                required
                placeholder="John Doe"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Email */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>
              Email Address
            </label>
            <div style={{ position: "relative" }}>
              <Mail size={15} style={iconLeft} />
              <input
                type="email"
                name="email"
                required
                placeholder="you@domain.com"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <Lock size={15} style={iconLeft} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                minLength={8}
                placeholder="Min. 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  ...inputStyle,
                  borderColor: password.length > 0
                    ? passwordStrong
                      ? "rgba(16,185,129,0.5)"
                      : "rgba(239,68,68,0.4)"
                    : "hsl(var(--border))",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                style={iconRight}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {/* Strength hint */}
            {password.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.72rem" }}>
                <div style={{ display: "flex", gap: "3px" }}>
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      style={{
                        width: "28px",
                        height: "3px",
                        borderRadius: "2px",
                        background:
                          password.length >= i * 4
                            ? i === 1
                              ? "#ef4444"
                              : i === 2
                              ? "#f59e0b"
                              : "#10b981"
                            : "hsl(var(--border))",
                        transition: "background 0.3s",
                      }}
                    />
                  ))}
                </div>
                <span
                  style={{
                    color:
                      password.length < 4
                        ? "#ef4444"
                        : password.length < 8
                        ? "#f59e0b"
                        : "#10b981",
                  }}
                >
                  {password.length < 4 ? "Weak" : password.length < 8 ? "Fair" : "Strong"}
                </span>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>
              Confirm Password
            </label>
            <div style={{ position: "relative" }}>
              <Lock size={15} style={iconLeft} />
              <input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                required
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{
                  ...inputStyle,
                  borderColor: confirmPassword.length > 0
                    ? passwordMismatch
                      ? "rgba(239,68,68,0.5)"
                      : "rgba(16,185,129,0.5)"
                    : "hsl(var(--border))",
                }}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                style={iconRight}
                tabIndex={-1}
              >
                {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {/* Match feedback */}
            {confirmPassword.length > 0 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.35rem",
                  fontSize: "0.72rem",
                  color: passwordMismatch ? "#f87171" : "#10b981",
                }}
              >
                {passwordMismatch ? (
                  <AlertCircle size={12} />
                ) : (
                  <CheckCircle2 size={12} />
                )}
                {passwordMismatch ? "Passwords do not match" : "Passwords match"}
              </div>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending || passwordMismatch || !passwordStrong}
            className="glow-btn gradient-bg"
            style={{
              padding: "0.85rem",
              borderRadius: "8px",
              color: "white",
              fontWeight: 600,
              fontSize: "0.9rem",
              border: "none",
              cursor: isPending || passwordMismatch || !passwordStrong ? "not-allowed" : "pointer",
              opacity: isPending || passwordMismatch || !passwordStrong ? 0.65 : 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              marginTop: "0.4rem",
              transition: "all 0.2s",
            }}
          >
            {isPending ? (
              <>
                <Loader2
                  size={16}
                  style={{ animation: "spin 1.2s linear infinite" }}
                />
                Creating Account…
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {/* Footer */}
        <p
          style={{
            textAlign: "center",
            fontSize: "0.8rem",
            color: "hsl(var(--muted-foreground))",
            borderTop: "1px solid hsl(var(--border) / 0.5)",
            paddingTop: "1.25rem",
          }}
        >
          Already have an account?{" "}
          <Link href="/login" style={{ color: "hsl(var(--primary))", fontWeight: 600 }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
