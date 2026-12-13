import type { MoodleCourse, MoodleCourseSection } from "@moodle-core/moodle/types.js";
import { NextResponse } from "next/server";
import { getMoodleService } from "@/lib/moodle-service";

interface GraphNode {
  id: string;
  label: string;
  type: "course" | "section" | "concept";
  courseId?: number;
  provenance: "OFFICIAL SOURCE" | "AI INTERPRETATION";
}

interface GraphEdge {
  from: string;
  to: string;
  label: string;
  provenance: "OFFICIAL SOURCE" | "AI INTERPRETATION";
}

export async function GET() {
  const moodle = getMoodleService();
  if (!moodle.configured) {
    return NextResponse.json({
      configured: false,
      nodes: [],
      edges: [],
    });
  }

  try {
    const userId = await moodle.discovery.getUserId();
    const courses = await moodle.client.call<MoodleCourse[]>("core_enrol_get_users_courses", {
      userid: userId,
    });

    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];

    const courseList = Array.isArray(courses) ? courses : [];
    for (const c of courseList) {
      const courseNodeId = `course-${c.id}`;
      nodes.push({
        id: courseNodeId,
        label: `${c.shortname}: ${c.fullname}`,
        type: "course",
        courseId: c.id,
        provenance: "OFFICIAL SOURCE",
      });

      try {
        const sections = await moodle.client.call<MoodleCourseSection[]>(
          "core_course_get_contents",
          { courseid: c.id }
        );
        let prevSecId: string | null = null;
        for (const s of (Array.isArray(sections) ? sections : []).slice(0, 14)) {
          if (!s.name || s.section === 0) continue;
          const secNodeId = `sec-${c.id}-${s.section}`;
          nodes.push({
            id: secNodeId,
            label: s.name,
            type: "section",
            courseId: c.id,
            provenance: "OFFICIAL SOURCE",
          });
          edges.push({
            from: courseNodeId,
            to: secNodeId,
            label: "contains",
            provenance: "OFFICIAL SOURCE",
          });
          if (prevSecId) {
            edges.push({
              from: prevSecId,
              to: secNodeId,
              label: "sequence",
              provenance: "OFFICIAL SOURCE",
            });
          }
          prevSecId = secNodeId;
        }
      } catch {
        // Skip restricted course
      }
    }

    // Add explicitly labelled AI-inferred cross-course mathematical bridges when matching courses exist
    const mathBasic = courseList.find((c) => /basic math|sim1001/i.test(`${c.shortname} ${c.fullname}`));
    const calc = courseList.find((c) => /calculus|sim1002/i.test(`${c.shortname} ${c.fullname}`));
    const stats = courseList.find((c) => /stat|six1016/i.test(`${c.shortname} ${c.fullname}`));

    if (mathBasic && calc) {
      edges.push({
        from: `course-${mathBasic.id}`,
        to: `course-${calc.id}`,
        label: "prerequisite algebra & functions [AI-Inferred]",
        provenance: "AI INTERPRETATION",
      });
    }
    if (calc && stats) {
      edges.push({
        from: `course-${calc.id}`,
        to: `course-${stats.id}`,
        label: "integration underpins continuous PDFs [AI-Inferred]",
        provenance: "AI INTERPRETATION",
      });
    }

    return NextResponse.json({
      configured: true,
      nodes,
      edges,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to build knowledge graph" },
      { status: 502 }
    );
  }
}
