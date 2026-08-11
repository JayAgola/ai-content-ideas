"use client";
import { useState } from "react";

type Stage = "input" | "loading" | "email" | "results" | "done";

interface Idea {
  title: string;
  hook: string;
  format: string;
}

export default function LeadMagnet() {
  const [url, setUrl] = useState("");
  const [email, setEmail] = useState("");
  const [stage, setStage] = useState<Stage>("input");
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [error, setError] = useState("");
  const [businessName, setBusinessName] = useState("");

  async function handleGenerate() {
    if (!url.trim()) return;
    setStage("loading");
    setError("");
    try {
      const res = await fetch("/api/generate-ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setIdeas(data.ideas);
      setBusinessName(data.businessName || "");
      setStage("email"); // gate behind email
    } catch (err: any) {
      setError(err.message || "Something went wrong. Try a different URL.");
      setStage("input");
    }
  }

  async function handleEmailSubmit() {
    if (!email.trim() || !email.includes("@")) return;
    // Save email to your backend
    await fetch("/api/save-lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, url, businessName }),
    });
    setStage("results");
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-2xl">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">🤖</div>
          <h1 className="text-4xl font-bold mb-3">
            5 Content Ideas<br />
            <span className="text-violet-400">From Any Website</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Paste your website URL — AI generates 5 tailored content ideas in seconds.<br />
            Free. No signup required to see the ideas.
          </p>
        </div>

        {/* URL Input */}
        {stage === "input" && (
          <div className="bg-gray-900 rounded-2xl p-8">
            <label className="block text-sm text-gray-400 mb-2">Your website or blog URL</label>
            <input
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-4 text-white outline-none focus:border-violet-500 text-lg mb-4"
              placeholder="https://yourwebsite.com"
              value={url}
              onChange={e => setUrl(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleGenerate()}
            />
            <button
              onClick={handleGenerate}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-4 rounded-xl text-lg transition"
            >
              Generate My 5 Content Ideas →
            </button>
            {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
            <p className="text-gray-600 text-xs text-center mt-4">
              Works with any website, blog, landing page, or product page
            </p>
          </div>
        )}

        {/* Loading */}
        {stage === "loading" && (
          <div className="bg-gray-900 rounded-2xl p-8 text-center">
            <div className="text-5xl mb-4 animate-spin">⚙️</div>
            <p className="text-xl text-gray-200 mb-2">Reading your website...</p>
            <p className="text-gray-500">AI is analysing your content and generating ideas</p>
          </div>
        )}

        {/* Email gate */}
        {stage === "email" && (
          <div className="bg-gray-900 rounded-2xl p-8">
            <div className="text-center mb-6">
              <div className="text-4xl mb-3">🎯</div>
              <h2 className="text-2xl font-bold mb-2">Your 5 ideas are ready!</h2>
              <p className="text-gray-400">
                {businessName && `We analysed ${businessName} and found some great angles. `}
                Enter your email to see them — we'll also send them to you.
              </p>
            </div>
            <input
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-4 text-white outline-none focus:border-violet-500 text-lg mb-4"
              placeholder="your@email.com"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleEmailSubmit()}
            />
            <button
              onClick={handleEmailSubmit}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-4 rounded-xl text-lg transition"
            >
              Show Me My Content Ideas →
            </button>
            <p className="text-gray-600 text-xs text-center mt-3">
              No spam. Unsubscribe anytime.
            </p>
          </div>
        )}

        {/* Results */}
        {stage === "results" && ideas.length > 0 && (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold">Your 5 Content Ideas 🎉</h2>
              <p className="text-gray-400 mt-1">Based on {url}</p>
            </div>
            {ideas.map((idea, i) => (
              <div key={i} className="bg-gray-900 rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <span className="text-2xl font-black text-violet-400 font-mono">{String(i+1).padStart(2,"0")}</span>
                  <div>
                    <h3 className="text-white font-semibold text-lg mb-1">{idea.title}</h3>
                    <p className="text-gray-300 text-sm mb-2"><span className="text-violet-400">Hook:</span> {idea.hook}</p>
                    <span className="text-xs bg-gray-800 text-gray-400 px-2 py-1 rounded">{idea.format}</span>
                  </div>
                </div>
              </div>
            ))}
            <div className="bg-violet-900/30 border border-violet-700/30 rounded-xl p-6 text-center mt-6">
              <p className="text-violet-300 font-semibold mb-2">Want these ideas turned into actual videos automatically?</p>
              <p className="text-gray-400 text-sm mb-4">I build AI pipelines that take topics like these and produce narrated, animated videos — posted to YouTube automatically.</p>
              <a
                href="mailto:your@email.com?subject=AI Content Pipeline — Interested after lead magnet"
                className="bg-violet-600 hover:bg-violet-700 text-white font-semibold px-6 py-3 rounded-lg inline-block transition"
              >
                Book a Free 15-min Call →
              </a>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
