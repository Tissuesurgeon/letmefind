import Link from "next/link";

const PROBLEMS = [
  "strict budgets",
  "reliable WiFi",
  "family-friendly stays",
  "business travel",
  "accessibility",
  "proximity to attractions",
  "flexible cancellation",
];

const AGENTS = [
  {
    name: "planner",
    body: "Turns plain language into structured criteria — destination, budget, dates, amenities, and special requirements.",
  },
  {
    name: "search",
    body: "Gathers listings, ratings, amenities, and prices; dedupes and normalizes. Collects facts — does not pick a winner.",
  },
  {
    name: "ranking",
    body: "Scores fit against your request and writes a clear explanation — budget, reviews, amenities, location, value.",
  },
];

const PRINCIPLES = [
  {
    title: "natural language first",
    body: "Describe what you need. No filter labyrinth.",
  },
  {
    title: "autonomous research",
    body: "The agent compares listings so you don’t have to.",
  },
  {
    title: "explainable picks",
    body: "Every recommendation says why it won.",
  },
  {
    title: "user ownership",
    body: "Research can live on-chain under your wallet.",
  },
  {
    title: "modular agents",
    body: "Same plan → research → rank path for future domains.",
  },
];

export function LandingSections() {
  return (
    <div className="relative z-10 bg-ink">
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-20">
          <h2 className="display text-[clamp(2.2rem,4.8vw,3.6rem)] leading-[1.02] text-ink-bright">
            delegated search,
            <br />
            not another chatbot.
          </h2>
          <div className="space-y-4 border-l border-line pl-6 lg:pb-2">
            <p className="text-base leading-[1.7] text-muted sm:text-lg">
              LetMeFind turns a plain-English request into personalized hotel
              recommendations. It completes the research end to end — then
              explains the picks.
            </p>
            <p className="font-mono text-xs leading-relaxed tracking-wide text-white/35">
              // mvp: hotel discovery · research agent · on-chain memory
            </p>
          </div>
        </div>
      </section>

      <section className="section-rule">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28">
          <p className="label-tech">▸ the problem</p>
          <h2 className="display mt-4 max-w-[16ch] text-[clamp(1.9rem,4vw,2.9rem)] leading-[1.08] text-ink-bright">
            the research loop is still manual.
          </h2>
          <p className="mt-6 max-w-[54ch] text-base leading-[1.7] text-muted sm:text-lg">
            Multiple sites, repeated filters, price comparisons, reviews,
            amenities — users still do most of the work, especially when they
            care about{" "}
            {PROBLEMS.map((item, i) => (
              <span key={item}>
                <span className="text-ink-text/85">{item}</span>
                {i < PROBLEMS.length - 2 ? ", " : null}
                {i === PROBLEMS.length - 2 ? ", and " : null}
                {i === PROBLEMS.length - 1 ? "." : null}
              </span>
            ))}
          </p>
          <p className="mt-10 inline-flex items-center gap-2 font-mono text-sm tracking-wide text-accent-soft">
            <span aria-hidden>→</span>
            you know what you want. letmefind finds it.
          </p>
        </div>
      </section>

      <section className="section-rule bg-ink-soft">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28">
          <p className="label-tech">▸ the ask</p>
          <div className="terminal-frame mt-8 max-w-3xl">
            <div className="terminal-chrome">
              <span className="font-mono text-[11px] lowercase tracking-[0.14em] text-white/40">
                prompt.log
              </span>
              <span className="ml-auto font-mono text-[10px] text-white/25">
                fig 01
              </span>
            </div>
            <blockquote className="border-l-2 border-accent/60 px-5 py-6 font-mono text-[clamp(1.15rem,2.4vw,1.65rem)] font-medium leading-[1.35] tracking-tight text-ink-bright sm:px-7 sm:py-8">
              “Find me a beachfront hotel in Bali for under $500 with breakfast,
              excellent WiFi, and a swimming pool.”
            </blockquote>
          </div>
          <p className="mt-8 max-w-[48ch] text-base leading-[1.7] text-muted">
            The agent understands the request, researches sources, ranks by your
            priorities, and returns the strongest matches with reasons — no
            filter forms across booking sites.
          </p>
        </div>
      </section>

      <section className="section-rule">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28">
          <div className="max-w-xl">
            <p className="label-tech">▸ pipeline</p>
            <h2 className="display mt-3 text-[clamp(1.9rem,4vw,2.9rem)] leading-[1.08] text-ink-bright">
              three agents. one pass.
            </h2>
            <p className="mt-4 font-mono text-sm tracking-wide text-muted">
              planner → search → ranking · each has one job
            </p>
          </div>
          <div className="mt-14 grid gap-0 border border-line md:grid-cols-3">
            {AGENTS.map((agent, i) => (
              <div
                key={agent.name}
                className="border-line p-6 md:border-r md:last:border-r-0 [&:not(:last-child)]:border-b md:[&:not(:last-child)]:border-b-0"
              >
                <p className="font-mono text-[11px] tabular-nums tracking-[0.14em] text-accent-soft">
                  0{i + 1}
                </p>
                <h3 className="mt-3 font-mono text-base font-semibold lowercase tracking-tight text-ink-bright">
                  [{agent.name}]
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {agent.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-rule bg-ink-soft">
        <div className="mx-auto grid max-w-6xl gap-16 px-4 py-24 sm:px-6 sm:py-28 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="label-tech">▸ results</p>
            <h2 className="display mt-3 text-[clamp(1.75rem,3.4vw,2.4rem)] leading-[1.1] text-ink-bright">
              concierge, not a browse page.
            </h2>
            <p className="mt-5 text-base leading-[1.7] text-muted">
              A short assistant reply, then an equal grid of recommendation
              cards — photo, match %, why bullets, and booking CTAs. Refine in
              conversation; no filter chrome.
            </p>
            <div className="mt-8 border border-line bg-ink-panel/80 p-5 shadow-insetTop">
              <p className="font-mono text-[11px] lowercase tracking-[0.12em] text-accent-soft">
                ▸ sample reply
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-text/90">
                “I researched Bali under $450 with breakfast. Here are stays that
                fit — each card shows match score and why I’d recommend it.”
              </p>
            </div>
          </div>
          <div>
            <p className="label-tech">▸ input</p>
            <h2 className="display mt-3 text-[clamp(1.75rem,3.4vw,2.4rem)] leading-[1.1] text-ink-bright">
              talk like a traveler.
            </h2>
            <p className="mt-5 text-base leading-[1.7] text-ink-text/85">
              “I need a hotel in Paris under $350 with great WiFi because I’ll
              be working remotely.”
            </p>
            <p className="mt-8 font-mono text-xs leading-relaxed tracking-wide text-muted">
              understand → extract → research → compare → rank → explain →
              present
            </p>
          </div>
        </div>
      </section>

      <section className="section-rule">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28">
          <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
            <div>
              <p className="label-tech">▸ access</p>
              <h2 className="display mt-3 text-[clamp(1.75rem,3.4vw,2.4rem)] leading-[1.1] text-ink-bright">
                search credits in mon
              </h2>
              <p className="mt-5 max-w-[40ch] text-base leading-[1.7] text-muted">
                Connect a Monad Testnet wallet. Exchange native MON for prepaid
                credits — access to the agent, not a booking fee.
              </p>
              <dl className="mt-8 space-y-0 border border-line">
                <div className="flex justify-between gap-6 border-b border-line px-4 py-3.5 font-mono text-sm">
                  <dt className="text-muted">credit pack</dt>
                  <dd className="text-ink-bright">0.5 MON → 10</dd>
                </div>
                <div className="flex justify-between gap-6 border-b border-line px-4 py-3.5 font-mono text-sm">
                  <dt className="text-muted">each find</dt>
                  <dd className="text-ink-bright">1 credit</dd>
                </div>
                <div className="flex justify-between gap-6 px-4 py-3.5 font-mono text-sm">
                  <dt className="text-muted">testnet mon</dt>
                  <dd>
                    <a
                      href="https://faucet.monad.xyz"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent-soft underline-offset-2 hover:underline"
                    >
                      faucet.monad.xyz ↗
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
            <div>
              <p className="label-tech">▸ ownership</p>
              <h2 className="display mt-3 text-[clamp(1.75rem,3.4vw,2.4rem)] leading-[1.1] text-ink-bright">
                on-chain research records
              </h2>
              <p className="mt-5 max-w-[40ch] text-base leading-[1.7] text-muted">
                Optionally save completed research under your wallet —
                destination, budget, recommended hotel, confidence, timestamp,
                and fingerprint. Not a booking ledger: a receipt of the agent’s
                work.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-rule bg-ink-soft">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28">
          <p className="label-tech">▸ principles</p>
          <h2 className="display mt-3 text-[clamp(1.9rem,3.6vw,2.55rem)] text-ink-bright">
            how we ship
          </h2>
          <dl className="mt-12 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="bg-ink-soft p-6">
                <dt className="font-mono text-sm font-semibold lowercase tracking-tight text-ink-bright">
                  {p.title}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted">
                  {p.body}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section-rule">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
          <h2 className="display max-w-[18ch] text-[clamp(1.75rem,3.4vw,2.4rem)] leading-[1.1] text-ink-bright">
            hotels first. same pipeline later.
          </h2>
          <p className="mt-5 max-w-[50ch] text-base leading-[1.7] text-muted">
            Flights, apartments, restaurants, activities, itineraries, visa
            info — each can plug into plan → research → recommend without
            rewriting the product.
          </p>
        </div>
      </section>

      <section className="section-rule">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-4 py-24 sm:px-6 sm:py-32">
          <p className="label-tech">▸ open</p>
          <h2 className="display max-w-[16ch] text-[clamp(2.2rem,4.8vw,3.4rem)] leading-[1.02] text-ink-bright">
            delegate the research. keep the record.
          </h2>
          <p className="max-w-[40ch] text-base leading-[1.7] text-muted">
            Connect, exchange MON for credits, describe the stay — transparent
            recommendations you can save on Monad Testnet.
          </p>
          <Link href="/search" className="btn-primary h-12 px-8 text-base">
            → ask the concierge
          </Link>
        </div>
      </section>
    </div>
  );
}
