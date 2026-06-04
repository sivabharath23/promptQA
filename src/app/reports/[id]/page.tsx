import { db } from "@/lib/db";
import ReportDetails from "@/components/ReportDetails";
import { notFound } from "next/navigation";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ReportDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  const id = resolvedParams.id;

  const report = await db.testRun.findUnique({
    where: { id },
    include: {
      testCase: {
        select: {
          name: true,
          description: true,
          mode: true,
          content: true,
        }
      }
    },
  });

  if (!report) {
    notFound();
  }

  return (
    <div className="animate-fade-in">
      <ReportDetails report={report} />
    </div>
  );
}
