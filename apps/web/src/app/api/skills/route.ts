import { NextResponse } from "next/server";
import { listStudySkills } from "@/lib/skills-registry";

export async function GET() {
  const skills = listStudySkills();
  return NextResponse.json({
    count: skills.length,
    skills,
  });
}
