import { Card } from "@/components/ui";
import { CampaignForm } from "./campaign-form";

export default function NewCampaignPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-semibold text-ink">Campanie nouă</h1>
      <p className="mt-1.5 text-sm text-ink-soft">
        Completează detaliile — echipa Clipa verifică fiecare campanie înainte să apară pentru
        clipperi.
      </p>
      <Card className="mt-7 p-8">
        <CampaignForm />
      </Card>
    </div>
  );
}
