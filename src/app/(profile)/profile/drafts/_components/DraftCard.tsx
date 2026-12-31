"use client";

import React from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import DraftThumbnail from "@/components/shared/Drafts/DraftThumbnail";
import { IFormDraft } from "@/redux/features/draft.slice";
import { formatDraftDate } from "@/utils/formatDraftDate";

interface DraftCardProps {
  draft: IFormDraft;
  /** Page of the form this draft belongs to */
  path: string;
  onDelete: (draftId: string) => void;
}

function DraftCard({ draft, path, onDelete }: DraftCardProps) {
  return (
    <li className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 p-3">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <DraftThumbnail src={draft.thumbnail} title={draft.title} className="size-16" />

        <div className="grid min-w-0 flex-1 gap-1.5 md:grid-cols-2 md:items-center md:gap-4">
          <div className="min-w-0">
            <p className="truncate font-medium text-gray-900">{draft.title}</p>
            {draft.subtitle && <p className="truncate text-sm text-gray-500">{draft.subtitle}</p>}
          </div>
          <div>
            <span className="inline-block rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-medium text-gray-900">Draft</span>
            <p className="mt-1 text-xs text-gray-500">Last edited: {formatDraftDate(draft.updatedAt)}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button asChild variant="outline" className="flex-1 md:flex-none rounded border-primary-black">
          <Link href={`${path}?draft=${draft.id}`}>Continue Editing</Link>
        </Button>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type="button" variant="outline" size="icon" aria-label={`Delete draft ${draft.title}`} className="rounded cursor-pointer">
              <Trash2 className="size-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="rounded-none">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this draft?</AlertDialogTitle>
              <AlertDialogDescription>
                &quot;{draft.title}&quot; and its photos will be deleted. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-none cursor-pointer">Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="rounded-none cursor-pointer bg-destructive text-white hover:bg-destructive/90"
                onClick={() => onDelete(draft.id)}
              >
                Yes, delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </li>
  );
}

export default DraftCard;
