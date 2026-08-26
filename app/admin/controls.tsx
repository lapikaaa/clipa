"use client";

import { useState, useTransition } from "react";
import {
  setBrandVerified,
  setClipperVerified,
  setCampaignStatus,
  updateViewCount,
  createPayout,
  markPayoutPaid,
} from "@/lib/actions/admin";
import { Button } from "@/components/ui";

export function VerifyButton({
  kind,
  id,
}: {
  kind: "brand" | "clipper";
  id: string;
}) {
  const [pending, startTransition] = useTransition();
  const action = kind === "brand" ? setBrandVerified : setClipperVerified;
  return (
    <Button
      size="sm"
      disabled={pending}
      onClick={() => startTransition(async () => { await action(id, true); })}
    >
      {pending ? "…" : "Aprobă"}
    </Button>
  );
}

export function CampaignApprovalButtons({ campaignId }: { campaignId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            await setCampaignStatus(campaignId, "active");
          })
        }
      >
        Aprobă
      </Button>
      <Button
        size="sm"
        variant="danger"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            await setCampaignStatus(campaignId, "rejected");
          })
        }
      >
        Respinge
      </Button>
    </div>
  );
}

export function ViewCountEditor({
  clipId,
  currentViews,
}: {
  clipId: string;
  currentViews: number;
}) {
  const [value, setValue] = useState(String(currentViews));
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        min="0"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-28 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-sm tabular-nums"
      />
      <Button
        size="sm"
        variant="ghost"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            await updateViewCount(clipId, Number(value) || 0);
          })
        }
      >
        {pending ? "…" : "Actualizează"}
      </Button>
    </div>
  );
}

export function CreatePayoutButton({
  clipperId,
  amount,
  clipIds,
}: {
  clipperId: string;
  amount: number;
  clipIds: string[];
}) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      size="sm"
      variant="amber"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await createPayout(clipperId, amount, clipIds);
        })
      }
    >
      {pending ? "…" : `Marchează ${amount.toLocaleString("ro-RO")} RON de plătit`}
    </Button>
  );
}

export function MarkPaidButton({ payoutId }: { payoutId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await markPayoutPaid(payoutId, "manual");
        })
      }
    >
      {pending ? "…" : "Marchează plătit"}
    </Button>
  );
}
