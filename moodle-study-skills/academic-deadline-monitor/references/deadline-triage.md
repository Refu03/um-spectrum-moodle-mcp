# Deadline Triage & State Classification

## Assessment States
- **Overdue (Unsubmitted)**: `dueDate < now` and `submissionStatus !== "submitted"` and `graded === false`.
- **Submitted (Awaiting Grading)**: `submissionStatus === "submitted"` and `graded === false`.
- **Graded**: `graded === true`.
- **Upcoming**: `dueDate >= now`, sorted ascending by `daysUntilDue`.

## Timezone Rule
Always print the `timezone` field returned by the MCP tool (e.g., `Asia/Kuala_Lumpur` or `UTC`) alongside every deadline table.
