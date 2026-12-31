import { format } from "date-fns";

/** e.g. "19 Dec 2026, 14:20" */
export const formatDraftDate = (date: string) => format(new Date(date), "d MMM yyyy, HH:mm");
