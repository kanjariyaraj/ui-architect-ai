'use client';

import { useMemo, useState } from 'react';
import { Copy, Check } from 'lucide-react';

const TASKS = ['landing page', 'SaaS dashboard', 'mobile app screen', 'e-commerce checkout', 'settings page', 'onboarding flow'];
const STYLES = ['minimal', 'premium', 'playful', 'brutalist', 'glassmorphism', 'bento grid'];

export default function Page() {
  const [task, setTask] = useState(TASKS[0]);
  const [style, setStyle] = useState(STYLES[0]);
  const [framework, setFramework] = useState('React + Tailwind CSS');
  const [accessible, setAccessible] = useState(true);
  const [copied, setCopied] = useState(false);

  const prompt = useMemo(() => {
    const lines = [
      `Design a ${style} ${task}.`,
      `Use ${framework} and a consistent 8px spacing system with a clear typographic hierarchy.`,
      'Include responsive behavior from 320px to desktop, and define loading, empty, and error states.',
    ];
    if (accessible) {
      lines.push(
        'Meet WCAG 2.2 AA: sufficient contrast, visible focus states, keyboard navigation, and semantic landmarks.'
      );
    }
    lines.push('Explain the key layout and accessibility decisions.');
    return lines.join('\n');
  }, [task, style, framework, accessible]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-col gap-8 pb-12">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Prompt Generator</h1>
        <p className="text-muted-foreground">
          Build a precise, accessible design prompt to use with any AI coding agent.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium">Task</span>
          <select
            value={task}
            onChange={(e) => setTask(e.target.value)}
            className="rounded-lg border border-border bg-secondary/50 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            {TASKS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium">Style</span>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="rounded-lg border border-border bg-secondary/50 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            {STYLES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium">Stack</span>
          <input
            value={framework}
            onChange={(e) => setFramework(e.target.value)}
            className="rounded-lg border border-border bg-secondary/50 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </label>

        <label className="flex items-center gap-3 self-end text-sm">
          <input
            type="checkbox"
            checked={accessible}
            onChange={(e) => setAccessible(e.target.checked)}
            className="h-4 w-4 rounded border-border"
          />
          Include accessibility requirements
        </label>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Generated prompt</h2>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-md bg-secondary px-3 py-1.5 text-sm font-medium hover:bg-secondary/80"
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre className="whitespace-pre-wrap font-mono text-sm text-muted-foreground">{prompt}</pre>
      </div>
      <div aria-live="polite" className="sr-only">
        {copied ? 'Prompt copied to clipboard.' : ''}
      </div>
    </div>
  );
}
