"use client";

import { useEffect, useState } from "react";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";

interface GraphNode {
  id: string;
  label: string;
  type: string;
  courseId?: number;
  provenance: "OFFICIAL SOURCE" | "AI INTERPRETATION";
}

interface GraphEdge {
  from: string;
  to: string;
  label: string;
  provenance: "OFFICIAL SOURCE" | "AI INTERPRETATION";
}

export default function KnowledgeGraphPage() {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("all");

  useEffect(() => {
    fetch("/api/knowledge-graph")
      .then((r) => r.json())
      .then((d) => {
        setNodes(d.nodes ?? []);
        setEdges(d.edges ?? []);
      });
  }, []);

  const courseNodes = nodes.filter((n) => n.type === "course");
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const visibleEdges = edges.filter((e) => {
    if (selectedCourseId === "all") return true;
    const cid = Number(selectedCourseId);
    const fromNode = nodeMap.get(e.from);
    const toNode = nodeMap.get(e.to);
    return fromNode?.courseId === cid || toNode?.courseId === cid;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Knowledge Graph</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Course-to-topic structure from Moodle paired with explicitly labelled AI-inferred prerequisite bridges
          </p>
        </div>
        <select
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          className="px-2.5 py-1.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] max-w-xs"
        >
          <option value="all">All Enrolled Courses ({courseNodes.length})</option>
          {courseNodes.map((c) => (
            <option key={c.id} value={String(c.courseId)}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div className="surface rounded p-4 space-y-2">
        <div className="text-xs text-[var(--text-muted)] mb-2">
          Showing {visibleEdges.length} relationships across {nodes.length} nodes
        </div>
        {visibleEdges.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            No graph relationships available. Connect Moodle in Settings to populate course nodes.
          </p>
        ) : (
          <div className="space-y-2 text-xs">
            {visibleEdges.map((e, idx) => (
              <div
                key={idx}
                className="subtle-surface rounded p-2.5 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium">{nodeMap.get(e.from)?.label ?? e.from}</span>
                  <span className="text-[var(--text-muted)]">→ [{e.label}] →</span>
                  <span className="font-medium">{nodeMap.get(e.to)?.label ?? e.to}</span>
                </div>
                <ProvenanceBadge type={e.provenance} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
