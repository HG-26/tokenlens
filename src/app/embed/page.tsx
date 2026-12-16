
"use client";

import { useState, useSyncExternalStore } from "react";
import EmbedWidget from "@/components/embed/EmbedWidget";

function subscribeToLocation(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getLocation() {
  return window.location.href;
}

function getServerLocation() {
  return "";
}

export default function EmbedPage() {
  const [showCode, setShowCode] = useState(false);

  const location = useSyncExternalStore(
    subscribeToLocation,
    getLocation,
    getServerLocation
  );

  const origin = location ? new URL(location).origin : "";
  const isEmbedded = location
    ? new URLSearchParams(new URL(location).search).get("widget") === "true"
    : false;

  const embedCode = `<iframe
  src="${origin}/embed?widget=true"
  width="100%"
  height="750"
  style="border:0; border-radius:12px;"
  title="TokenLens Cost Calculator"
  loading="lazy"
></iframe>`;

  return (
    <main>
      <EmbedWidget />

      {!isEmbedded && (
        <section className="mx-auto max-w-xl px-5 pb-8">
          <button
            onClick={() => setShowCode(!showCode)}
            className="w-full rounded-lg bg-cyan-500 px-4 py-3 font-semibold text-slate-950"
          >
            {showCode ? "Hide Embed Code" : "Get Embed Code"}
          </button>

          {showCode && (
            <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900 p-4">
              <pre className="overflow-x-auto whitespace-pre-wrap text-xs text-slate-200">
                {embedCode}
              </pre>

              <button
                onClick={() => navigator.clipboard.writeText(embedCode)}
                className="mt-3 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900"
              >
                Copy Code
              </button>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
