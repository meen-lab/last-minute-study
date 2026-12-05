import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PracticeClient } from "@/components/PracticeClient";
import { LpmPracticeClient } from "@/components/lpm/LpmPracticeClient";
import { getSubjectPracticeData } from "@/lib/questions";
import { SUBJECTS, getSubjectBySlug } from "@/lib/subjects";

interface PracticePageProps {
  params: Promise<{ subject: string }>;
}

export function generateStaticParams() {
  return SUBJECTS.map((subject) => ({
    subject: subject.slug,
  }));
}

export async function generateMetadata({
  params,
}: PracticePageProps): Promise<Metadata> {
  const { subject: slug } = await params;
  const subject = getSubjectBySlug(slug);
  if (!subject) {
    return { title: "Subjek Tidak Dijumpai — SPM Study Lab" };
  }
  return {
    title: `${subject.name} (${subject.code}) — SPM Study Lab`,
    description: subject.description,
  };
}

export default async function PracticePage({ params }: PracticePageProps) {
  const { subject: slug } = await params;
  const data = getSubjectPracticeData(slug);

  if (!data || data.questions.length === 0) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm font-medium text-slate-600">
          Memuatkan soalan...
        </div>
      }
    >
      {data.kind === "lpm" ? (
        <LpmPracticeClient subject={data.subject} questions={data.questions} />
      ) : (
        <PracticeClient subject={data.subject} questions={data.questions} />
      )}
    </Suspense>
  );
}
