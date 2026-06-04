import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import ReportsList from "@/components/ReportsList";

export const revalidate = 0; // Disable caching so data is always fresh

export default async function ReportsPage() {
  const user = await getCurrentUser();
  const userId = user?.id;

  // Retrieve test runs related to the current user or shared runs
  const reports = await db.testRun.findMany({
    where: { OR: [{ userId: null }, { userId }] },
    orderBy: { startedAt: "desc" },
    include: { testCase: true },
  });

  // Serialize date instances to strings to satisfy Next.js client component parameters
  const serializedReports = reports.map((report) => ({
    id: report.id,
    status: report.status,
    startedAt: report.startedAt.toISOString(),
    duration: report.duration,
    testCase: {
      id: report.testCase.id,
      name: report.testCase.name,
      mode: report.testCase.mode,
      description: report.testCase.description,
    },
  }));

  return <ReportsList initialReports={serializedReports} />;
}
