type LeadScoreBadgeProps = { score: number };

export function LeadScoreBadge({ score }: LeadScoreBadgeProps) {
  const color = score >= 75 ? 'bg-green-100 text-green-800' : score >= 50 ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800';

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}>
      Intent Score: {score}
    </span>
  );
}
