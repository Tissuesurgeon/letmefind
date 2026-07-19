type Props = {
  confidence: number;
};

/** Compact match % — prefer the overlay on RecommendationCard when possible. */
export function ReasonBadge({ confidence }: Props) {
  return (
    <span className="inline-flex items-center rounded border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-xs text-accent-soft">
      {confidence}% Match
    </span>
  );
}
