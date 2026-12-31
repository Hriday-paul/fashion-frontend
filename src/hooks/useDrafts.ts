import { useCallback, useEffect, useMemo, useState } from "react";
import { nanoid } from "@reduxjs/toolkit";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { deleteDraft, DraftType, IFormDraft, saveDraft } from "@/redux/features/draft.slice";
import {
  createThumbnail,
  deleteDraftImages,
  getDraftImages,
  saveDraftImages,
} from "@/utils/draftImages";

interface SaveDraftInput {
  /** id of the draft being edited; leave empty to create a new one */
  id?: string;
  title: string;
  subtitle: string;
  values: Record<string, unknown>;
  category?: IFormDraft["category"];
  images: File[];
}

/** The signed-in user's drafts of one form, with save and delete */
export function useDrafts(type: DraftType) {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.id);
  const items = useAppSelector((state) => state.drafts.items);

  const drafts = useMemo(
    () => items.filter((draft) => draft.type === type && draft.userId === userId),
    [items, type, userId]
  );

  const save = useCallback(
    async ({ id, images, ...draft }: SaveDraftInput) => {
      if (!userId) throw new Error("Please sign in to save a draft.");
      const draftId = id ?? nanoid();

      try {
        await saveDraftImages(draftId, images);
      } catch {
        throw new Error("Your photos could not be saved on this device. Please free up some space and try again.");
      }

      dispatch(
        saveDraft({
          ...draft,
          id: draftId,
          userId,
          type,
          thumbnail: images[0] ? await createThumbnail(images[0]) : null,
          imageCount: images.length,
          updatedAt: new Date().toISOString(),
        })
      );
    },
    [dispatch, type, userId]
  );

  const remove = useCallback(
    (draftId: string) => {
      dispatch(deleteDraft(draftId));
      // the draft is already gone from the list; leftover photos are never shown
      deleteDraftImages(draftId).catch(() => undefined);
    },
    [dispatch]
  );

  return { drafts, save, remove };
}

/** Loads the photos of an opened draft; `isLoading` is true until they are passed to `onLoad` */
export function useDraftImages(draft: IFormDraft | undefined, onLoad: (images: File[]) => void) {
  const [isLoading, setIsLoading] = useState(Boolean(draft?.imageCount));

  useEffect(() => {
    if (!draft?.imageCount) return;
    let isCancelled = false;

    getDraftImages(draft.id)
      .catch(() => [] as File[])
      .then((images) => {
        if (isCancelled) return;
        if (images.length === 0) toast.error("The photos of this draft could not be loaded. Please add them again.");
        onLoad(images);
        setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
    // only once per opened draft
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return isLoading;
}

/** True when any field differs from its default, so an empty form is not saved as a draft */
export const hasFilledValues = (
  values: Record<string, unknown>,
  defaults: Record<string, unknown>,
  ignoredFields: string[] = []
) =>
  Object.keys(values).some(
    (key) =>
      !ignoredFields.includes(key) &&
      JSON.stringify(values[key] ?? "") !== JSON.stringify(defaults[key] ?? "")
  );
