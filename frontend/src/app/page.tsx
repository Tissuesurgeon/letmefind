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
          className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/25"
          aria-hidden
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/20 to-transparent"
          aria-hidden
        />

        <section className="relative z-10 mx-auto flex min-h-[100dvh] max-w-6xl flex-col justify-end px-4 pb-14 pt-28 sm:px-6 sm:pb-20">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <p className="text-[clamp(3.5rem,11vw,6rem)] font-semibold leading-[0.9] tracking-[-0.035em] text-white">
              LetMeFind
            </p>
            <h1 className="display mt-6 max-w-[22ch] text-[clamp(1.5rem,3.4vw,2.15rem)] leading-[1.2] text-white/92">
              Describe the hotel you want. An AI concierge finds it.
            </h1>
            <p className="mt-4 max-w-[36rem] text-base leading-relaxed text-white/65 sm:text-[1.05rem]">
              Tell us destination, budget, and must-haves in plain English. We
              search live listings, score the best matches, and show why each
              stay fits — so you skip hours of tab-hopping.
            </p>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              delay: reduceMotion ? 0 : 0.12,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-9 max-w-3xl"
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
