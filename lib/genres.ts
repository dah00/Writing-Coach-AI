import type { Genre } from "@/lib/types";

// Record<Genre, ...> forces one entry per genre:
// if a genre is added to the Genre type, this file fails to compile until it gets a card.
export const GENRE_INFO: Record<Genre, { label: string; description: string }> = {
  essay: {
    label: "Essay",
    description: "An argument or explanation built around one main idea.",
  },
  email: {
    label: "Email",
    description: "A clear message with one main point or request.",
  },
  "cover letter": {
    label: "Cover letter",
    description: "Why you fit a job, in your own voice.",
  },
  "writing assignment": {
    label: "Writing assignment",
    description: "A school or course task that answers a prompt.",
  },
  journal: {
    label: "Journal",
    description: "Free writing for yourself. No audience to please.",
  },
  other: {
    label: "Other",
    description: "Anything else you want to write.",
  },
};

// Safe cast: the keys come from Record<Genre, ...>, so they are all Genre values.
export const GENRES = Object.keys(GENRE_INFO) as Genre[];
