"use client";

import React, { useState, useMemo, useCallback } from "react";
import {
  Search,
  Calendar,
  X,
  CheckCircle2,
  XCircle,
  ArrowRight,
  FileText,
  Filter,
} from "lucide-react";
import Link from "next/link";
import { ExportButtons } from "./export-buttons";

interface TestCase {
  id: string;
  name: string;
  mode: string;
  description: string | null;
}

interface Report {
  id: string;
  status: string;
  startedAt: string; // serialized ISO string
  duration: number | null;
  testCase: TestCase;
}

interface ReportsListProps {
  initialReports: Report[];
}

export default function ReportsList({ initialReports }: ReportsListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Filter change handlers (resets page to 1)
  const handleClearFilters = useCallback(() => {
    setSearchQuery("");
    setStatusFilter("ALL");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  }, []);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  const handleStatusChange = (val: string) => {
    setStatusFilter(val);
    setCurrentPage(1);
  };

  const handleStartDateChange = (val: string) => {
    setStartDate(val);
    setCurrentPage(1);
  };

  const handleEndDateChange = (val: string) => {
    setEndDate(val);
    setCurrentPage(1);
  };

  // Filter computations
  const filteredReports = useMemo(() => {
    return initialReports.filter((report) => {
      // 1. Text Search query (Test name or Run ID)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = report.testCase.name.toLowerCase().includes(query);
        const matchesId = report.id.toLowerCase().includes(query);
        if (!matchesName && !matchesId) return false;
      }

      // 2. Status check
      if (statusFilter !== "ALL") {
        if (report.status !== statusFilter) return false;
      }

      // 3. Date checks
      const reportDate = new Date(report.startedAt);
      if (startDate) {
        const sLimit = new Date(startDate);
        sLimit.setHours(0, 0, 0, 0);
        if (reportDate < sLimit) return false;
      }
      if (endDate) {
        const eLimit = new Date(endDate);
        eLimit.setHours(23, 59, 59, 999);
        if (reportDate > eLimit) return false;
      }

      return true;
    });
  }, [initialReports, searchQuery, statusFilter, startDate, endDate]);

  // Pagination computations
  const totalPages = Math.ceil(filteredReports.length / pageSize);
  const paginatedReports = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredReports.slice(start, start + pageSize);
  }, [filteredReports, currentPage, pageSize]);

  const hasActiveFilters = searchQuery !== "" || statusFilter !== "ALL" || startDate !== "" || endDate !== "";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }} className="animate-fade-in">
      {/* Header section with live-updating export buttons */}
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ fontSize: "1.6rem", fontWeight: 700, letterSpacing: "-0.5px" }}>Test Reports</h2>
          <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.85rem", marginTop: "0.15rem" }}>
            Historical record of all test suite executions and diagnostic logs.
          </p>
        </div>
        <ExportButtons reports={filteredReports} />
      </div>

      {/* Modern Compact Filter Panel */}
      <div
        className="glass"
        style={{
          padding: "1rem",
          borderRadius: "var(--radius)",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            borderBottom: "1px solid hsl(var(--border) / 0.5)",
            paddingBottom: "0.5rem",
          }}
        >
          <Filter size={14} style={{ color: "hsl(var(--primary))" }} />
          <h3 style={{ fontSize: "0.82rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Search & Filter Controls
          </h3>
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              style={{
                marginLeft: "auto",
                background: "none",
                border: "none",
                color: "hsl(var(--destructive))",
                fontSize: "0.75rem",
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.2rem",
                transition: "opacity 0.2s",
              }}
              className="export-btn"
            >
              <X size={12} />
              Reset Filters
            </button>
          )}
        </div>

        {/* Inputs Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr 1fr 1fr",
            gap: "0.75rem",
          }}
          className="kpi-grid"
        >
          {/* Text Search */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
            <label style={{ fontSize: "0.72rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>
              Search Test Name / Run ID
            </label>
            <div style={{ position: "relative" }}>
              <Search
                size={13}
                style={{
                  position: "absolute",
                  left: "0.75rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "hsl(var(--muted-foreground))",
                  pointerEvents: "none",
                }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Query execution..."
                style={{
                  width: "100%",
                  padding: "0.45rem 0.75rem 0.45rem 2rem",
                  fontSize: "0.8rem",
                }}
              />
            </div>
          </div>

          {/* Status Dropdown */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
            <label style={{ fontSize: "0.72rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>
              Execution Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => handleStatusChange(e.target.value)}
              style={{
                width: "100%",
                padding: "0.45rem 0.75rem",
                fontSize: "0.8rem",
                cursor: "pointer",
              }}
            >
              <option value="ALL">All Outcomes</option>
              <option value="PASSED">Passed Only</option>
              <option value="FAILED">Failed Only</option>
            </select>
          </div>

          {/* Start Date */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
            <label style={{ fontSize: "0.72rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>
              Start Date
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="date"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.45rem 0.75rem",
                  fontSize: "0.8rem",
                  colorScheme: "dark",
                }}
              />
            </div>
          </div>

          {/* End Date */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
            <label style={{ fontSize: "0.72rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>
              End Date
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="date"
                value={endDate}
                onChange={(e) => handleEndDateChange(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.45rem 0.75rem",
                  fontSize: "0.8rem",
                  colorScheme: "dark",
                }}
              />
            </div>
          </div>
        </div>

        {/* Matches status */}
        <div style={{ fontSize: "0.72rem", color: "hsl(var(--muted-foreground))", fontWeight: 500 }}>
          Found <strong>{filteredReports.length}</strong> reports matching criteria (out of {initialReports.length} total)
        </div>
      </div>

      {/* Reports Table container */}
      <div className="glass" style={{ padding: "1rem", borderRadius: "var(--radius)" }}>
        {paginatedReports.length > 0 ? (
          <div style={{ overflowX: "auto" }}>
            <table id="reports-table" style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.82rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}>
                  <th style={{ padding: "0.5rem 0.75rem", fontWeight: 500 }}>Test Case</th>
                  <th style={{ padding: "0.5rem 0.75rem", fontWeight: 500 }}>Mode</th>
                  <th style={{ padding: "0.5rem 0.75rem", fontWeight: 500 }}>Execution Status</th>
                  <th style={{ padding: "0.5rem 0.75rem", fontWeight: 500 }}>Executed At</th>
                  <th style={{ padding: "0.5rem 0.75rem", fontWeight: 500 }}>Duration</th>
                  <th style={{ padding: "0.5rem 0.75rem", fontWeight: 500, textAlign: "right" }}>Report</th>
                </tr>
              </thead>
              <tbody>
                {paginatedReports.map((report) => (
                  <tr key={report.id} style={{ borderBottom: "1px solid hsl(var(--border) / 0.5)" }} className="table-row-hover">
                    <td style={{ padding: "0.5rem 0.75rem" }}>
                      <div style={{ fontWeight: 600 }}>{report.testCase.name}</div>
                      <div style={{ fontSize: "0.7rem", color: "hsl(var(--muted-foreground))" }}>
                        Run ID: {report.id.substring(0, 8)}...
                      </div>
                    </td>
                    <td style={{ padding: "0.5rem 0.75rem" }}>
                      <span style={{
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        padding: "0.15rem 0.4rem",
                        borderRadius: "4px",
                        background: report.testCase.mode === "PROMPT" ? "rgba(167, 139, 250, 0.12)" : "rgba(99, 102, 241, 0.12)",
                        color: report.testCase.mode === "PROMPT" ? "#a78bfa" : "#818cf8",
                      }}>
                        {report.testCase.mode}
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
                        background: report.status === "PASSED" ? "rgba(16, 185, 129, 0.08)" : report.status === "FAILED" ? "rgba(239, 68, 68, 0.08)" : "rgba(245, 158, 11, 0.08)",
                        color: report.status === "PASSED" ? "#10b981" : report.status === "FAILED" ? "#ef4444" : "#f59e0b",
                      }}>
                        {report.status === "PASSED" ? (
                          <CheckCircle2 size={10} />
                        ) : report.status === "FAILED" ? (
                          <XCircle size={10} />
                        ) : (
                          <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#f59e0b" }} className="live-pulse" />
                        )}
                        {report.status}
                      </span>
                    </td>
                    <td style={{ padding: "0.5rem 0.75rem", color: "hsl(var(--muted-foreground))" }}>
                      {new Date(report.startedAt).toLocaleString()}
                    </td>
                    <td style={{ padding: "0.5rem 0.75rem" }}>
                      {report.duration ? `${(report.duration / 1000).toFixed(2)}s` : "-"}
                    </td>
                    <td style={{ padding: "0.5rem 0.75rem", textAlign: "right" }}>
                      <Link href={`/reports/${report.id}`} style={{
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        color: "hsl(var(--primary))",
                        background: "hsl(var(--secondary))",
                        padding: "0.3rem 0.6rem",
                        borderRadius: "6px",
                        border: "1px solid hsl(var(--border))",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.2rem",
                      }}>
                        View Report
                        <ArrowRight size={10} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: "0.85rem",
                  paddingTop: "0.6rem",
                  borderTop: "1px solid hsl(var(--border) / 0.5)",
                  fontSize: "0.75rem",
                }}
              >
                <div style={{ color: "hsl(var(--muted-foreground))" }}>
                  Showing <strong>{((currentPage - 1) * pageSize) + 1}</strong> to{" "}
                  <strong>{Math.min(currentPage * pageSize, filteredReports.length)}</strong> of{" "}
                  <strong>{filteredReports.length}</strong> reports
                </div>

                <div style={{ display: "flex", gap: "0.3rem", alignItems: "center" }}>
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    style={{
                      padding: "0.3rem 0.6rem",
                      borderRadius: "6px",
                      background: "hsl(var(--secondary))",
                      border: "1px solid hsl(var(--border))",
                      color: "hsl(var(--foreground))",
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      cursor: currentPage === 1 ? "not-allowed" : "pointer",
                      opacity: currentPage === 1 ? 0.5 : 1,
                      transition: "opacity 0.2s",
                    }}
                  >
                    Prev
                  </button>
                  <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.72rem", padding: "0 0.2rem" }}>
                    Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    style={{
                      padding: "0.3rem 0.6rem",
                      borderRadius: "6px",
                      background: "hsl(var(--secondary))",
                      border: "1px solid hsl(var(--border))",
                      color: "hsl(var(--foreground))",
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                      opacity: currentPage === totalPages ? 0.5 : 1,
                      transition: "opacity 0.2s",
                    }}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{
            padding: "3rem",
            textAlign: "center",
            color: "hsl(var(--muted-foreground))",
            fontSize: "0.85rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "1rem",
          }}>
            <div style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              background: "hsl(var(--secondary))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "hsl(var(--muted-foreground))",
            }}>
              <FileText size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.2rem" }}>
                {hasActiveFilters ? "No Matching Reports" : "No Reports Recorded"}
              </h3>
              <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.8rem", maxWidth: "400px", margin: "0 auto" }}>
                {hasActiveFilters 
                  ? "Adjust or reset your active filters to display results from the automation runs." 
                  : "Test run executions will write structural diagnostics here. Run a test case to build your report history!"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
