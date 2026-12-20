# Moodle Study Assistant (MCP Server + AI Study Skill)

An AI-powered personal university study assistant connected directly to your **Moodle Learning Management System** via the official Moodle Web Services REST API.

It consists of three modular components:

1. **Moodle Study MCP Server (`src/`)**: A strictly read-only TypeScript Model Context Protocol (MCP) server exposing 41 structured tools (including incremental change detection via `moodle_get_changes_since_last_sync`), 10 resources/templates, and 7 study prompts — featuring token + browser-session cookie fallback auth, per-hop redirect SSRF protection, a local TTL/size-bounded file cache, outline/range document extraction (PDF, DOCX, PPTX, XLSX, TXT/CSV/HTML, images), and structured partial-failure warnings.
2. **Moodle Study AI Skills (`moodle-study-skills/` & `moodle-study-skill/`)**: 20 specialised Agent Skills (`SKILL.md`, references, and worked examples) that turn any compatible AI assistant into a rigorous university tutor, mathematical coach, revision planner, and academic progress analyst.
3. **Interactive Study Web App (`apps/web/`)**: A local-first Next.js App Router companion with SQLite persistence, interactive visual `/learn` curricula (Calculus I, Statistics, Basic Mathematics) with animated canvases and KaTeX math, AI Tutor, Active Recall, Flashcards, and Study Planner.

---

## Architecture

```text
Moodle LMS (REST Web Services + Session Fallback + pluginfile.php)
        │
        ▼
Moodle Study MCP Server (TypeScript, @modelcontextprotocol/sdk, Zod)
  ├── MoodleClient & Discovery (token/session auth, read-only guard, retries, per-hop SSRF protection)
  ├── Local Cache & Sync Store (.moodle-cache/ TTL file cache + incremental sync snapshots)
  ├── Document Processor (PDF page extraction, PPTX slides, DOCX, XLSX, CSV/TXT, outline & range modes)
  ├── MCP Tools (Account, Courses, Content, Files, Assignments, Quizzes, Grades, Calendar, Forums, Study, Sync)
  ├── MCP Resources (moodle://me/*, moodle://dashboard, moodle://course/{courseId}/*, moodle://calendar/upcoming)
  └── MCP Prompts (study_course, revise_topic, prepare_for_exam, assignment_planner, ...)
        │
        ▼
AI Assistant + 20 Moodle Study Skills (moodle-study-skills/) & Next.js Study Web App (apps/web/)
```

---

## Prerequisites

- **Node.js** `>= 20.0.0` (tested on Node.js 24)
- **npm** `>= 10`
- A **Moodle** instance with Web Services enabled and a **Web Service Token** for your student account.

---

## Moodle Setup Guide

### 1. Enable Moodle Web Services
*(Requires Moodle Administrator access, or ask your university LMS administrator if student tokens are permitted.)*
1. Go to **Site administration > Advanced features**.
2. Check **Enable web services** and save changes.

### 2. Enable the REST Protocol
1. Go to **Site administration > Plugins > Web services > Manage protocols**.
2. Enable **REST protocol**.

### 3. Create a Dedicated Read-Only External Service
1. Go to **Site administration > Plugins > Web services > External services**.
2. Click **Add** (e.g., Name: `Moodle Study MCP (Read-Only)`).
3. Check **Enabled** and **Authorised users only**.
4. Expand **Show more...** and check **Can download files** (required for `moodle_get_file`).
5. Save, then click **Functions > Add functions** and add the read-only functions listed in [Supported Moodle API Functions](#supported-moodle-api-functions).

### 4. Create a Restricted Service Token
1. Go to **Site administration > Plugins > Web services > Manage tokens**.
2. Click **Create token**, select your user account and the `Moodle Study MCP (Read-Only)` service.
3. Set an expiration date if desired, save, and copy the generated token.
4. **Security**: Never commit this token to git, never share it, and never put it in `SKILL.md`.

---

## Installation & Configuration

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Moodle URL and token:
```bash
cp .env.example .env
```

| Variable | Required | Default | Description |
|---|---|---|---|
| `MOODLE_BASE_URL` | Yes | — | Base URL of your Moodle site (e.g., `https://moodle.university.edu`) |
| `MOODLE_TOKEN` | Yes* | — | Your Moodle Web Services token (*required unless using `MOODLE_SESSION_COOKIE`) |
| `MOODLE_SESSION_COOKIE` | No | — | Optional read-only `MoodleSession` cookie fallback when SSO/admin blocks tokens or for file downloads |
| `MOODLE_AUTH_MODE` | No | `auto` | `auto` (prefer token, fall back to session), `token`, or `session` |
| `MOODLE_DEFAULT_FORMAT` | No | `json` | Moodle REST format (`json` recommended) |
| `REQUEST_TIMEOUT` | No | `30000` | HTTP request timeout in milliseconds |
| `LOG_LEVEL` | No | `info` | `debug`, `info`, `warn`, `error`, or `silent` (always logged to `stderr` with secret redaction) |
| `MAX_FILE_SIZE_BYTES` | No | `26214400` | Max download size for `moodle_get_file` (25 MB default) |
| `MOODLE_CACHE_DIR` | No | `.moodle-cache` | Local cache directory for extracted files and incremental sync snapshots |
| `MOODLE_CACHE_TTL_MS` | No | `86400000` | Local file cache TTL in milliseconds (24 hours default; `0` disables caching) |
| `MOODLE_CACHE_MAX_BYTES` | No | `104857600` | Max total disk budget for local file cache (100 MB default) |
| `DEFAULT_TIMEZONE` | No | `UTC` | IANA timezone for date formatting (e.g., `Asia/Kuala_Lumpur`) |
| `MCP_TRANSPORT` | No | `stdio` | `stdio` (local) or `http` (Streamable HTTP) |
| `MCP_HTTP_PORT` | No | `3000` | Port when `MCP_TRANSPORT=http` |
| `MCP_HTTP_HOST` | No | `127.0.0.1` | Host bind address when `MCP_TRANSPORT=http` |

### 3. Build the Project
```bash
npm run build
```

### 4. Validate Moodle Connectivity
```bash
npm run validate-connection
```
This checks your token against `core_webservice_get_site_info`, lists which Moodle API functions are exposed by your external service, and lists your enrolled courses.

---

## Running & Connecting the MCP Server

### Run Locally (Study Website — http://localhost:3000)
```bash
npm run dev
```
This launches the Next.js App Router study website bound to `127.0.0.1:3000` with:
- Local SQLite persistence (`./data/moodle-study.db`) including `/learn` lesson progress tracking (`/api/learn/progress`)
- Shared server-side Moodle integration (tokens and session cookies never leave the server)
- Interactive `/learn` Visual Curriculum Hub covering **Calculus I** (`SIM1002`, 6 chapters / 29 topics), **Statistics** (`SIX1016`, 5 modules / 16 topics), and **Basic Mathematics** (`SIM1001`, 6 modules / 17 topics) with interactive canvases, KaTeX math rendering, formal derivations, worked examples, and self-checks
- All 20 Agent Skills via `moodle-study-skills/`
- Optional local coursework & interactive study suites (`coursework/`, gitignored) accessible at `/coursework`, `/library`, and `/assignments`
- Document reader, AI Tutor with Anti-Slop Quality Gate, Mathematics Workshop (`mathjs` + KaTeX), Active Recall, Flashcards, Revision Notes, Assignments, Calendar, Study Planner, Academic Analytics, Knowledge Graph, and Settings.

### Merged Local Coursework & Study Guides (`coursework/`)
This workspace also consolidates three local academic projects directly into both the Next.js study app and the MCP server (`local_list_coursework`, `local_read_coursework_file`):
- **`coursework/study-guides/`**: Interactive **SIM1002 Calculus I Mastery Suite** (`index.html`, `functions_guide.html`, Tutorials 1–11), **SIX1004 / SIX1016 Statistics Master Suite** (`stats_index.html`, Tutorials 1–5), official tutorial PDFs, Markdown master guide, and Python generator/verification scripts.
- **`coursework/stats-assignment/`**: **SIX1016 Statistics Group 70 Set J** assignment DOCX drafts (`v2`, `v3`) and `Q4d_simple.xlsx`.
- **`coursework/talent-proposal/`**: **GKP1002 Talent Development** project proposal DOCX, template, brief & FAQ PDFs, and Python generation/verification scripts.

To build both the MCP server and the web application for production:
```bash
npm run build:all
npm run start:web
```

### Run Locally (STDIO MCP Server)
```bash
npm start
```
*(Or during development: `npm run dev:mcp`)*

### Connect to Claude Desktop
Add to your `claude_desktop_config.json` (on Windows: `%APPDATA%\Claude\claude_desktop_config.json`; on macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "moodle-study": {
      "command": "node",
      "args": ["/absolute/path/to/moodle-study-assistant/dist/index.js"],
      "env": {
        "MOODLE_BASE_URL": "https://your-moodle-domain.edu",
        "MOODLE_TOKEN": "your_moodle_web_service_token_here",
        "DEFAULT_TIMEZONE": "UTC"
      }
    }
  }
}
```

### Connect to Claude Code
```bash
claude mcp add moodle-study -- node /absolute/path/to/moodle-study-assistant/dist/index.js
```
*(Ensure `.env` or environment variables `MOODLE_BASE_URL` and `MOODLE_TOKEN` are set in your shell or client environment.)*

### Test with MCP Inspector
```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

---

## Installing the Agent Skills (20 Specialised Skills)

The project includes **20 independent, specialised Agent Skills** in `moodle-study-skills/`, all sharing the single Moodle Study MCP Server. Each skill can be installed individually or all at once by copying/symlinking its directory into your AI client's skills folder (e.g., `~/.agents/skills/` or `.gemini/skills/`).

See [moodle-study-skills/SKILLS_CATALOGUE.md](moodle-study-skills/SKILLS_CATALOGUE.md) and [moodle-study-skills/TOOL_TO_SKILL_MAPPING.md](moodle-study-skills/TOOL_TO_SKILL_MAPPING.md) for full details.

| # | Skill | Focus |
|---|---|---|
| 1 | `moodle-study-orchestrator` | Central academic entry point & multi-workflow coordinator |
| 2 | `moodle-course-explorer` | Course structures, syllabuses, weekly topics, learning outcomes |
| 3 | `moodle-lecture-analyst` | Reading & analysing lecture PDFs, slides, DOCX, and XLSX |
| 4 | `moodle-topic-researcher` | Cross-course topic search & external academic gap-filling |
| 5 | `mathematical-tutor` | Progressive university-level math tutoring, derivations & proofs |
| 6 | `assignment-assistant` | Understanding assignment briefs, rubrics & deliverables |
| 7 | `coursework-planner` | Breaking assignments into subtasks, dependencies & milestones |
| 8 | `exam-preparation` | Exam roadmaps, topic triage & mock preparation |
| 9 | `quiz-generator` | Grounded practice questions (MCQ, short-answer, math, proofs) |
| 10 | `active-recall-coach` | Interactive 1-question-at-a-time coaching & diagnostic feedback |
| 11 | `flashcard-creator` | Atomic flashcards with Markdown, CSV & Anki export |
| 12 | `revision-notes-builder` | Comprehensive 9-part revision guides with Moodle citations |
| 13 | `spaced-repetition-coach` | Long-term retention intervals & cumulative review plans |
| 14 | `personal-study-planner` | Balanced daily/weekly study schedules with breaks |
| 15 | `academic-deadline-monitor` | Urgency-sorted deadlines, overdue checks & quiz windows |
| 16 | `grade-performance-analyst` | Honest grade, percentage & weighting analysis |
| 17 | `lecturer-feedback-analyst` | Interpreting lecturer comments & building improvement plans |
| 18 | `academic-writing-assistant` | Essay/report structure, clarity, math prose & draft review |
| 19 | `cross-course-knowledge-integrator` | Connecting concepts & math methods across multiple courses |
| 20 | `weekly-academic-reviewer` | Weekly progress, deadline & priority check-ins |

### Validate All 20 Skills
```bash
npm run validate-skills
```

---

## Testing

### Unit Tests (No Live Moodle Required)
```bash
npm test
```
Runs mocked unit tests for the Moodle REST client, session-cookie fallback auth, per-hop redirect SSRF protection, local file cache & outline/range document extraction, incremental sync snapshots (`moodle_get_changes_since_last_sync`), partial-failure resilience, course/content search, assignment deadline classification, grade analysis rules, secret redaction, SQLite persistence, and MCP server handshake/discovery.

### Live Moodle Integration Tests (Optional, Read-Only)
```bash
npm run test:integration
```
Automatically skipped unless `MOODLE_BASE_URL` and `MOODLE_TOKEN` are configured. Never modifies Moodle records.

---

## Supported Moodle API Functions

| Moodle Web Service Function | Used By MCP Tool(s) |
|---|---|
| `core_webservice_get_site_info` | `moodle_get_site_info`, capability discovery |
| `core_enrol_get_users_courses` | `moodle_get_my_courses`, `moodle_get_course_details`, `moodle_search_courses`, dashboard |
| `core_course_search_courses` | `moodle_search_courses` (when `limitToEnrolled=false`) |
| `core_course_get_contents` | `moodle_get_course_contents`, `moodle_get_course_section`, `moodle_get_course_modules`, `moodle_get_resource_details`, `moodle_search_course_content`, study tools |
| `mod_page_get_pages_by_courses` | `moodle_get_resource_details` (optional page HTML enrichment) |
| `core_completion_get_activities_completion_status` | `moodle_get_course_details` (optional completion summary) |
| `mod_assign_get_assignments` | `moodle_get_assignments`, `moodle_get_assignment_details`, `moodle_get_upcoming_deadlines`, `moodle_get_overdue_assignments`, dashboard |
| `mod_assign_get_submission_status` | `moodle_get_assignment_submissions`, `moodle_get_assignment_feedback`, `moodle_get_assignments` |
| `mod_quiz_get_quizzes_by_courses` | `moodle_get_quizzes`, `moodle_get_quiz_details`, `moodle_get_upcoming_exams`, dashboard |
| `mod_quiz_get_user_best_grade` | `moodle_get_quiz_grades`, `moodle_get_quiz_details` |
| `gradereport_overview_get_course_grades` | `moodle_get_my_grades`, `moodle_get_study_dashboard` |
| `gradereport_user_get_grade_items` | `moodle_get_course_grades`, `moodle_get_assignment_grades`, `moodle_get_grade_report`, `moodle_analyse_academic_performance` |
| `core_calendar_get_calendar_events` | `moodle_get_calendar_events`, `moodle_get_upcoming_events` (fallback), dashboard |
| `core_calendar_get_action_events_by_timesort` | `moodle_get_upcoming_events` |
| `mod_forum_get_forums_by_courses` | `moodle_get_forums`, `moodle_get_announcements`, dashboard |
| `mod_forum_get_forum_discussions` | `moodle_get_forum_discussions`, `moodle_get_announcements` |
| `mod_forum_get_discussion_posts` | `moodle_get_forum_posts` |
| `webservice/pluginfile.php` / `pluginfile.php` | `moodle_get_file`, `moodle_prepare_revision_materials` (token or session fallback) |
| Local Snapshot Diff | `moodle_get_changes_since_last_sync` (tracks new/updated files, deadlines, quizzes & announcements) |

---

## Permissions & Limitations

- **Read-Only Design**: No coursework submission, quiz attempt, forum posting, or grade modification is implemented.
- **Institutional Restrictions**: Some universities disable specific Moodle web service functions (e.g., `gradereport_user_get_grade_items` or `Can download files`) for student tokens. Run `npm run validate-connection` to see what your site exposes.
- **File Formats**: Text extraction supports PDF, DOCX, PPTX, XLSX/XLS, TXT, CSV, MD, HTML, and common image formats (returned as image content without OCR). Legacy binary `.doc`/`.ppt` files and scanned image-only PDFs without embedded text are not OCR'd.
- **No Persistent Spaced-Repetition Database**: Spaced-repetition schedules are generated on demand; review history is not persisted across separate sessions.

---

## Troubleshooting

- **`invalidtoken` / `AUTH_ERROR`**: Verify `MOODLE_TOKEN` is active, matches the user account, and has not expired.
- **`accessexception` / `PERMISSION_ERROR`**: Your Moodle role or External Service lacks the required capability or function. Check `npm run validate-connection`.
- **File download returns HTTP 401/403**: Ensure **Can download files** is enabled on the Moodle External Service.
- **JSON parse errors**: Confirm REST protocol is enabled and `MOODLE_DEFAULT_FORMAT=json`.
