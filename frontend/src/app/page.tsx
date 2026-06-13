"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { apiFetch } from "@/lib/api";
import type { Project } from "@/lib/types";

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", target_url: "", out_of_scope: "" });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      const data = await apiFetch<Project[]>("/api/projects");
      setProjects(data);
    } catch {
      // API not available yet
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const oos = form.out_of_scope
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await apiFetch("/api/projects", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          target_url: form.target_url,
          out_of_scope: oos,
        }),
      });
      setForm({ name: "", target_url: "", out_of_scope: "" });
      setShowCreate(false);
      await loadProjects();
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    await apiFetch(`/api/projects/${id}`, { method: "DELETE" });
    await loadProjects();
  }

  const statusColor: Record<string, string> = {
    created: "bg-zinc-700 text-zinc-300",
    running: "bg-amber-900/50 text-amber-400",
    completed: "bg-emerald-900/50 text-emerald-400",
    error: "bg-red-900/50 text-red-400",
  };

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-zinc-100">Projects</h1>
            <p className="text-sm text-zinc-500 mt-1">
              Manage your bug bounty engagements
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            New Project
          </button>
        </div>

        <AnimatePresence>
          {showCreate && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <form
                onSubmit={handleCreate}
                className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 space-y-4"
              >
                <h2 className="text-lg font-semibold text-zinc-200">
                  New Project
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-400 mb-1">
                      Project Name
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                      placeholder="my-bounty-project"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-400 mb-1">
                      Target URL
                    </label>
                    <input
                      type="text"
                      required
                      value={form.target_url}
                      onChange={(e) =>
                        setForm({ ...form, target_url: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                      placeholder="https://example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-zinc-400 mb-1">
                    Out-of-Scope (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.out_of_scope}
                    onChange={(e) =>
                      setForm({ ...form, out_of_scope: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    placeholder="internal.example.com, staging.example.com"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    {creating ? "Creating..." : "Create Project"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm font-medium rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-violet-500 border-r-transparent" />
            <p className="text-zinc-500 text-sm mt-3">Loading projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="border border-dashed border-zinc-700 rounded-xl p-12 text-center">
            <div className="text-4xl mb-4">&#128270;</div>
            <h3 className="text-zinc-300 font-medium mb-2">No projects yet</h3>
            <p className="text-zinc-500 text-sm mb-6">
              Create a project to start your recon pipeline
            </p>
            <button
              onClick={() => setShowCreate(true)}
              className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Create your first project
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <a
                  href={`/projects/${project.id}`}
                  className="block bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <h3 className="text-zinc-100 font-medium group-hover:text-violet-400 transition-colors truncate">
                          {project.name}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[project.status] || statusColor.created}`}
                        >
                          {project.status}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-500 mt-1 truncate">
                        {project.target_url}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 ml-4">
                      <span className="text-xs text-zinc-600">
                        {new Date(project.created_at).toLocaleDateString()}
                      </span>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleDelete(project.id);
                        }}
                        className="text-zinc-600 hover:text-red-400 transition-colors p-1"
                        title="Delete project"
                      >
                        &#10005;
                      </button>
                    </div>
                  </div>
                </a>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
