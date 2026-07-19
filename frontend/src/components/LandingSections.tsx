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
    name: "Planner",
    body: "Turns plain language into structured criteria — destination, budget, dates, amenities, and special requirements.",
  },
  {
    name: "Search",
    body: "Gathers listings, ratings, amenities, and prices; dedupes and normalizes. Collects facts — does not pick a winner.",
  },
  {
    name: "Ranking",
    body: "Scores fit against your request and writes a clear explanation — budget, reviews, amenities, location, value.",
  },
];

const PRINCIPLES = [
  {
    title: "Natural language first",
    body: "Describe what you need. No filter labyrinth.",
  },
  {
    title: "Autonomous research",
    body: "The agent compares listings so you don’t have to.",
  },
  {
    title: "Explainable picks",
    body: "Every recommendation says why it won.",
  },
  {
    title: "User ownership",
    body: "Research can live on-chain under your wallet.",
  },
  {
    title: "Modular agents",
    body: "Same plan → research → rank path for future domains.",
  },
];

export function LandingSections() {
  return (
    <div className="relative z-10 bg-ink">
      {/* Overview — editorial opener */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-20">
          <h2 className="display text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05] text-white">
            Delegated search,
            <br />
            not another chatbot.
          </h2>
          <div className="space-y-4 lg:pb-2">
            <p className="text-base leading-relaxed text-muted sm:text-lg">
              LetMeFind turns a plain-English request into personalized hotel
              recommendations. It completes the research end to end — then
              explains the picks.
            </p>
            <p className="text-sm leading-relaxed text-white/45">
              Hackathon MVP: hotel discovery only. Not a booking site — a
              research agent with on-chain memory.
            </p>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="section-rule">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28">
          <p className="text-sm font-medium tracking-wide text-accent-soft">
            The problem
          </p>
          <h2 className="display mt-4 max-w-[14ch] text-[clamp(2rem,4vw,3rem)] leading-[1.1] text-white">
            The research loop is still manual.
          </h2>
          <p className="mt-6 max-w-[54ch] text-base leading-relaxed text-muted sm:text-lg">
            Multiple sites, repeated filters, price comparisons, reviews,
            amenities — users still do most of the work, especially when they
            care about{" "}
            {PROBLEMS.map((item, i) => (
              <span key={item}>
                <span className="text-white/80">{item}</span>
                {i < PROBLEMS.length - 2 ? ", " : null}
                {i === PROBLEMS.length - 2 ? ", and " : null}
                {i === PROBLEMS.length - 1 ? "." : null}
              </span>
            ))}
          </p>
          <p className="mt-8 max-w-[42ch] text-base leading-relaxed text-white/70">
            You know what you want. LetMeFind finds it.
          </p>
        </div>
      </section>

      {/* Solution — quote-forward */}
      <section className="section-rule bg-[#0d1210]">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28">
          <p className="text-sm font-medium tracking-wide text-accent-soft">
            The ask
          </p>
          <blockquote className="display mt-8 max-w-[22ch] text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.15] text-white">
            “Find me a beachfront hotel in Bali for under $500 with breakfast,
            excellent WiFi, and a swimming pool.”
          </blockquote>
          <p className="mt-10 max-w-[48ch] text-base leading-relaxed text-muted">
            The agent understands the request, researches sources, ranks by your
            priorities, and returns the strongest matches with reasons — no
            filter forms across booking sites.
          </p>
        </div>
      </section>

      {/* Agents — three columns, no numbered chrome */}
      <section className="section-rule">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28">
          <div className="max-w-xl">
            <h2 className="display text-[clamp(2rem,4vw,3rem)] leading-[1.1] text-white">
              Three agents. One pass.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Planner → Search → Ranking. Each has one job.
            </p>
          </div>
          <div className="mt-14 grid gap-12 border-t border-white/[0.08] pt-12 md:grid-cols-3 md:gap-8">
            {AGENTS.map((agent) => (
              <div key={agent.name}>
                <h3 className="text-lg font-semibold tracking-tight text-white">
                  {agent.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {agent.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recommendations + UX combined */}
      <section className="section-rule bg-[#0d1210]">
        <div className="mx-auto grid max-w-6xl gap-16 px-4 py-24 sm:px-6 sm:py-28 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="display text-[clamp(1.85rem,3.5vw,2.5rem)] leading-[1.12] text-white">
              Concierge, not a browse page.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted">
              A short assistant reply, then an equal grid of recommendation
              cards — photo, match %, why bullets, and booking CTAs. Refine in
              conversation; no filter chrome.
            </p>
            <p className="mt-8 border-t border-white/10 pt-8 text-base leading-relaxed text-white/85">
              “I researched Bali under $450 with breakfast. Here are stays that
              fit — each card shows match score and why I’d recommend it.”
            </p>
          </div>
          <div>
            <h2 className="display text-[clamp(1.85rem,3.5vw,2.5rem)] leading-[1.12] text-white">
              Talk like a traveler.
            </h2>
            <p className="mt-5 text-base italic leading-relaxed text-white/80">
              “I need a hotel in Paris under $350 with great WiFi because I’ll
              be working remotely.”
            </p>
            <p className="mt-6 text-sm leading-relaxed text-muted">
              Understand → extract → research → compare → rank → explain →
              present. No multi-step forms.
            </p>
          </div>
        </div>
      </section>

      {/* Credits + on-chain — desk strip */}
      <section className="section-rule">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28">
          <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
            <div>
              <p className="text-sm font-medium tracking-wide text-accent-soft">
                Access
              </p>
              <h2 className="display mt-3 text-[clamp(1.85rem,3.5vw,2.5rem)] leading-[1.12] text-white">
                Search credits in MON
              </h2>
              <p className="mt-5 max-w-[40ch] text-base leading-relaxed text-muted">
                Connect a Monad Testnet wallet. Exchange native MON for prepaid
                credits — access to the agent, not a booking fee.
              </p>
              <dl className="mt-8 space-y-5 text-sm">
                <div className="flex justify-between gap-6 border-b border-white/[0.08] pb-3">
                  <dt className="text-muted">Credit pack</dt>
                  <dd className="font-mono text-white">0.5 MON → 10</dd>
                </div>
                <div className="flex justify-between gap-6 border-b border-white/[0.08] pb-3">
                  <dt className="text-muted">Each Find</dt>
                  <dd className="font-mono text-white">1 credit</dd>
                </div>
                <div className="flex justify-between gap-6">
                  <dt className="text-muted">Testnet MON</dt>
                  <dd>
                    <a
                      href="https://faucet.monad.xyz"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent-soft underline-offset-2 hover:underline"
                    >
                      faucet.monad.xyz
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
            <div>
              <p className="text-sm font-medium tracking-wide text-accent-soft">
                Ownership
              </p>
              <h2 className="display mt-3 text-[clamp(1.85rem,3.5vw,2.5rem)] leading-[1.12] text-white">
                On-chain research records
              </h2>
              <p className="mt-5 max-w-[40ch] text-base leading-relaxed text-muted">
                Optionally save completed research under your wallet —
                destination, budget, recommended hotel, confidence, timestamp,
                and fingerprint. Not a booking ledger: a receipt of the agent’s
                work.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Principles — compact */}
      <section className="section-rule bg-[#0d1210]">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28">
          <h2 className="display text-[clamp(2rem,4vw,2.75rem)] text-white">
            Principles
          </h2>
          <dl className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <div key={p.title}>
                <dt className="text-base font-semibold tracking-tight text-white">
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

      {/* Future — one line */}
      <section className="section-rule">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
          <h2 className="display max-w-[16ch] text-[clamp(1.85rem,3.5vw,2.5rem)] leading-[1.12] text-white">
            Hotels first. Same pipeline later.
          </h2>
          <p className="mt-5 max-w-[50ch] text-base leading-relaxed text-muted">
            Flights, apartments, restaurants, activities, itineraries, visa
            info — each can plug into plan → research → recommend without
            rewriting the product.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="section-rule">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-4 py-24 sm:px-6 sm:py-32">
          <h2 className="display max-w-[14ch] text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.05] text-white">
            Delegate the research. Keep the record.
          </h2>
          <p className="max-w-[40ch] text-base leading-relaxed text-muted">
            Connect, exchange MON for credits, describe the stay — transparent
            recommendations you can save on Monad Testnet.
          </p>
          <Link href="/search" className="btn-primary h-12 px-10 text-base">
            Ask the concierge
          </Link>
        </div>
      </section>
    </div>
  );
}
