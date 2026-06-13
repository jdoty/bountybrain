"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { apiFetch } from "@/lib/api";
import type { Project } from "@/lib/types";

export default function ProjectDetail() {
  const params = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadProject();
  }, []);

  async function loadProject() {
    try {
      const data = await apiFetch<Project>(`/api/projects/${params.id}`);
      setProject(data);
      setNotes(data.notes);
    } catch {
      // will show not found
    } finally {
      setLoading(false);
    }
  }

  async function saveNotes() {
    await apiFetch(`/api/projects/${params.id}`, {
      method: "PATCH",
      body: JSON.stringify({ notes }),
    });
    setEditing(false);
    await loadProject();
  }

  async function handleExport() {
    const data = await apiFetch<object>(`/api/projects/${params.id}/export`);
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project?.name || "project"}.bountybrain.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-violet-500 border-r-transparent" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl text-zinc-300">Project not found</h2>
        <a href="/" className="text-violet-400 text-sm mt-2 inline-block">
          Back to projects
        </a>
      </div>
    );
  }

  const statusColor: Record<string, string> = {
    created: "bg-zinc-700 text-zinc-300",
    running: "bg-amber-900/50 text-amber-400",
    completed: "bg-emerald-900/50 text-emerald-400",
    error: "bg-red-900/50 text-red-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center gap-2 mb-6">
        <a href="/" className="text-zinc-500 hover:text-zinc-300 text-sm">
          Projects
        </a>
        <span className="text-zinc-700">/</span>
        <span className="text-zinc-300 text-sm">{project.name}</span>
      </div>

      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-zinc-100">{project.name}</h1>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[project.status] || statusColor.created}`}
            >
              {project.status}
            </span>
          </div>
          <p className="text-sm text-zinc-500 mt-1">{project.target_url}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm rounded-lg transition-colors"
          >
            Export
          </button>
          <button className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg transition-colors">
            Run Recon
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-zinc-200 mb-4">
              Target Info
            </h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-xs text-zinc-500 uppercase tracking-wider">
                  URL
                </dt>
                <dd className="text-zinc-300 text-sm mt-1">
                  {project.target_url}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500 uppercase tracking-wider">
                  Out of Scope
                </dt>
                <dd className="mt-1">
                  {project.out_of_scope.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {project.out_of_scope.map((host) => (
                        <span
                          key={host}
                          className="px-2 py-1 bg-red-900/30 text-red-400 text-xs rounded-md"
                        >
                          {host}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-zinc-600 text-sm">None specified</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500 uppercase tracking-wider">
                  Created
                </dt>
                <dd className="text-zinc-300 text-sm mt-1">
                  {new Date(project.created_at).toLocaleString()}
                </dd>
              </div>
            </dl>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-zinc-200 mb-4">
              Pipeline Status
            </h2>
            <p className="text-zinc-500 text-sm">
              Run recon to see pipeline progress here.
            </p>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-zinc-200 mb-4">
              AI Triage
            </h2>
            <p className="text-zinc-500 text-sm">
              Analysis results will appear here after recon completes.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-zinc-200">Notes</h2>
              <button
                onClick={() => (editing ? saveNotes() : setEditing(true))}
                className="text-xs text-violet-400 hover:text-violet-300"
              >
                {editing ? "Save" : "Edit"}
              </button>
            </div>
            {editing ? (
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full h-32 px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                placeholder="Add notes about this engagement..."
              />
            ) : (
              <p className="text-zinc-400 text-sm whitespace-pre-wrap">
                {project.notes || "No notes yet."}
              </p>
            )}
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-zinc-200 mb-4">
              HackerOne
            </h2>
            <p className="text-zinc-500 text-sm">
              Connect HackerOne in Settings to see program details.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
