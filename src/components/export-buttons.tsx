// src/components/export-buttons.tsx

"use client";

import React from "react";
import { Download, FileText } from "lucide-react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

interface Report {
  id: string;
  testCase: { name: string; mode: string };
  status: string;
  startedAt: Date | string;
  duration?: number;
}

interface ExportButtonsProps {
  reports: Report[];
}

export const ExportButtons: React.FC<ExportButtonsProps> = ({ reports }) => {
  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(
      reports.map((r) => ({
        "Test Case": r.testCase.name,
        "Mode": r.testCase.mode,
        "Status": r.status,
        "Executed At": new Date(r.startedAt).toLocaleString(),
        "Duration (s)": r.duration ? (r.duration / 1000).toFixed(2) : "-",
      }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Reports");
    XLSX.writeFile(wb, "reports.xlsx");
  };

  const exportToPDF = async () => {
    const element = document.getElementById("reports-table");
    if (!element) return;
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("reports.pdf");
  };

  return (
    <div style={{ display: "flex", gap: "0.5rem" }}>
      <button
        onClick={exportToExcel}
        className="export-btn"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.4rem",
          padding: "0.55rem 1.1rem",
          background: "hsl(var(--primary))",
          color: "hsl(var(--primary-foreground))",
          borderRadius: "var(--radius)",
          border: "1px solid hsl(var(--border))",
          fontWeight: 600,
          fontSize: "0.82rem",
          cursor: "pointer",
          transition: "opacity 0.2s",
        }}
      >
        <Download size={15} /> Export Excel
      </button>
      <button
        onClick={exportToPDF}
        className="export-btn"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.4rem",
          padding: "0.55rem 1.1rem",
          background: "hsl(var(--secondary))",
          color: "hsl(var(--foreground))",
          borderRadius: "var(--radius)",
          border: "1px solid hsl(var(--border))",
          fontWeight: 600,
          fontSize: "0.82rem",
          cursor: "pointer",
          transition: "opacity 0.2s",
        }}
      >
        <FileText size={15} /> Export PDF
      </button>
    </div>
  );
};
