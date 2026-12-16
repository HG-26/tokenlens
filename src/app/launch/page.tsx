"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";

function subscribeToLocation(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getSiteUrl() {
  return window.location.origin;
}

function getServerSiteUrl() {
  return "https://your-domain.com";
}

export default function LaunchPage() {
  const [copied, setCopied] = useState("");

  const siteUrl = useSyncExternalStore(
    subscribeToLocation,
    getSiteUrl,
    getServerSiteUrl
  );

  const launchContent = [
    {
      id: "x",
      title: "X / Twitter Thread",
      description: "A short thread introducing TokenLens.",
      content: `🚀 Introducing TokenLens — a tool to understand and optimize your LLM API costs.

AI applications can become expensive as usage grows. But are you always using the most cost-effective models?

TokenLens helps you analyze your workloads and discover potential savings.

Here's what it offers 🧵

1/ Import your LLM usage data through CSV or enter workloads manually.

2/ Compare estimated costs across models and explore more cost-effective alternatives.

3/ Get optimization insights for model routing, caching and batching.

4/ Use the embeddable cost calculator on your own website.

The goal: make LLM cost optimization easier to understand and act on.

Try TokenLens: ${siteUrl}

Feedback and suggestions are welcome!`,
    },
    {
      id: "linkedin",
      title: "LinkedIn Launch Post",
      description: "A professional product announcement.",
      content: `🚀 Excited to introduce TokenLens — an LLM Cost Optimization tool!

As AI applications scale, managing API costs becomes increasingly important. Choosing the right model and understanding usage patterns can make a real difference.

That's why I built TokenLens.

With TokenLens, you can:

• Analyze your LLM workloads and estimate monthly API costs.
• Import usage data through CSV files.
• Compare current costs with optimized alternatives.
• Explore optimization opportunities such as model routing, caching and batching.
• Embed a simple LLM cost calculator into your own website.

My goal was to build a practical tool that makes LLM cost optimization easier to understand.

Building TokenLens has also been a great learning experience in Next.js, TypeScript, API development and working with LLM pricing data.

Check it out: ${siteUrl}

I'd love to hear your feedback and suggestions!

#BuildInPublic #AI #LLM #NextJS #WebDevelopment #ArtificialIntelligence`,
    },
    {
      id: "blog",
      title: "Short Blog Post",
      description: "A product introduction for your website or blog.",
      content: `# Introducing TokenLens: Understand and Optimize Your LLM Costs

Large Language Models are becoming an important part of modern applications. But as usage increases, so can API costs.

Understanding where that money goes — and whether a more cost-effective setup is possible — is not always straightforward.

That's where TokenLens comes in.

## What is TokenLens?

TokenLens is an LLM cost optimization tool designed to help developers analyze their AI workloads, estimate API expenses and explore potential cost savings.

## What can you do with it?

**1. Analyze your workloads**

Enter workload details manually or import usage data using CSV files.

**2. Estimate and compare costs**

Understand your estimated monthly API spending and compare it with an optimized alternative.

**3. Explore optimization opportunities**

Discover potential improvements through model routing, caching and batching recommendations.

**4. Embed the calculator**

Use the TokenLens calculator on your own website through a simple iframe embed.

## Why I built it

I wanted to build a practical project that brings together AI infrastructure, API pricing, optimization logic and modern web development.

TokenLens is my attempt to make LLM cost analysis more accessible and actionable.

## Try TokenLens

Explore the tool here: ${siteUrl}

Feedback and suggestions are always welcome.`,
    },
  ];

  async function handleCopy(id: string, content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(id);
      window.setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("");
      alert("Unable to copy. Please copy the text manually.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10">
          <Link
            href="/"
            className="text-sm text-cyan-400 hover:text-cyan-300"
          >
            ← Back to TokenLens
          </Link>

          <p className="mt-8 text-sm font-semibold tracking-widest text-cyan-400">
            TOKENLENS
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Launch your product
          </h1>

          <p className="mt-3 max-w-2xl text-slate-400">
            Ready-to-publish announcements for sharing TokenLens with
            the developer community.
          </p>
        </header>

        <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">
            Website URL used in your drafts
          </p>
          <p className="mt-1 break-all font-medium text-cyan-400">
            {siteUrl}
          </p>
        </div>

        <div className="space-y-6">
          {launchContent.map((item) => (
            <section
              key={item.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">{item.title}</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {item.description}
                  </p>
                </div>

                <button
                  onClick={() => handleCopy(item.id, item.content)}
                  className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  {copied === item.id ? "Copied!" : "Copy"}
                </button>
              </div>

              <pre className="mt-5 max-h-[450px] overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-slate-800 bg-slate-950 p-4 text-sm leading-7 text-slate-300">
                {item.content}
              </pre>
            </section>
          ))}
        </div>

        <footer className="mt-10 border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
          Built with TokenLens · Understand and optimize your LLM costs.
        </footer>
      </div>
    </main>
  );
}