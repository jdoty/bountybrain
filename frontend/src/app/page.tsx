"use client";

import { motion } from "framer-motion";

export default function Home() {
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
          <button className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg transition-colors">
            New Project
          </button>
        </div>

        <div className="border border-dashed border-zinc-700 rounded-xl p-12 text-center">
          <div className="text-4xl mb-4">&#128270;</div>
          <h3 className="text-zinc-300 font-medium mb-2">No projects yet</h3>
          <p className="text-zinc-500 text-sm mb-6">
            Create a project to start your recon pipeline
          </p>
          <button className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg transition-colors">
            Create your first project
          </button>
        </div>
      </motion.div>
    </div>
  );
}
