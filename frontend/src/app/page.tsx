"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAccount } from "wagmi";

import { LandingSections } from "@/components/LandingSections";
import { SearchBox } from "@/components/SearchBox";

export default function LandingPage() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { isConnected } = useAccount();

  return (
    <div>
      <div className="relative -mt-14 min-h-[100dvh] overflow-hidden">
        <Image
          src="/hero.jpg"
          alt="Hotel terrace and pool at dusk"
          fill
          priority
          className="scale-105 object-cover object-[center_42%]"
          sizes="100vw"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-ink via-ink/85 to-ink/35"
          aria-hidden
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/40 to-transparent"
          aria-hidden
        />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(62,207,142,0.12),transparent_50%)]"
          aria-hidden
        />

        <section className="relative z-10 mx-auto flex min-h-[100dvh] max-w-6xl flex-col justify-end px-4 pb-14 pt-28 sm:px-6 sm:pb-20">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <p className="label-tech">▸ hotel research agent</p>
              <span className="inline-flex items-center gap-1.5 rounded border border-line bg-black/40 px-2 py-0.5 font-mono text-[10px] lowercase tracking-[0.12em] text-accent-soft">
                <span
                  className={
                    reduceMotion
                      ? "h-1.5 w-1.5 rounded-full bg-accent"
                      : "h-1.5 w-1.5 animate-pulse rounded-full bg-accent"
                  }
                  aria-hidden
                />
                live · monad testnet
              </span>
            </div>

            <p className="display text-[clamp(3.25rem,11vw,5.75rem)] leading-[0.9] text-ink-bright">
              letmefind
              {!reduceMotion && <span className="cursor-blink" aria-hidden />}
            </p>

            <h1 className="mt-7 max-w-[22ch] font-sans text-[clamp(1.4rem,3.2vw,1.95rem)] font-medium leading-[1.28] tracking-[-0.02em] text-ink-bright/90">
              Describe the hotel you want. An AI agent finds it.
            </h1>
            <p className="mt-4 max-w-[34rem] text-base leading-[1.65] text-white/55 sm:text-[1.05rem]">
              Tell us destination, budget, and must-haves in plain English. We
              search live listings, score the best matches, and show why each
              stay fits — so you skip hours of tab-hopping.
            </p>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.65,
              delay: reduceMotion ? 0 : 0.14,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-10 max-w-3xl"
          >
            <SearchBox
              large
              hero
              walletConnected={isConnected}
              onSubmit={(text) => {
                if (!isConnected) return;
                router.push(`/search?q=${encodeURIComponent(text)}`);
              }}
            />
          </motion.div>
        </section>
      </div>

      <LandingSections />
    </div>
  );
}
