import { db } from "@/lib/db";
import LiveTestRunner from "@/components/LiveTestRunner";
import { notFound } from "next/navigation";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function RunTestCasePage({ params }: PageProps) {
  const resolvedParams = await params;
  const id = resolvedParams.id;

  const testCase = await db.testCase.findUnique({
    where: { id },
  });

  if (!testCase) {
    notFound();
  }

  return (
    <div className="animate-fade-in">
      <LiveTestRunner testCase={testCase} />
    </div>
  );
}
