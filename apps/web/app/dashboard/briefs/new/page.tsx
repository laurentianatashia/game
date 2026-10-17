import { BriefForm } from "@/components/briefs/brief-form";

export default function NewBriefPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Create Brief</h1>
      <p className="text-sm text-gray-600 mb-6">
        AI akan otomatis men-generate draft untuk semua KOC yang sesuai dengan target cluster & tier.
      </p>
      <BriefForm />
    </div>
  );
}
