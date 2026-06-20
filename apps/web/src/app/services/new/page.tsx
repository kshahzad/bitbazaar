import { requireUser } from "@/lib/auth";
import { SectionHeader } from "@/components/ui";
import { NewRequestForm } from "./new-request-form";

export default async function NewRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireUser();
  const { q } = await searchParams;
  return (
    <div className="mx-auto max-w-2xl">
      <SectionHeader
        title="Post a service request"
        subtitle="Describe your job. AI routes it to the right professionals, who then bid for your work."
      />
      <NewRequestForm initialTitle={q} />
    </div>
  );
}
