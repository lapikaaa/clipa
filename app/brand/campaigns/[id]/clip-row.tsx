"use client";

import { useState, useTransition } from "react";
import { reviewClip } from "@/lib/actions/campaigns";
import { Button, StatusBadge } from "@/components/ui";
import type { Clip } from "@/lib/types";

const platformLabel: Record<string, string> = {
  tiktok: "TikTok",
  instagram: "Instagram",
  youtube: "YouTube",
};

export function ClipRow({ clip }: { clip: Clip & { clip_payout_amount?: number } }) {
  const [pending, startTransition] = useTransition();
  const [showReject, setShowReject] = useState(false);
  const [reason, setReason] = useState("");

  return (
    <div className="flex flex-col gap-3 border-b border-border py-4 last:border-none sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold text-ink-faint">
            {platformLabel[clip.platform]}
          </span>
          <StatusBadge status={clip.status} />
        </div>
        <a
          href={clip.posted_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block truncate text-sm font-medium text-violet-strong underline"
        >
          {clip.posted_url}
        </a>
        <p className="mt-1 text-xs text-ink-faint">
          {clip.view_count.toLocaleString("ro-RO")} viziuni
          {clip.last_view_check
            ? ` · verificat ${new Date(clip.last_view_check).toLocaleDateString("ro-RO")}`
            : " · încă neverificat"}
          {typeof clip.clip_payout_amount === "number" &&
            ` · ${clip.clip_payout_amount.toLocaleString("ro-RO")} RON`}
        </p>
        {clip.status === "rejected" && clip.rejection_reason && (
          <p className="mt-1 text-xs text-danger">Motiv: {clip.rejection_reason}</p>
        )}
      </div>

      {clip.status === "submitted" && (
        <div className="flex flex-none flex-col gap-2 sm:items-end">
          {!showReject ? (
            <div className="flex gap-2">
              <Button
                size="sm"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    await reviewClip(clip.id, "approved");
                  })
                }
              >
                Aprobă
              </Button>
              <Button size="sm" variant="danger" onClick={() => setShowReject(true)}>
                Respinge
              </Button>
            </div>
          ) : (
            <div className="flex w-full flex-col gap-2 sm:w-64">
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Motivul respingerii"
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="danger"
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      await reviewClip(clip.id, "rejected", reason);
                    })
                  }
                >
                  Confirmă
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setShowReject(false)}>
                  Anulează
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
