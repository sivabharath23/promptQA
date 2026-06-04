"use client";

import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";

interface DashboardChartsProps {
  historyData: { name: string; passed: number; failed: number }[];
  pieData: { name: string; value: number; color: string }[];
}

export default function DashboardCharts({ historyData, pieData }: DashboardChartsProps) {
  const hasHistory = historyData.length > 0;
  const hasPie = pieData.some(d => d.value > 0);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "2rem", width: "100%" }}>
      {/* Activity Chart */}
      <div className="glass" style={{
        padding: "1.5rem",
        borderRadius: "var(--radius)",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
      }}>
        <div>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 600 }}>Test Outcomes Trend</h3>
          <p style={{ fontSize: "0.8rem", color: "hsl(var(--muted-foreground))" }}>Execution pass/fail history for recent runs</p>
        </div>

        <div style={{ width: "100%", height: "240px" }}>
          {hasHistory ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="passedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="failedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    color: "hsl(var(--foreground))",
                    fontSize: "0.8rem",
                  }}
                />
                <Area type="monotone" dataKey="passed" name="Passed" stroke="#10b981" fillOpacity={1} fill="url(#passedGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="failed" name="Failed" stroke="#ef4444" fillOpacity={1} fill="url(#failedGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.85rem",
              color: "hsl(var(--muted-foreground))",
            }}>
              No execution data available yet
            </div>
          )}
        </div>
      </div>

      {/* Distribution Chart */}
      <div className="glass" style={{
        padding: "1.5rem",
        borderRadius: "var(--radius)",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
      }}>
        <div>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 600 }}>Success Ratio</h3>
          <p style={{ fontSize: "0.8rem", color: "hsl(var(--muted-foreground))" }}>Split of total run results</p>
        </div>

        <div style={{ width: "100%", height: "240px", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {hasPie ? (
            <>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {/* Legend overlay */}
              <div style={{
                position: "absolute",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}>
                <span style={{ fontSize: "1.5rem", fontWeight: 700 }}>
                  {Math.round((pieData[0].value / (pieData[0].value + pieData[1].value)) * 100) || 0}%
                </span>
                <span style={{ fontSize: "0.7rem", color: "hsl(var(--muted-foreground))", fontWeight: 500 }}>Pass Rate</span>
              </div>
            </>
          ) : (
            <div style={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.85rem",
              color: "hsl(var(--muted-foreground))",
            }}>
              No runs recorded
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
