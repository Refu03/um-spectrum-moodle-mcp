import { BASIC_MATH_CHAPTERS } from "../registry";
import type { ChapterMeta, TopicLesson } from "../types";
import { BM_MOD1_TOPICS } from "./mod1-logic";
import { BM_MOD2_TOPICS } from "./mod2-sets-functions";
import { BM_MOD3_TOPICS } from "./mod3-complex-poly";
import { BM_MOD4_TOPICS } from "./mod4-systems-matrices";
import { BM_MOD5_TOPICS } from "./mod5-determinants";
import { BM_MOD6_TOPICS } from "./mod6-eigen";

export const BASIC_MATH_TOPICS: TopicLesson[] = [
  ...BM_MOD1_TOPICS,
  ...BM_MOD2_TOPICS,
  ...BM_MOD3_TOPICS,
  ...BM_MOD4_TOPICS,
  ...BM_MOD5_TOPICS,
  ...BM_MOD6_TOPICS,
];

export const BASIC_MATH_TOPICS_BY_SLUG: Record<string, TopicLesson> = Object.fromEntries(
  BASIC_MATH_TOPICS.map((t) => [t.slug, t]),
);

export function getBasicMathTopic(slug: string): TopicLesson | undefined {
  return BASIC_MATH_TOPICS_BY_SLUG[slug];
}

export function getBasicMathChaptersWithTopics(): Array<{
  chapter: ChapterMeta;
  topics: TopicLesson[];
}> {
  return BASIC_MATH_CHAPTERS.map((chapter) => ({
    chapter,
    topics: BASIC_MATH_TOPICS.filter((t) => t.chapterId === chapter.id),
  }));
}

export function getAdjacentBasicMathTopics(slug: string): {
  prev: TopicLesson | null;
  next: TopicLesson | null;
  index: number;
} {
  const index = BASIC_MATH_TOPICS.findIndex((t) => t.slug === slug);
  if (index === -1) return { prev: null, next: null, index: -1 };
  return {
    prev: index > 0 ? BASIC_MATH_TOPICS[index - 1] : null,
    next: index < BASIC_MATH_TOPICS.length - 1 ? BASIC_MATH_TOPICS[index + 1] : null,
    index,
  };
}
