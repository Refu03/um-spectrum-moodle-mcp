import { STATISTICS_CHAPTERS } from "../registry";
import type { ChapterMeta, TopicLesson } from "../types";
import { STATS_MOD1_TOPICS } from "./mod1-foundations";
import { STATS_MOD2_TOPICS } from "./mod2-probability";
import { STATS_MOD3_TOPICS } from "./mod3-estimation";
import { STATS_MOD4_TOPICS } from "./mod4-hypothesis-chi";
import { STATS_MOD5_TOPICS } from "./mod5-regression-anova";

export const STATISTICS_TOPICS: TopicLesson[] = [
  ...STATS_MOD1_TOPICS,
  ...STATS_MOD2_TOPICS,
  ...STATS_MOD3_TOPICS,
  ...STATS_MOD4_TOPICS,
  ...STATS_MOD5_TOPICS,
];

export function getStatisticsTopic(slug: string): TopicLesson | undefined {
  return STATISTICS_TOPICS.find((t) => t.slug === slug);
}

export function getAdjacentStatisticsTopics(slug: string): {
  prev: TopicLesson | null;
  next: TopicLesson | null;
  index: number;
} {
  const index = STATISTICS_TOPICS.findIndex((t) => t.slug === slug);
  if (index === -1) return { prev: null, next: null, index: -1 };
  return {
    prev: index > 0 ? STATISTICS_TOPICS[index - 1] : null,
    next: index < STATISTICS_TOPICS.length - 1 ? STATISTICS_TOPICS[index + 1] : null,
    index,
  };
}

export function getStatisticsChaptersWithTopics(): Array<{
  chapter: ChapterMeta;
  topics: TopicLesson[];
}> {
  return STATISTICS_CHAPTERS.map((chapter) => ({
    chapter,
    topics: STATISTICS_TOPICS.filter((t) => t.chapterId === chapter.id),
  })).filter((g) => g.topics.length > 0);
}
