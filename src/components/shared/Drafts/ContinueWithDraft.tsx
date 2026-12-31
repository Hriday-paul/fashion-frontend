"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { IFormDraft } from "@/redux/features/draft.slice";
import { formatDraftDate } from "@/utils/formatDraftDate";
import DraftThumbnail from "./DraftThumbnail";

interface ContinueWithDraftProps {
  drafts: IFormDraft[];
  /** Page of the form, e.g. "/sell" */
  path: string;
  /** The link pointed to a draft that is not on this device */
  isDraftMissing: boolean;
  /** True when the form already has input, which opening a draft replaces */
  hasInput: () => boolean;
}

/** Shown on top of a form that was opened without a draft */
function ContinueWithDraft({ drafts, path, isDraftMissing, hasInput }: ContinueWithDraftProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [showReplaceNote, setShowReplaceNote] = useState(false);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (drafts.length === 0 && !isDraftMissing) return null;

  const handleOpen = () => {
    setShowReplaceNote(hasInput());
    setOpen(true);
  };

  const handleSelect = (draftId: string) => {
    setOpeningId(draftId);
    startTransition(() => router.push(`${path}?draft=${draftId}`));
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded border border-[#e1e1e1] bg-white px-4 py-3.5">
      <div className="flex items-start gap-3">
        <FileText className="mt-0.5 size-5 shrink-0 text-gray-700" aria-hidden="true" />
        <div>
          <p className="text-base font-medium text-gray-900">
            {isDraftMissing ? "This draft is not available" : "Continue with a draft"}
          </p>
          <p className="text-sm text-gray-500">
            {isDraftMissing && "It may have been deleted, or saved on another device. "}
            {drafts.length > 0
              ? `You have ${drafts.length} saved ${drafts.length === 1 ? "draft" : "drafts"}.`
              : "You can start a new one below."}
          </p>
        </div>
      </div>

      {drafts.length > 0 && (
        <Button type="button" variant="outline" onClick={handleOpen} className="rounded cursor-pointer border-primary-black">
          Choose a draft
        </Button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-none p-0 gap-0">
          <DialogHeader className="p-5 border-b border-gray-200 text-left">
            <DialogTitle>Choose a draft</DialogTitle>
            <DialogDescription>
              {showReplaceNote
                ? "Opening a draft replaces what you have already entered in the form."
                : "The form will be filled with the draft you choose."}
            </DialogDescription>
          </DialogHeader>

          <ul className="max-h-[60vh] overflow-y-auto divide-y divide-gray-200">
            {drafts.map((draft) => (
              <li key={draft.id}>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleSelect(draft.id)}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-gray-50 cursor-pointer disabled:cursor-default disabled:opacity-60"
                >
                  <DraftThumbnail src={draft.thumbnail} title={draft.title} className="size-14" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-gray-900">{draft.title}</span>
                    {draft.subtitle && <span className="block truncate text-sm text-gray-500">{draft.subtitle}</span>}
                    <span className="block text-xs text-gray-500">Last edited: {formatDraftDate(draft.updatedAt)}</span>
                  </span>
                  {isPending && openingId === draft.id ? (
                    <span className="loaderDark" />
                  ) : (
                    <ChevronRight className="size-4 shrink-0 text-gray-400" aria-hidden="true" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ContinueWithDraft;
