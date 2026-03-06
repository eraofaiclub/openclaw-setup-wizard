"use client";

import { useMemo, useState } from "react";

type SetupData = {
  ownerName: string;
  businessName: string;
  timezone: string;
  channel: "telegram" | "discord" | "whatsapp";
  model: string;
  backupModel: string;
  useSearxng: boolean;
  useN8n: boolean;
  useGithub: boolean;
  useVercel: boolean;
  riskMode: "strict" | "balanced";
};

const initialData: SetupData = {
  ownerName: "",
  businessName: "",
  timezone: "Asia/Kolkata",
  channel: "telegram",
  model: "openrouter/minimax/minimax-m2.5",
  backupModel: "openrouter/anthropic/claude-haiku-4-5",
  useSearxng: true,
  useN8n: true,
  useGithub: true,
  useVercel: true,
  riskMode: "strict",
};

const steps = [
  "Business",
  "Channel",
  "Models",
  "Integrations",
  "Security",
  "Review",
];

export default function Home() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<SetupData>(initialData);
  const [copied, setCopied] = useState(false);

  const summary = useMemo(() => {
    const integrations = [
      data.useSearxng && "SearXNG",
      data.useN8n && "n8n",
      data.useGithub && "GitHub",
      data.useVercel && "Vercel",
    ]
      .filter(Boolean)
      .join(", ");

    const commands = [
      "openclaw gateway status",
      "openclaw status --deep",
      "openclaw security audit --deep",
      data.channel === "telegram"
        ? "openclaw channels status --probe"
        : `openclaw config set channels.${data.channel}.enabled true --json`,
      data.useSearxng
        ? "docker run -d --name searxng -p 127.0.0.1:8080:8080 --restart always searxng/searxng:latest"
        : "# Skip SearXNG",
      "openclaw cron list",
      "# Add morning report cron at 7:00 local",
    ];

    return {
      integrations,
      commands,
      json: JSON.stringify(data, null, 2),
    };
  }, [data]);

  const copy = async () => {
    await navigator.clipboard.writeText(summary.json);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold">OpenClaw Setup Wizard</h1>
          <p className="text-zinc-400">
            Plan a complete OpenClaw setup from business context to secure
            deployment.
          </p>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          {steps.map((s, i) => (
            <div
              key={s}
              className={`rounded-lg px-3 py-2 text-sm text-center border ${
                i === step
                  ? "bg-emerald-500/20 border-emerald-400"
                  : "bg-zinc-900 border-zinc-800"
              }`}
            >
              {i + 1}. {s}
            </div>
          ))}
        </div>

        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 space-y-4">
          {step === 0 && (
            <>
              <h2 className="text-xl font-semibold">Business Context</h2>
              <input
                className="w-full rounded-md bg-zinc-950 border border-zinc-700 px-3 py-2"
                placeholder="Owner name"
                value={data.ownerName}
                onChange={(e) =>
                  setData((d) => ({ ...d, ownerName: e.target.value }))
                }
              />
              <input
                className="w-full rounded-md bg-zinc-950 border border-zinc-700 px-3 py-2"
                placeholder="Business name"
                value={data.businessName}
                onChange={(e) =>
                  setData((d) => ({ ...d, businessName: e.target.value }))
                }
              />
              <input
                className="w-full rounded-md bg-zinc-950 border border-zinc-700 px-3 py-2"
                placeholder="Timezone"
                value={data.timezone}
                onChange={(e) =>
                  setData((d) => ({ ...d, timezone: e.target.value }))
                }
              />
            </>
          )}

          {step === 1 && (
            <>
              <h2 className="text-xl font-semibold">Primary Channel</h2>
              <select
                className="w-full rounded-md bg-zinc-950 border border-zinc-700 px-3 py-2"
                value={data.channel}
                onChange={(e) =>
                  setData((d) => ({
                    ...d,
                    channel: e.target.value as SetupData["channel"],
                  }))
                }
              >
                <option value="telegram">Telegram</option>
                <option value="discord">Discord</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="text-xl font-semibold">Model Routing</h2>
              <input
                className="w-full rounded-md bg-zinc-950 border border-zinc-700 px-3 py-2"
                value={data.model}
                onChange={(e) => setData((d) => ({ ...d, model: e.target.value }))}
                placeholder="Primary model"
              />
              <input
                className="w-full rounded-md bg-zinc-950 border border-zinc-700 px-3 py-2"
                value={data.backupModel}
                onChange={(e) =>
                  setData((d) => ({ ...d, backupModel: e.target.value }))
                }
                placeholder="Fallback model"
              />
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="text-xl font-semibold">Integrations</h2>
              {[
                ["useSearxng", "SearXNG web search"],
                ["useN8n", "n8n automations"],
                ["useGithub", "GitHub repo workflows"],
                ["useVercel", "Vercel deployments"],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={data[key as keyof SetupData] as boolean}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        [key]: e.target.checked,
                      }))
                    }
                  />
                  {label}
                </label>
              ))}
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="text-xl font-semibold">Security Mode</h2>
              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="risk"
                    checked={data.riskMode === "strict"}
                    onChange={() => setData((d) => ({ ...d, riskMode: "strict" }))}
                  />
                  Strict
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="risk"
                    checked={data.riskMode === "balanced"}
                    onChange={() =>
                      setData((d) => ({ ...d, riskMode: "balanced" }))
                    }
                  />
                  Balanced
                </label>
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <h2 className="text-xl font-semibold">Review & Runbook</h2>
              <p className="text-zinc-300 text-sm">
                Integrations: {summary.integrations || "None"}
              </p>
              <div className="rounded-md bg-zinc-950 border border-zinc-800 p-3 text-xs overflow-auto">
                <pre>{summary.json}</pre>
              </div>
              <button
                onClick={copy}
                className="rounded-md bg-emerald-500 text-black px-3 py-2 text-sm font-semibold"
              >
                {copied ? "Copied" : "Copy JSON"}
              </button>
              <div className="rounded-md bg-zinc-950 border border-zinc-800 p-3 text-xs overflow-auto">
                <pre>{summary.commands.join("\n")}</pre>
              </div>
            </>
          )}

          <div className="flex justify-between pt-2">
            <button
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="rounded-md border border-zinc-700 px-3 py-2 disabled:opacity-40"
            >
              Back
            </button>
            <button
              disabled={step === steps.length - 1}
              onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
              className="rounded-md bg-zinc-100 text-zinc-900 px-3 py-2 font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
