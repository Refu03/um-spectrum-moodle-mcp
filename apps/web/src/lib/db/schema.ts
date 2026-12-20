import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const studyNotes = sqliteTable("study_notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  courseId: integer("course_id"),
  courseName: text("course_name"),
  topic: text("topic").notNull().default("General"),
  title: text("title").notNull(),
  contentMarkdown: text("content_markdown").notNull().default(""),
  sourceRefsJson: text("source_refs_json").notNull().default("[]"),
  isAiDraft: integer("is_ai_draft", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const flashcards = sqliteTable("flashcards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  courseId: integer("course_id"),
  courseName: text("course_name"),
  topic: text("topic").notNull().default("General"),
  cardType: text("card_type").notNull().default("concept"),
  front: text("front").notNull(),
  back: text("back").notNull(),
  sourceRef: text("source_ref").notNull().default("User-authored"),
  difficulty: text("difficulty").notNull().default("new"),
  reviewCount: integer("review_count").notNull().default(0),
  nextReviewAt: integer("next_review_at"),
  lastReviewedAt: integer("last_reviewed_at"),
  createdAt: integer("created_at").notNull(),
});

export const practiceSessions = sqliteTable("practice_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  courseId: integer("course_id"),
  courseName: text("course_name"),
  topic: text("topic").notNull(),
  difficulty: text("difficulty").notNull().default("intermediate"),
  questionType: text("question_type").notNull().default("mixed"),
  totalQuestions: integer("total_questions").notNull().default(0),
  correctCount: integer("correct_count").notNull().default(0),
  status: text("status").notNull().default("active"),
  createdAt: integer("created_at").notNull(),
  completedAt: integer("completed_at"),
});

export const practiceQuestions = sqliteTable("practice_questions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: integer("session_id").notNull(),
  questionIndex: integer("question_index").notNull(),
  questionText: text("question_text").notNull(),
  optionsJson: text("options_json").notNull().default("[]"),
  correctAnswer: text("correct_answer").notNull(),
  explanation: text("explanation").notNull(),
  sourceRef: text("source_ref").notNull().default("AI-Generated Practice"),
  isAiGenerated: integer("is_ai_generated", { mode: "boolean" }).notNull().default(true),
  userAnswer: text("user_answer"),
  isCorrect: integer("is_correct", { mode: "boolean" }),
  answeredAt: integer("answered_at"),
});

export const studyPlans = sqliteTable("study_plans", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  courseId: integer("course_id"),
  courseName: text("course_name"),
  assignmentId: integer("assignment_id"),
  title: text("title").notNull(),
  planType: text("plan_type").notNull().default("daily"),
  scheduledDate: text("scheduled_date").notNull(),
  startTime: text("start_time"),
  durationMinutes: integer("duration_minutes").notNull().default(60),
  status: text("status").notNull().default("planned"),
  notes: text("notes").notNull().default(""),
  createdAt: integer("created_at").notNull(),
});

export const studyEvents = sqliteTable("study_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  eventType: text("event_type").notNull(),
  courseId: integer("course_id"),
  topic: text("topic"),
  metadataJson: text("metadata_json").notNull().default("{}"),
  createdAt: integer("created_at").notNull(),
});

export const documentCache = sqliteTable("document_cache", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  fileUrlHash: text("file_url_hash").notNull(),
  fileUrl: text("file_url").notNull(),
  filename: text("filename").notNull(),
  courseId: integer("course_id"),
  courseName: text("course_name"),
  sectionName: text("section_name"),
  mimeType: text("mime_type").notNull(),
  totalUnits: integer("total_units").notNull().default(0),
  unitType: text("unit_type").notNull().default("section"),
  unitsJson: text("units_json").notNull().default("[]"),
  extractedAt: integer("extracted_at").notNull(),
});

export const appSettings = sqliteTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const learningProgress = sqliteTable("learning_progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subjectSlug: text("subject_slug").notNull(),
  topicSlug: text("topic_slug").notNull(),
  status: text("status").notNull().default("not_started"),
  checksPassed: integer("checks_passed").notNull().default(0),
  checksTotal: integer("checks_total").notNull().default(0),
  lastViewedAt: integer("last_viewed_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});
