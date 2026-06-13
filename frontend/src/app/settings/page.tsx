"use client";

import { motion } from "framer-motion";

export default function Settings() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className="text-2xl font-bold text-zinc-100 mb-6">Settings</h1>
      <div className="space-y-6">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-zinc-200 mb-4">API Keys</h2>
          <p className="text-sm text-zinc-500">Settings will be implemented in Phase 4.</p>
        </div>
      </div>
    </motion.div>
  );
}
