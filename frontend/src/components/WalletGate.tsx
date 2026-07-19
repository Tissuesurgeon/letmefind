import { WalletButton } from "@/components/WalletButton";

type Props = {
  title: string;
  body: string;
};

export function WalletGate({ title, body }: Props) {
  return (
    <div className="max-w-xl border border-white/10 bg-ink-soft p-5 sm:p-6">
      <p className="label-tech mb-3">▸ wallet required</p>
      <h2 className="text-lg font-semibold tracking-tight text-white">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
      <div className="mt-5">
        <WalletButton />
      </div>
    </div>
  );
}
