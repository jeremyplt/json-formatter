"use client";

import { useState } from "react";

export default function Home() {
  const [input, setInput] = useState('{"name":"Jeremy","projects":["shinobi","selfmadetheme"],"stats":{"users":250000,"rating":4.8},"active":true}');
  const [indent, setIndent] = useState(2);
  const [copied, setCopied] = useState(false);

  let formatted = "";
  let error = "";
  let parsed: any = null;
  let stats = { keys: 0, depth: 0, size: 0, type: "" };

  try {
    parsed = JSON.parse(input);
    formatted = JSON.stringify(parsed, null, indent);
    stats.size = new Blob([input]).size;
    stats.type = Array.isArray(parsed) ? "Array" : typeof parsed;

    // Count keys and depth
    const countKeys = (obj: any, depth = 0): { keys: number; maxDepth: number } => {
      if (typeof obj !== "object" || obj === null) return { keys: 0, maxDepth: depth };
      const entries = Object.entries(obj);
      let total = entries.length;
      let maxD = depth + 1;
      for (const [, v] of entries) {
        const sub = countKeys(v, depth + 1);
        total += sub.keys;
        maxD = Math.max(maxD, sub.maxDepth);
      }
      return { keys: total, maxDepth: maxD };
    };
    const c = countKeys(parsed);
    stats.keys = c.keys;
    stats.depth = c.maxDepth;
  } catch (err: any) {
    error = err.message;
  }

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const minify = () => { if (parsed) setInput(JSON.stringify(parsed)); };
  const prettify = () => { if (parsed) setInput(JSON.stringify(parsed, null, indent)); };

  // Syntax highlight
  const highlight = (json: string) => {
    return json
      .replace(/("(?:[^"\\]|\\.)*")\s*:/g, '<span class="text-purple-400">$1</span>:')
      .replace(/:\s*("(?:[^"\\]|\\.)*")/g, ': <span class="text-green-400">$1</span>')
      .replace(/:\s*(\d+\.?\d*)/g, ': <span class="text-yellow-400">$1</span>')
      .replace(/:\s*(true|false)/g, ': <span class="text-blue-400">$1</span>')
      .replace(/:\s*(null)/g, ': <span class="text-red-400">$1</span>');
  };

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">JSON Formatter</h1>
          <div className="flex gap-2">
            <button onClick={minify} className="px-3 py-1.5 bg-white/10 dark:bg-gray-800 rounded-lg text-sm border border-gray-200 dark:border-gray-700">Minify</button>
            <button onClick={prettify} className="px-3 py-1.5 bg-white/10 dark:bg-gray-800 rounded-lg text-sm border border-gray-200 dark:border-gray-700">Prettify</button>
            <select value={indent} onChange={(e) => setIndent(parseInt(e.target.value))} className="rounded-lg border px-3 py-1.5 text-sm dark:bg-gray-800">
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
              <option value={8}>Tab (8)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Input */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-sm font-semibold">Input</h2>
              <button onClick={() => setInput("")} className="text-xs text-gray-400">Clear</button>
            </div>
            <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={20}
              className={`w-full rounded-xl border p-4 font-mono text-sm dark:bg-gray-900 ${error ? "border-red-500" : "border-gray-200 dark:border-gray-800"}`}
              placeholder="Paste JSON here..." />
            {error && <p className="text-red-500 text-sm mt-2">❌ {error}</p>}
          </div>

          {/* Output */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-sm font-semibold">Formatted</h2>
              <button onClick={() => copy(formatted)}
                className={`text-xs px-3 py-1 rounded ${copied ? "bg-green-600 text-white" : "bg-blue-600 text-white"}`}>
                {copied ? "✓ Copied" : "Copy"}
              </button>
            </div>
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-900 p-4 font-mono text-sm overflow-auto max-h-[500px]">
              <pre className="text-gray-300" dangerouslySetInnerHTML={{ __html: formatted ? highlight(formatted) : '<span class="text-gray-600">Invalid JSON</span>' }} />
            </div>
          </div>
        </div>

        {/* Stats */}
        {parsed && (
          <div className="flex gap-6 bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="text-center"><p className="text-lg font-bold">{stats.type}</p><p className="text-xs text-gray-400">Type</p></div>
            <div className="text-center"><p className="text-lg font-bold">{stats.keys}</p><p className="text-xs text-gray-400">Keys</p></div>
            <div className="text-center"><p className="text-lg font-bold">{stats.depth}</p><p className="text-xs text-gray-400">Depth</p></div>
            <div className="text-center"><p className="text-lg font-bold">{stats.size}B</p><p className="text-xs text-gray-400">Size</p></div>
            <div className="text-center"><p className="text-lg font-bold">{formatted.length}B</p><p className="text-xs text-gray-400">Formatted</p></div>
          </div>
        )}
      </div>
    </main>
  );
}
