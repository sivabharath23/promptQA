import { db } from "@/lib/db";
import TestCaseForm from "@/components/TestCaseForm";

export const revalidate = 0;

interface PageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function NewTestCasePage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const id = resolvedParams.id;
  
  let initialData = undefined;

  if (id) {
    const testCase = await db.testCase.findUnique({
      where: { id },
    });
    if (testCase) {
      initialData = {
        id: testCase.id,
        name: testCase.name,
        description: testCase.description,
        mode: testCase.mode,
        content: testCase.content,
      };
    }
  }

  return (
    <div className="animate-fade-in">
      <TestCaseForm initialData={initialData} />
    </div>
  );
}
