import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type DraftType = "SELL" | "ASSISTED";

export interface IFormDraft {
  id: string;
  /** drafts stay in the browser after logout, so each one belongs to a user */
  userId: string;
  type: DraftType;
  title: string;
  /** second line of the drafts list, e.g. "Men · Shoes" */
  subtitle: string;
  /** small data URL of the cover photo; the photos themselves are in IndexedDB (utils/draftImages.ts) */
  thumbnail: string | null;
  imageCount: number;
  /** react-hook-form values */
  values: Record<string, unknown>;
  /** selected category, needed to show the size, brand and material options again */
  category?: { id: string; name: string } | null;
  updatedAt: string;
}

interface DraftState {
  items: IFormDraft[];
}

const initialState: DraftState = {
  items: [],
};

const draftSlice = createSlice({
  name: "drafts",
  initialState,
  reducers: {
    // adds the draft, or replaces the one with the same id; newest first
    saveDraft: (state, action: PayloadAction<IFormDraft>) => {
      state.items = [
        action.payload,
        ...state.items.filter((draft) => draft.id !== action.payload.id),
      ];
    },
    deleteDraft: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((draft) => draft.id !== action.payload);
    },
    // used when another tab changed the saved drafts
    setDrafts: (state, action: PayloadAction<IFormDraft[]>) => {
      state.items = action.payload;
    },
  },
});

export const { saveDraft, deleteDraft, setDrafts } = draftSlice.actions;
export default draftSlice.reducer;
