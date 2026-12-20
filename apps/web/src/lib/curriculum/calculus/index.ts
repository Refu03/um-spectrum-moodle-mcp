import { CALCULUS_CHAPTERS } from "../registry";
import type { ChapterMeta, TopicLesson } from "../types";
import { CH1_TOPICS } from "./ch1-functions";
import { CH2_TOPICS } from "./ch2-limits";
import { CH3_TOPICS } from "./ch3-derivatives";
import { CH4_TOPICS } from "./ch4-applications";
import { CH5_6_TOPICS } from "./ch5-integrals";

export const CALCULUS_TOPICS: TopicLesson[] = [
  ...CH1_TOPICS,
  ...CH2_TOPICS,
  ...CH3_TOPICS,
  ...CH4_TOPICS,
  ...CH5_6_TOPICS,
];

export function getCalculusTopic(slug: string): TopicLesson | undefined {
  return CALCULUS_TOPICS.find((t) => t.slug === slug);
}

export function getAdjacentCalculusTopics(slug: string): {
  prev: TopicLesson | null;
  next: TopicLesson | null;
  index: number;
} {
  const index = CALCULUS_TOPICS.findIndex((t) => t.slug === slug);
  if (index === -1) return { prev: null, next: null, index: -1 };
  return {
    prev: index > 0 ? CALCULUS_TOPICS[index - 1] : null,
    next: index < CALCULUS_TOPICS.length - 1 ? CALCULUS_TOPICS[index + 1] : null,
    index,
  };
}

export function getChaptersWithTopics(): Array<{
  chapter: ChapterMeta;
  topics: TopicLesson[];
}> {
  return CALCULUS_CHAPTERS.map((chapter) => ({
    chapter,
    topics: CALCULUS_TOPICS.filter((t) => t.chapterId === chapter.id),
  })).filter((g) => g.topics.length > 0);
}
