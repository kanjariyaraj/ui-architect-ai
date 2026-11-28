'use client';

import { useState } from 'react';
import { getRecommendations } from '@/actions/recommend';
import type { RecommendationStack, RecommendationResult } from '@ui-architect/core';
import { Sparkles, ArrowRight, Layers, Palette, Zap, Code, Type } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<RecommendationStack | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    setCopied(false);
    try {
      const res = await getRecommendations(prompt);
      setResults(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!results) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(results, null, 2));
      setCopied(true);
    } catch {
      setError('Could not copy to clipboard.');
    }
  };

  return (
    <div className="flex flex-col gap-12 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-secondary/50 to-background border border-border p-12 text-center flex flex-col items-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-500/10 via-background to-background"></div>
        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-medium mb-4">
            <Sparkles className="w-3 h-3" />
            UI Architect AI v2.0 is live
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight lg:text-6xl">
            Design <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-600">Intelligence</span> Stack
          </h1>
          <p className="text-lg text-muted-foreground">
            From idea to a world-class, production-ready design stack in seconds. Powered by our multi-agent intelligence system.
          </p>
          
          <form onSubmit={handleSubmit} className="relative mt-8 max-w-xl mx-auto" role="search">
            <label htmlFor="design-prompt" className="sr-only">
              Describe your design needs
            </label>
            <input
              id="design-prompt"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Create a premium SaaS dashboard with Tailwind and animations..."
              className="w-full px-6 py-4 rounded-xl bg-secondary/50 border border-border focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-foreground placeholder:text-muted-foreground shadow-sm text-lg"
            />
            <button 
              type="submit"
              disabled={loading || !prompt.trim()}
              className="absolute right-2 top-2 bottom-2 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? 'Thinking...' : (
                <>Generate <ArrowRight className="w-4 h-4" aria-hidden="true" /></>
              )}
            </button>
          </form>
          <div aria-live="polite" className="min-h-5 text-sm">
            {error && <span className="text-red-400">{error}</span>}
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs text-muted-foreground">
            <span>Popular:</span>
            <button type="button" onClick={() => setPrompt("Minimalist developer portfolio")} className="hover:text-foreground underline decoration-dashed underline-offset-4">Developer Portfolio</button>
            <button type="button" onClick={() => setPrompt("Bento grid analytics dashboard")} className="hover:text-foreground underline decoration-dashed underline-offset-4">Bento Dashboard</button>
            <button type="button" onClick={() => setPrompt("High conversion ecommerce landing page")} className="hover:text-foreground underline decoration-dashed underline-offset-4">E-commerce</button>
          </div>
        </div>
      </section>

      {/* Results Section */}
      <AnimatePresence>
        {results && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-12"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Your Recommended Stack</h2>
              <button
                type="button"
                onClick={handleCopy}
                className="text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
              >
                {copied ? 'Copied!' : 'Copy stack as JSON'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Components */}
              <CategoryCard 
                title="Components" 
                icon={<Layers className="w-5 h-5 text-indigo-400" />} 
                items={results.components} 
              />
              {/* Animations */}
              <CategoryCard 
                title="Animations" 
                icon={<Zap className="w-5 h-5 text-amber-400" />} 
                items={results.animations} 
              />
              {/* Colors */}
              <CategoryCard 
                title="Colors & Palettes" 
                icon={<Palette className="w-5 h-5 text-emerald-400" />} 
                items={results.colors} 
              />
              {/* Typography */}
              <CategoryCard 
                title="Typography" 
                icon={<Type className="w-5 h-5 text-rose-400" />} 
                items={results.typography} 
              />
              {/* Icons */}
              <CategoryCard 
                title="Icons" 
                icon={<Code className="w-5 h-5 text-cyan-400" />} 
                items={results.icons} 
              />
              {/* Mobile UI */}
              <CategoryCard 
                title="Mobile UI" 
                icon={<Sparkles className="w-5 h-5 text-fuchsia-400" />} 
                items={results.mobileUI} 
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CategoryCard({ title, icon, items }: { title: string, icon: React.ReactNode, items: RecommendationResult[] }) {
  if (!items || items.length === 0) return null;
  
  return (
    <div className="rounded-xl border border-border bg-card p-6 flex flex-col gap-4">
      <div className="flex items-center gap-3 border-b border-border pb-4">
        <div className="p-2 bg-secondary rounded-lg">
          {icon}
        </div>
        <h3 className="font-semibold text-lg">{title}</h3>
      </div>
      <div className="flex flex-col gap-3">
        {items.slice(0, 3).map((item, idx) => (
          <a 
            key={idx} 
            href={item.url} 
            target="_blank" 
            rel="noreferrer"
            className="group block p-3 rounded-lg hover:bg-secondary/50 transition-colors border border-transparent hover:border-border"
          >
            <div className="flex justify-between items-start">
              <span className="font-medium text-sm group-hover:text-blue-400 transition-colors">{item.name}</span>
              <span className="text-[10px] font-mono text-muted-foreground bg-secondary px-2 py-0.5 rounded-full border border-border">Score: {item.score}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
