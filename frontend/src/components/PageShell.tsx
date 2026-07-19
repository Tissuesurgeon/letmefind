import type { ReactNode } from "react";

type Props = {
  title: string;
  description: string;
  children: ReactNode;
  actions?: ReactNode;
};

export function PageShell({ title, description, children, actions }: Props) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="mb-10 flex flex-col gap-6 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="display text-[clamp(2rem,4vw,2.75rem)] leading-[1.1] text-white">
            {title}
          </h1>
          <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-muted sm:text-base">
            {description}
          </p>
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </header>
      {children}
    </div>
  );
}
