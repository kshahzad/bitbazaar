import { requireUser } from "@/lib/auth";
import { SectionHeader } from "@/components/ui";
import { UploadWizard } from "./upload-wizard";

export default async function UploadPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireUser();
  const { q } = await searchParams;
  return (
    <div className="mx-auto max-w-2xl">
      <SectionHeader
        title="Tell us what you need"
        subtitle="Type or scan your list — we read it, categorize each item with AI, and rank sellers by price, rating and delivery."
      />
      <UploadWizard initialText={q} />
    </div>
  );
}
