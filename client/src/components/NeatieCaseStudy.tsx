import type { ReactNode } from "react";
import { ArrowDown, ArrowLeftRight, PanelTop, RotateCcw, Server, Volume2 } from "lucide-react";

function DiagramNode({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-card px-4 py-3">
      <p className="font-display text-sm font-bold">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}

function DiagramArrow({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-2 py-2 text-xs text-muted-foreground">
      <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

const workflow = [
  ["Define the spec", "I set the expected behavior, constraints, and acceptance criteria."],
  ["Review the plan", "The agent investigates the codebase and proposes an approach. I decide how to proceed."],
  ["Implement and test", "The agent implements the change and runs focused checks."],
  ["Review the evidence", "I compare the result with the spec using device tests, screenshots, and logs."],
];

export function NeatieCaseStudy() {
  return (
    <div className="mt-14 space-y-14 border-t border-border pt-10 sm:mt-16 sm:space-y-16">
      <section aria-labelledby="neatie-architecture" className="space-y-4">
        <h2 id="neatie-architecture" className="text-2xl font-bold">How Neatie works</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          The background worker prepares personalized mixes ahead of time. FastAPI can serve a ready
          Home feed from SQLite while the worker gathers and verifies candidates for future mixes.
        </p>

        <figure aria-label="Neatie system architecture" className="rounded-xl border border-border bg-secondary/20 p-4 sm:p-6">
          <div className="mx-auto max-w-3xl">
            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
              <DiagramNode title="Flutter web client">Home, Search, Library, and Player</DiagramNode>
              <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Account sync</span>
              </div>
              <DiagramNode title="Supabase">Sign-in, likes, and cloud playlists</DiagramNode>
            </div>
            <DiagramArrow>Search, Home, and playback requests</DiagramArrow>
            <DiagramNode title="FastAPI">Serves prepared recommendations and resolves audio for playback.</DiagramNode>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              <div>
                <DiagramArrow>Queues Home preparation</DiagramArrow>
                <DiagramNode title="Recommendation worker">Builds mixes using YouTube Music, Last.fm, and listening history.</DiagramNode>
                <DiagramArrow>Saves verified tracks and ready mixes</DiagramArrow>
                <DiagramNode title="SQLite">FastAPI reads prepared feeds from this store.</DiagramNode>
              </div>
              <div>
                <DiagramArrow>Resolves a playback request</DiagramArrow>
                <div className="grid gap-2">
                  <DiagramNode title="Cloudflare R2">Serves cached audio when a verified copy exists.</DiagramNode>
                  <DiagramNode title="YouTube Music / YouTube">Supplies catalog data and resolves uncached audio.</DiagramNode>
                </div>
              </div>
            </div>
          </div>
        </figure>
      </section>

      <section aria-labelledby="neatie-workflow" className="space-y-4">
        <h2 id="neatie-workflow" className="text-2xl font-bold">How I built Neatie with AI agents</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          I use a human-in-the-loop workflow across the web client, recommendations, and production fixes.
          I decide what gets released based on the spec and the evidence from testing.
        </p>

        <figure aria-label="Human-in-the-loop development workflow" className="rounded-xl border border-border bg-secondary/20 p-4 sm:p-6">
          <ol className="grid gap-3 sm:grid-cols-2">
            {workflow.map(([title, description], index) => (
              <li key={title} className="flex gap-3 rounded-lg border border-border bg-card p-4">
                <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold">
                  {index + 1}
                </span>
                <div>
                  <p className="font-display text-sm font-bold">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
                </div>
              </li>
            ))}
          </ol>
          <DiagramArrow>Decide after review</DiagramArrow>
          <div className="grid gap-2 sm:grid-cols-2">
            <DiagramNode title="Meets the spec">Approve deployment and check the live build.</DiagramNode>
            <DiagramNode title="Needs work">
              Refine the spec and retest. Roll back if a release introduces a regression.
              <span className="mt-2 flex items-center gap-1 font-medium text-foreground">
                <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
                Return to the spec or plan
              </span>
            </DiagramNode>
          </div>
        </figure>
      </section>

      <section aria-labelledby="neatie-cases" className="space-y-5">
        <h2 id="neatie-cases" className="text-2xl font-bold">The workflow in practice</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          These examples show how I reviewed agent output across interface design, recommendations, and production reliability.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          <article className="rounded-xl border border-border bg-card p-5">
            <PanelTop className="mb-3 h-5 w-5" aria-hidden="true" />
            <h3 className="text-base font-bold">Listening Room and Vinyl</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              I compared the deployed player with the design draft and flagged Vinyl opening as a separate
              overlay. I specified an integrated Now Playing view and checked how the queue and lyrics fit
              into the mobile navigation.
            </p>
          </article>
          <article className="rounded-xl border border-border bg-card p-5">
            <Server className="mb-3 h-5 w-5" aria-hidden="true" />
            <h3 className="text-base font-bold">Personalized Home</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              I specified that Your Rotation should reuse prepared mixes across visits and give smaller listening
              interests a chance to earn a card. For Familiar, I challenged a metal-only comparison and asked for
              a pop replay on the same profile. Previously played recommendations rose from 6 to 22 out of 24
              in that test.
            </p>
          </article>
          <article className="rounded-xl border border-border bg-card p-5">
            <Volume2 className="mb-3 h-5 w-5" aria-hidden="true" />
            <h3 className="text-base font-bold">Playback rollback</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Some songs failed to find playable audio after a latency patch. I reproduced the issue on
              phones, supplied playback logs, and directed a rollback. Before the follow-up change,
              I asked for evidence from both the primary audio request and its fallback.
            </p>
          </article>
        </div>
        <figure className="pt-3">
          <a href="/projects/neatie-rotation.png" target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-border">
            <img
              src="/projects/neatie-rotation.png"
              alt="Neatie Home showing listening-based song suggestions and the Your Rotation mix shelf"
              loading="lazy"
              width={1862}
              height={940}
              className="w-full h-auto"
            />
          </a>
          <figcaption className="mt-3 text-sm text-muted-foreground">
            Your Rotation alongside listening-based suggestions and public chart mixes.
          </figcaption>
        </figure>
      </section>
    </div>
  );
}
