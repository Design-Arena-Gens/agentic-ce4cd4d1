"use client";

import { useMemo, useState } from "react";

type Tone =
  | "Bold"
  | "Cinematic"
  | "Educational"
  | "Empowering"
  | "Playful"
  | "Story-Driven";

type Pillar =
  | "Product Demo"
  | "Behind the Scenes"
  | "Authority Builder"
  | "Lifestyle Story"
  | "Community Spotlight";

const tonePresets: Record<Tone, { hookStarter: string[]; cadence: string }> = {
  Bold: {
    hookStarter: [
      "Stop scrolling—",
      "If you're serious about results, watch this.",
      "This changes your next scroll.",
    ],
    cadence: "Short punchy sentences with confident verbs.",
  },
  Cinematic: {
    hookStarter: [
      "Imagine hitting upload and instantly trending.",
      "This shot sets the mood in seconds.",
      "Drop into the scene with me:",
    ],
    cadence: "Visual storytelling flow with dramatic pacing.",
  },
  Educational: {
    hookStarter: [
      "Here’s the formula:",
      "3 steps to nail this, every time.",
      "Watch how easy this becomes when you know the system.",
    ],
    cadence: "Clear instructional rhythm with tactical words.",
  },
  Empowering: {
    hookStarter: [
      "You deserve a feed that sells for you.",
      "Your next post can be the one that scales.",
      "This is how you launch with confidence.",
    ],
    cadence: "Affirming flow that points to transformation.",
  },
  Playful: {
    hookStarter: [
      "POV: your DMs after this goes live.",
      "Tell me you create binge-worthy Reels without telling me.",
      "We had way too much fun filming this:",
    ],
    cadence: "Animated storytelling with playful pacing.",
  },
  "Story-Driven": {
    hookStarter: [
      "60 seconds before this moment looked like:",
      "Here’s the behind-the-scenes play-by-play:",
      "I almost didn’t post this, but watch what happened…",
    ],
    cadence: "Narrative arc with tension-release beats.",
  },
};

const pillarObjectives: Record<Pillar, string[]> = {
  "Product Demo": [
    "Showcase a single irresistible product moment.",
    "Highlight one frictionless outcome your viewer craves.",
    "End with an urgent CTA and shoppable tag cue.",
  ],
  "Behind the Scenes": [
    "Make viewers feel like they sneaked past the velvet rope.",
    "Humanize your brand by narrating micro-moments.",
    "Invite followers to vote or react to what they saw.",
  ],
  "Authority Builder": [
    "Teach the insider move you wish everyone knew.",
    "Layer in a stat or metric to anchor credibility.",
    "Prompt a save or share action tied to the lesson.",
  ],
  "Lifestyle Story": [
    "Tie the product to an aspirational daily ritual.",
    "Feature sensory language and movement cues.",
    "Close with a CTA that keeps the story going.",
  ],
  "Community Spotlight": [
    "Start with your community member’s transformation.",
    "Let their voice lead, you become the guide.",
    "Invite those watching to raise their hand next.",
  ],
};

const trendingHashtags = {
  evergreen: [
    "#instagood",
    "#viralvideo",
    "#reelsinstagram",
    "#contentcreator",
    "#smallbusiness",
    "#digitalcreator",
  ],
  product: [
    "#productdrop",
    "#newarrival",
    "#shopnow",
    "#launched",
    "#brandlaunch",
    "#limitededition",
  ],
  lifestyle: [
    "#behindthescenes",
    "#creatorlife",
    "#dayinthelife",
    "#aesthetic",
    "#trendalert",
    "#outfitinspo",
  ],
  empowerment: [
    "#yougotthis",
    "#buildinpublic",
    "#glowup",
    "#mindsetshift",
    "#bossenergy",
  ],
};

const automationBlueprints = [
  {
    name: "Auto Upload Workflow",
    trigger: "Airtable new record tagged 'publish-ready'",
    actions: [
      "Generate caption + hashtags → Webhook to agent endpoint",
      "Upload final MP4 to Meta Graph queue",
      "Schedule Reel with auto-cover selection",
    ],
  },
  {
    name: "Creative QA Loop",
    trigger: "Notion task moved to 'Ready for Review'",
    actions: [
      "Render short preview + caption via agent",
      "Notify Slack channel for approvals",
      "Auto update Notion with scheduled slot + link",
    ],
  },
  {
    name: "Trend Hijack Pulse",
    trigger: "RSS mention of niche keyword",
    actions: [
      "Draft 15-second hook variations",
      "Suggest 3 campaign hashtags based on momentum",
      "Queue draft post with 'await approval' tag",
    ],
  },
];

const bestPostSlots = [
  { window: "Weekday Morning", times: ["09:12", "10:03", "10:48"] },
  { window: "Weekday Evening", times: ["18:27", "19:15", "20:02"] },
  { window: "Weekend Pop", times: ["11:05", "13:37", "16:04"] },
];

type AgentInput = {
  launchName: string;
  videoAngle: Pillar;
  tone: Tone;
  hookFocus: string;
  keywords: string;
  callToAction: string;
  anchorMetric: string;
  uploadDate: string;
};

type AgentOutput = {
  hook: string;
  shortCaption: string;
  longCaption: string;
  hashtags: string[];
  automationScore: number;
  guardrails: string[];
};

function splitKeywords(keywords: string) {
  return keywords
    .split(/[,#\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function dedupe<T>(values: T[]) {
  return Array.from(new Set(values));
}

function buildHashtags(input: AgentInput) {
  const primary = splitKeywords(input.keywords)
    .map((word) =>
      word.startsWith("#") ? word : `#${word.replace(/\s+/g, "")}`,
    )
    .map((tag) => tag.replace(/[^a-zA-Z0-9#]/g, "").toLowerCase());

  const extras = [
    ...trendingHashtags.evergreen.slice(0, 3),
    ...(input.videoAngle === "Lifestyle Story"
      ? trendingHashtags.lifestyle.slice(0, 3)
      : trendingHashtags.product.slice(0, 3)),
    ...(input.tone === "Empowering"
      ? trendingHashtags.empowerment.slice(0, 2)
      : trendingHashtags.evergreen.slice(3, 5)),
  ];

  const launchTagCore = input.launchName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
  const launchTag = launchTagCore ? `#${launchTagCore}` : "";

  const finalList = dedupe(
    [...primary, ...extras, launchTag]
      .filter((tag) => tag.length > 2)
      .slice(0, 18),
  );
  return finalList;
}

function craftCaptions(input: AgentInput, hashtags: string[]): AgentOutput {
  const preset = tonePresets[input.tone];
  const hook =
    preset.hookStarter[
      Math.floor(Math.random() * preset.hookStarter.length)
    ] + ` ${input.hookFocus.trim()}`;

  const pillarNotes = pillarObjectives[input.videoAngle];

  const bodySegments = [
    `🎬 ${pillarNotes[0]}`,
    `✨ ${pillarNotes[1]}`,
    `⚡ ${pillarNotes[2]}`,
  ];

  const shortCaption = `${hook} ${input.callToAction}`;

  const longCaption = [
    hook,
    "",
    bodySegments.join("\n"),
    "",
    `Data pulse: ${input.anchorMetric}.`,
    `CTA: ${input.callToAction}`,
    "",
    hashtags.slice(0, 8).join(" "),
  ].join("\n");

  const automationScore = Math.min(
    100,
    65 +
      pillarNotes.length * 4 +
      (input.callToAction.length > 40 ? 6 : 3) +
      (input.anchorMetric ? 8 : 0),
  );

  const guardrails = [
    "Verify sound licensing before auto-upload.",
    "Ensure captions stay under Instagram character limit (~2.2k).",
    "Always refresh hashtag mix weekly to avoid shadowbanning.",
    "Double-check auto-generated thumbnails for brand alignment.",
  ];

  return { hook, shortCaption, longCaption, hashtags, automationScore, guardrails };
}

function CopyButton({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch (error) {
      console.error("copy failed", error);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
    >
      {copied ? "Copied!" : `Copy ${label}`}
    </button>
  );
}

function SectionCard({
  title,
  children,
  accent,
}: {
  title: string;
  children: React.ReactNode;
  accent?: string;
}) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/60 p-6 shadow-[0_24px_60px_-18px_rgba(15,23,42,0.35)] backdrop-blur-sm dark:bg-black/60">
      <header className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          {title}
        </h2>
        {accent ? (
          <span className="rounded-full bg-slate-900/90 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white dark:bg-white/10">
            {accent}
          </span>
        ) : null}
      </header>
      <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
        {children}
      </div>
    </section>
  );
}

export default function Home() {
  const [input, setInput] = useState<AgentInput>({
    launchName: "Aurora Drop",
    videoAngle: "Behind the Scenes",
    tone: "Empowering",
    hookFocus: "first look at the drop that sold out our waitlist",
    keywords: "aurora hoodie, limited release, drop night energy",
    callToAction: "Tap the link in bio to join the early access list.",
    anchorMetric: "Waitlist 2,842 people deep—slots open for 72 hours.",
    uploadDate: new Date().toISOString().split("T")[0],
  });

  const hashtagList = useMemo(() => buildHashtags(input), [input]);
  const agentOutput = useMemo(
    () => craftCaptions(input, hashtagList),
    [input, hashtagList],
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-slate-950 to-violet-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(139,92,246,0.22),_transparent_45%),radial-gradient(circle_at_bottom,_rgba(14,165,233,0.18),_transparent_40%)]" />
      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-6 pb-16 pt-12 sm:px-10">
        <div className="flex flex-col gap-6 rounded-3xl border border-white/10 bg-white/10 p-8 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-200">
              Instagram Automation Agent
            </p>
            <h1 className="text-3xl font-semibold text-white sm:text-4xl">
              Launch every Reel with a done-for-you caption + hashtag system
            </h1>
            <p className="max-w-xl text-sm text-slate-200">
              Feed the agent your launch inputs, and it returns a hook, caption
              stack, hashtag cluster, and automation blueprint ready for Zapier,
              Make, or the Instagram Graph API.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 text-right">
            <span className="text-5xl font-semibold text-white">
              {agentOutput.automationScore}%
            </span>
            <span className="text-xs font-medium uppercase tracking-wide text-sky-200">
              Automation readiness score
            </span>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="space-y-6">
            <SectionCard title="Agent Inputs" accent="configure">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Launch Name
                  </span>
                  <input
                    className="w-full rounded-2xl border border-white/40 bg-white/90 px-4 py-2 text-sm text-slate-900 focus:border-sky-400 focus:outline-none"
                    value={input.launchName}
                    onChange={(event) =>
                      setInput((prev) => ({
                        ...prev,
                        launchName: event.target.value,
                      }))
                    }
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Upload Date
                  </span>
                  <input
                    type="date"
                    className="w-full rounded-2xl border border-white/40 bg-white/90 px-4 py-2 text-sm text-slate-900 focus:border-sky-400 focus:outline-none"
                    value={input.uploadDate}
                    onChange={(event) =>
                      setInput((prev) => ({
                        ...prev,
                        uploadDate: event.target.value,
                      }))
                    }
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Video Angle
                  </span>
                  <select
                    className="w-full rounded-2xl border border-white/40 bg-white/90 px-4 py-2 text-sm text-slate-900 focus:border-sky-400 focus:outline-none"
                    value={input.videoAngle}
                    onChange={(event) =>
                      setInput((prev) => ({
                        ...prev,
                        videoAngle: event.target.value as Pillar,
                      }))
                    }
                  >
                    {(Object.keys(pillarObjectives) as Pillar[]).map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Tone Profile
                  </span>
                  <select
                    className="w-full rounded-2xl border border-white/40 bg-white/90 px-4 py-2 text-sm text-slate-900 focus:border-sky-400 focus:outline-none"
                    value={input.tone}
                    onChange={(event) =>
                      setInput((prev) => ({
                        ...prev,
                        tone: event.target.value as Tone,
                      }))
                    }
                  >
                    {(Object.keys(tonePresets) as Tone[]).map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Hook Focus
                </span>
                <input
                  className="w-full rounded-2xl border border-white/40 bg-white/95 px-4 py-3 text-sm text-slate-900 focus:border-sky-400 focus:outline-none"
                  value={input.hookFocus}
                  onChange={(event) =>
                    setInput((prev) => ({
                      ...prev,
                      hookFocus: event.target.value,
                    }))
                  }
                  placeholder="e.g., the switch that boosts retention by 40%"
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Keywords & Pillar Tags
                </span>
                <textarea
                  className="min-h-[110px] w-full rounded-2xl border border-white/40 bg-white/95 px-4 py-3 text-sm text-slate-900 focus:border-sky-400 focus:outline-none"
                  value={input.keywords}
                  onChange={(event) =>
                    setInput((prev) => ({
                      ...prev,
                      keywords: event.target.value,
                    }))
                  }
                  placeholder="aurora hoodie, premium fleece, launch night, glow aesthetic"
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Anchor Metric or Proof
                </span>
                <input
                  className="w-full rounded-2xl border border-white/40 bg-white/95 px-4 py-3 text-sm text-slate-900 focus:border-sky-400 focus:outline-none"
                  value={input.anchorMetric}
                  onChange={(event) =>
                    setInput((prev) => ({
                      ...prev,
                      anchorMetric: event.target.value,
                    }))
                  }
                  placeholder="Avg view time 17.4s, 4.2x swipe rate"
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Call To Action
                </span>
                <textarea
                  className="min-h-[80px] w-full rounded-2xl border border-white/40 bg-white/95 px-4 py-3 text-sm text-slate-900 focus:border-sky-400 focus:outline-none"
                  value={input.callToAction}
                  onChange={(event) =>
                    setInput((prev) => ({
                      ...prev,
                      callToAction: event.target.value,
                    }))
                  }
                  placeholder="Drop a 🔥 if you're waiting for the drop."
                />
              </label>
            </SectionCard>

            <SectionCard title="Automation Timelines" accent="playbook">
              <div className="grid gap-4 md:grid-cols-3">
                {bestPostSlots.map((slot) => (
                  <div
                    key={slot.window}
                    className="rounded-2xl border border-white/20 bg-slate-900/70 p-4 text-white"
                  >
                    <p className="text-xs uppercase tracking-wide text-sky-300">
                      {slot.window}
                    </p>
                    <div className="mt-3 flex flex-col gap-1 text-sm font-semibold">
                      {slot.times.map((time) => (
                        <span key={time}>{time}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Times are localized to your ops dashboard; sync them to Meta
                Business Suite when the agent schedules new entries.
              </p>
            </SectionCard>
          </section>

          <section className="space-y-6">
            <SectionCard title="Agent Output" accent="ready">
              <article className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/70 p-4 text-white">
                <header className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-sky-300">
                      Reel Hook
                    </p>
                    <p className="mt-1 text-base font-semibold leading-tight">
                      {agentOutput.hook}
                    </p>
                  </div>
                  <CopyButton label="Hook" text={agentOutput.hook} />
                </header>
                <div className="grid gap-4 rounded-xl border border-white/10 bg-black/30 p-4">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-sky-300">
                      Short Caption
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm">
                      {agentOutput.shortCaption}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-sky-300">
                      Long Caption
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm">
                      {agentOutput.longCaption}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs uppercase tracking-wide text-sky-300">
                      Hashtag Stack
                    </p>
                    <CopyButton
                      label="Hashtags"
                      text={agentOutput.hashtags.join(" ")}
                    />
                  </div>
                  <p className="text-sm text-slate-200">
                    {agentOutput.hashtags.map((tag) => (
                      <span
                        key={tag}
                        className="mr-2 inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </p>
                </div>
                <div className="grid gap-2 text-xs text-slate-400 sm:grid-cols-2">
                  <div>
                    <p className="uppercase tracking-wide text-sky-300">Cadence</p>
                    <p>{tonePresets[input.tone].cadence}</p>
                  </div>
                  <div>
                    <p className="uppercase tracking-wide text-sky-300">
                      Validation Metric
                    </p>
                    <p>{input.anchorMetric || "Add metric to boost trust."}</p>
                  </div>
                </div>
              </article>
            </SectionCard>

            <SectionCard title="Automation Blueprints" accent="workflow">
              <div className="space-y-4">
                {automationBlueprints.map((flow) => (
                  <div
                    key={flow.name}
                    className="rounded-2xl border border-white/15 bg-slate-900/70 p-4 text-white"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-sm font-semibold">{flow.name}</h3>
                      <span className="text-[10px] uppercase tracking-widest text-sky-300">
                        Trigger: {flow.trigger}
                      </span>
                    </div>
                    <ul className="mt-3 space-y-2 text-xs text-slate-200">
                      {flow.actions.map((action) => (
                        <li key={action} className="flex gap-2">
                          <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-300" />
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Ship Checklist" accent="guardrails">
              <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-300">
                {agentOutput.guardrails.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </SectionCard>
          </section>
        </div>
      </main>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(56,189,248,0.18),transparent_45%),radial-gradient(circle_at_75%_55%,rgba(129,140,248,0.22),transparent_50%)]" />
    </div>
  );
}
