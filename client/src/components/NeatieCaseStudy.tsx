import type { ReactNode } from "react";
import { ArrowDown, ArrowLeftRight, ArrowRight, RotateCcw } from "lucide-react";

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

const playbackFlow = [
  {
    title: "Prepare upcoming tracks",
    exchanges: [
      ["Player", "FastAPI", "POST /prepare_session"],
      ["FastAPI", "R2", "Check for cached audio"],
      ["FastAPI", "Player", "Return a prepared link when available"],
    ],
  },
  {
    title: "Prepared cache hit",
    exchanges: [
      ["Player", "R2", "GET audio byte range"],
      ["R2", "Player", "Return audio bytes"],
    ],
  },
  {
    title: "Cache hit resolved at Play",
    exchanges: [
      ["Player", "FastAPI", "GET /playback/stream/{id}"],
      ["FastAPI", "Player", "Redirect to R2"],
      ["Player", "R2", "GET audio byte range"],
      ["R2", "Player", "Return audio bytes"],
    ],
  },
  {
    title: "Uncached audio",
    exchanges: [
      ["Player", "FastAPI", "GET /playback/stream/{id}"],
      ["FastAPI", "Audio provider", "Resolve audio using prepared player script"],
      ["Audio provider", "FastAPI", "Return playable source"],
      ["FastAPI", "Player", "Stream audio bytes"],
    ],
  },
] as const;

const homeFlow = [
  {
    title: "On the Home request",
    exchanges: [
      ["Flutter app", "FastAPI", "POST /recommend"],
      ["FastAPI", "SQLite", "Read the active or ready Home edition"],
      ["SQLite", "FastAPI", "Return prepared rows and mixes"],
      ["FastAPI", "Flutter app", "Return the Home feed"],
    ],
  },
  {
    title: "In the background when the reserve runs low",
    exchanges: [
      ["FastAPI", "SQLite", "Schedule a deduplicated job"],
      ["Worker", "SQLite", "Claim the job with a renewable lease"],
      ["Worker", "Catalog providers", "Fetch missing candidates within limits"],
      ["Catalog providers", "Worker", "Return tracks and metadata"],
      ["Worker", "SQLite", "Save verified supply and the next ready edition"],
    ],
  },
] as const;

function RequestFlow({
  caption,
  phases,
}: {
  caption: string;
  phases: readonly {
    title: string;
    exchanges: readonly (readonly [sender: string, receiver: string, message: string])[];
  }[];
}) {
  return (
    <figure aria-label={caption} className="overflow-hidden rounded-xl border border-border bg-card">
      <figcaption className="border-b border-border px-4 py-3 font-display text-sm font-bold sm:px-5">
        {caption}
      </figcaption>
      <div className="grid gap-px bg-border md:grid-cols-2">
        {phases.map(({ title, exchanges }) => (
          <div key={title} className="bg-card px-4 py-4 sm:px-5">
            <h4 className="text-sm font-semibold">{title}</h4>
            <ol className="mt-3 space-y-3">
              {exchanges.map(([sender, receiver, message]) => (
                <li key={message + sender} className="grid gap-x-2 gap-y-0.5">
                  <span className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                    {sender}
                    <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="sr-only"> to </span>
                    {receiver}
                  </span>
                  {message.startsWith("GET /") || message.startsWith("POST /") ? (
                    <code className="break-words text-xs leading-relaxed text-muted-foreground">{message}</code>
                  ) : (
                    <span className="text-xs leading-relaxed text-muted-foreground">{message}</span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </figure>
  );
}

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
        <article className="space-y-4">
          <h3 className="text-lg font-bold">Recovering cold playback</h3>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            After a latency update, some uncached songs stopped playing. I reproduced the issue on Android and
            iPhone and directed a browser rollback. The error persisted, so I compared device reports against
            server logs and traced the failure to audio source resolution. I required the follow-up to verify both
            the primary and fallback routes.
          </p>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            All 32 attempts across eight recordings produced decodable audio in a paired AWS benchmark.
            Preparing the provider's player script ahead of time reduced median server time to first audio
            bytes on the primary route from <strong className="text-foreground">3.85 s to 1.08 s</strong>.
            The benchmark explicitly triggered the fallback when testing that route.
          </p>
          <RequestFlow caption="Playback from preparation to audio" phases={playbackFlow} />
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            A separate desktop Chromium check confirmed <strong className="text-foreground">20 of 20 starts</strong>
            {' '}reached three seconds of playback. Median startup was 2.03 s for four confirmed cold starts,
            {' '}1.15 s through the cached redirect, and 0.28 s with a prepared R2 link. Four complete cached
            {' '}tracks played without stalling in a separate run.
          </p>
        </article>

        <article className="space-y-2 pt-4">
          <h3 className="text-lg font-bold">Rehearsing off-host recovery</h3>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            I timed an off-host recovery of Neatie’s runtime. The November 17 AWS backup restored
            {' '}<strong className="text-foreground">10.89 GB in 4m 07s</strong>, with 27m 48s across transfer,
            {' '}verification, restore and read-only checks. Both SQLite databases passed and all 48 current
            {' '}or prepared Home feed references resolved. The archive was 16 days old, which exposed how
            {' '}much recent data a host failure could cost.
          </p>
        </article>

        <article className="space-y-2 pt-4">
          <h3 className="text-lg font-bold">Keeping Neatie responsive during backup and training</h3>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Regular worker writes restarted the SQLite backup. When the database was locked, writing the
            error back to SQLite could also stop the worker. I changed the backup to read one consistent
            snapshot and made worker diagnostics fall back to the service log during contention.
          </p>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            In a controlled Linux test capped at <strong className="text-foreground">2 vCPUs and 2 GB</strong>,
            {' '}all 3,400 saved-catalog Search requests succeeded at 7 ms p95 while training and backup ran.
            All 15 scheduled first-feed jobs finished. Backup completed with zero copy restarts, and I
            verified a <strong className="text-foreground">16m 42s restore</strong> of the 22.58 GB database
            before restarting the API and worker and checking Search and audio.
          </p>
        </article>

        <article className="space-y-4 pt-4">
          <h3 className="text-lg font-bold">Preparing Home and evaluating recommendations</h3>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            I moved mix completion into background preparation so a listener could open a finished mix immediately.
            In a browser replay, a <strong className="text-foreground">32-track mix</strong> opened with zero extra
            recommendation requests.
          </p>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            I challenged a metal-only Familiar queue evaluation and asked for a pop replay on the same listener
            profile. With <cite>Baby</cite> as the starting track, previously played songs rose from 6 to 22 of 24.
            The <cite>Love Options</cite> follow-up had mixed results. That replay measured familiarity, and the
            listener's preference still needs its own evaluation. In a separate 24-query public Search pilot, the
            expected result ranked first in 16 queries and in the top five in 23.
          </p>
          <RequestFlow caption="Home request and background preparation" phases={homeFlow} />
        </article>

        <article className="space-y-2 pt-4">
          <h3 className="text-lg font-bold">Listening Room and Vinyl</h3>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            I compared the deployed player with the draft and specified a Now Playing view with integrated Vinyl.
            I checked how the queue and lyrics fit into mobile navigation.
          </p>
        </article>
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

      <section aria-labelledby="neatie-production" className="space-y-4">
        <h2 id="neatie-production" className="text-2xl font-bold">Deployment and operations</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          I operated Neatie on AWS EC2 behind Caddy with separate Docker containers for the API and recommendation
          worker. GitHub Actions checks backend and Flutter changes, compiles the web client, and signs Android
          releases from tags. I verified operator-run AWS releases with health checks and build hashes and kept
          release checkpoints for rollback. The public demo is offline while I evaluate a replacement host.
        </p>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          In October, I reduced the recommendation database from <strong className="text-foreground">6.64 GB to
          1.57 GB (76.4%)</strong> through lossless compaction. Integrity checks, reopening referenced snapshots,
          and API and worker restarts passed. A later audit found renewed database growth and insufficient staging
          space for backups. I used the later backup drill to measure how much staging space a replacement
          host needs.
        </p>
      </section>

      <section aria-labelledby="neatie-cost" className="space-y-4">
        <h2 id="neatie-cost" className="text-2xl font-bold">Request efficiency and hosting budget</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          In a controlled check, one request prepared four cached playback links. Each link saved a redirect and
          returned the same opening audio bytes. In the production preparation path I could count, each of 104
          requests prepared at most one track. That gave me a concrete opportunity to measure how often batching
          would help during real listening sessions.
        </p>
        <dl className="grid max-w-3xl gap-x-6 gap-y-3 border-y border-border py-4 text-sm sm:grid-cols-[max-content_1fr]">
          <dt className="font-semibold">Illustrative VM budget</dt>
          <dd className="text-muted-foreground">US$24/month for a 2-vCPU VM with 4 GiB RAM and an 80 GiB SSD.</dd>
          <dt className="font-semibold">Off-host backup storage</dt>
          <dd className="text-muted-foreground">About US$0.50/month for three 11 GB archives in R2 Standard.</dd>
          <dt className="font-semibold">Disk sizing</dt>
          <dd className="text-muted-foreground">The database and one backup run used 56.2 GB at peak, before the OS and release files.</dd>
        </dl>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          The <strong className="text-foreground">US$24.50/month</strong> subtotal is a planning example
          based on December 2026 list prices. Taxes, request fees, and other services are additional.
          {' '}<a className="underline underline-offset-2" href="https://www.digitalocean.com/pricing/droplets">VM pricing</a>
          {' · '}<a className="underline underline-offset-2" href="https://developers.cloudflare.com/r2/pricing/">R2 pricing</a>
        </p>
      </section>
    </div>
  );
}
