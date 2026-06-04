"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ClipboardList,
  ShieldCheck,
  Terminal,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  User as UserIcon,
  Mail,
  AlertTriangle,
} from "lucide-react";
import { useTheme } from "next-themes";

interface UserInfo {
  id: string;
  name: string | null;
  email: string;
}

export default function Sidebar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [mounted, setMounted] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.id) setUser(data as UserInfo);
      })
      .catch(() => setUser(null));
  }, []);

  // Auto-close sidebar on navigation (mobile)
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const confirmLogout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/login";
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const avatar = user
    ? (user.name ? user.name[0] : user.email[0]).toUpperCase()
    : "?";

  const links = [
    { href: "/", label: "Dashboard", icon: BarChart3 },
    { href: "/test-cases", label: "Test Cases", icon: ClipboardList },
    { href: "/reports", label: "Reports", icon: ShieldCheck },
  ];

  return (
    <>
      {/* ── Mobile hamburger ── */}
      <button
        className="mobile-menu-btn"
        onClick={() => setMobileOpen((v) => !v)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* ── Mobile overlay ── */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            backdropFilter: "blur(2px)",
            zIndex: 90,
          }}
          aria-hidden
        />
      )}

      {/* ══ LOGOUT CONFIRMATION MODAL ══ */}
      {showLogoutModal && (
        <>
          {/* Modal backdrop */}
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.65)",
              backdropFilter: "blur(4px)",
              zIndex: 1000,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "1rem",
              animation: "fadeIn 0.2s ease",
            }}
            onClick={() => !isLoggingOut && setShowLogoutModal(false)}
          >
            <div
              className="glass"
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: "380px",
                padding: "2rem",
                borderRadius: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "1.5rem",
                boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
                animation: "fadeIn 0.25s ease",
              }}
            >
              {/* Icon */}
              <div style={{ display: "flex", justifyContent: "center" }}>
                <div
                  style={{
                    width: "56px",
                    height: "56px",
                    borderRadius: "50%",
                    background: "rgba(239, 68, 68, 0.12)",
                    border: "1px solid rgba(239, 68, 68, 0.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#f87171",
                  }}
                >
                  <AlertTriangle size={24} />
                </div>
              </div>

              {/* Text */}
              <div style={{ textAlign: "center" }}>
                <h3
                  style={{
                    fontSize: "1.15rem",
                    fontWeight: 700,
                    marginBottom: "0.5rem",
                    color: "hsl(var(--foreground))",
                  }}
                >
                  Sign Out?
                </h3>
                <p
                  style={{
                    fontSize: "0.85rem",
                    color: "hsl(var(--muted-foreground))",
                    lineHeight: 1.55,
                  }}
                >
                  You will be logged out of <strong>PromptQA</strong>.
                  {user?.name && (
                    <>
                      {" "}
                      Your session as <strong>{user.name}</strong> will end.
                    </>
                  )}
                </p>
              </div>

              {/* User summary */}
              {user && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "0.75rem 1rem",
                    borderRadius: "10px",
                    background: "hsl(var(--secondary))",
                    border: "1px solid hsl(var(--border))",
                  }}
                >
                  <div
                    className="gradient-bg"
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      color: "white",
                      fontSize: "0.9rem",
                      flexShrink: 0,
                    }}
                  >
                    {avatar}
                  </div>
                  <div style={{ overflow: "hidden" }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "0.83rem",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {user.name || "Active User"}
                    </div>
                    <div
                      style={{
                        fontSize: "0.72rem",
                        color: "hsl(var(--muted-foreground))",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {user.email}
                    </div>
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button
                  onClick={() => setShowLogoutModal(false)}
                  disabled={isLoggingOut}
                  style={{
                    flex: 1,
                    padding: "0.75rem",
                    borderRadius: "8px",
                    background: "hsl(var(--secondary))",
                    border: "1px solid hsl(var(--border))",
                    color: "hsl(var(--foreground))",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmLogout}
                  disabled={isLoggingOut}
                  style={{
                    flex: 1,
                    padding: "0.75rem",
                    borderRadius: "8px",
                    background: isLoggingOut
                      ? "rgba(239,68,68,0.5)"
                      : "rgba(239,68,68,0.15)",
                    border: "1px solid rgba(239,68,68,0.35)",
                    color: "#f87171",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    cursor: isLoggingOut ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.4rem",
                    transition: "all 0.2s",
                  }}
                >
                  {isLoggingOut ? (
                    <>
                      <div
                        style={{
                          width: "14px",
                          height: "14px",
                          border: "2px solid #f87171",
                          borderTopColor: "transparent",
                          borderRadius: "50%",
                          animation: "spin 0.8s linear infinite",
                        }}
                      />
                      Signing Out…
                    </>
                  ) : (
                    <>
                      <LogOut size={14} />
                      Yes, Sign Out
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── Sidebar ── */}
      <aside
        className="glass sidebar"
        data-open={mobileOpen ? "true" : undefined}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1.75rem",
        }}
      >
        {/* ══ Brand ══ */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div
            className="gradient-bg"
            style={{
              padding: "0.55rem",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              boxShadow: "0 4px 12px hsl(var(--primary) / 0.35)",
            }}
          >
            <Terminal size={22} />
          </div>
          <div>
            <div style={{ fontSize: "1.2rem", fontWeight: 700, letterSpacing: "-0.5px" }}>
              <span className="gradient-text">PromptQA</span>
            </div>
            <div
              style={{
                fontSize: "0.67rem",
                color: "hsl(var(--muted-foreground))",
                fontWeight: 500,
              }}
            >
              v1.0 · Testing Suite
            </div>
          </div>
        </div>

        {/* ══ Navigation ══ */}
        <nav style={{ display: "flex", flexDirection: "column", gap: "0.35rem", flex: 1 }}>
          {links.map(({ href, label, icon: Icon }) => {
            const isActive =
              pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={isActive ? "" : "sidebar-link-hover"}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.85rem",
                  padding: "0.8rem 1rem",
                  borderRadius: "10px",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  color: isActive
                    ? "hsl(var(--foreground))"
                    : "hsl(var(--muted-foreground))",
                  background: isActive ? "hsl(var(--primary) / 0.13)" : "transparent",
                  border: isActive
                    ? "1px solid hsl(var(--primary) / 0.28)"
                    : "1px solid transparent",
                  transition: "all 0.2s ease",
                }}
              >
                <Icon
                  size={17}
                  style={{ color: isActive ? "hsl(var(--primary))" : "inherit" }}
                />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* ══ Bottom section ══ */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.55rem",
            borderTop: "1px solid hsl(var(--border) / 0.6)",
            paddingTop: "1.1rem",
          }}
        >
          {/* Profile card */}
          {user ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                padding: "0.75rem",
                borderRadius: "10px",
                background: "hsl(var(--secondary))",
                border: "1px solid hsl(var(--border))",
              }}
            >
              <div
                className="gradient-bg"
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: "1rem",
                  color: "white",
                  flexShrink: 0,
                  boxShadow: "0 2px 8px hsl(var(--primary) / 0.35)",
                }}
              >
                {avatar}
              </div>
              <div style={{ overflow: "hidden", flex: 1 }}>
                <div
                  style={{
                    fontSize: "0.83rem",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    color: "hsl(var(--foreground))",
                  }}
                >
                  {user.name || "Active User"}
                </div>
                <div
                  style={{
                    fontSize: "0.69rem",
                    color: "hsl(var(--muted-foreground))",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.25rem",
                    marginTop: "1px",
                  }}
                >
                  <Mail size={10} />
                  {user.email}
                </div>
              </div>
              <div
                style={{
                  padding: "0.3rem",
                  borderRadius: "6px",
                  background: "hsl(var(--primary) / 0.1)",
                  color: "hsl(var(--primary))",
                  flexShrink: 0,
                }}
              >
                <UserIcon size={13} />
              </div>
            </div>
          ) : (
            <div
              style={{
                height: "60px",
                borderRadius: "10px",
                background: "hsl(var(--secondary))",
                border: "1px solid hsl(var(--border))",
                opacity: 0.4,
              }}
            />
          )}

          {/* Theme toggle */}
          {mounted && (
            <button
              onClick={toggleTheme}
              className="theme-toggle-btn"
              style={{
                width: "100%",
                padding: "0.6rem 1rem",
                borderRadius: "8px",
                background: "hsl(var(--secondary))",
                border: "1px solid hsl(var(--border))",
                color: "hsl(var(--foreground))",
                fontSize: "0.8rem",
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                transition: "all 0.2s",
              }}
            >
              {theme === "dark" ? (
                <>
                  <Sun size={14} />
                  Switch to Light Mode
                </>
              ) : (
                <>
                  <Moon size={14} />
                  Switch to Dark Mode
                </>
              )}
            </button>
          )}

          {/* Sign Out — opens confirmation modal */}
          <button
            onClick={() => setShowLogoutModal(true)}
            className="logout-btn-hover"
            style={{
              width: "100%",
              padding: "0.6rem 1rem",
              borderRadius: "8px",
              background: "hsl(var(--secondary))",
              border: "1px solid hsl(var(--border))",
              color: "hsl(var(--destructive))",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              transition: "all 0.2s",
            }}
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
