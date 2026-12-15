export interface BadgeSource {
  duration?: string | null;
  is_sub?: number | null;
  is_dub?: number | null;
  rating?: string | null;
  score?: number | null;
}

// The API sends "" and the text "None" when a value is missing.
function cleanText(value?: string | null): string | null {
  const text = value?.trim();
  return text && text !== "None" ? text : null;
}

// "23", "23 min" and "23m" all show as "23m"
function formatDuration(value?: string | null): string | null {
  const text = cleanText(value);
  if (!text) return null;

  const match = text.match(/^(\d+)\s*(?:m|min|mins|minutes?)?$/i);
  return match ? `${match[1]}m` : text;
}

function formatCount(value?: number | null): number | null {
  return typeof value === "number" && value > 0 ? value : null;
}

// Everything a poster badge needs. Missing values come back as null or "".
export function getBadges({
  duration,
  is_sub,
  is_dub,
  rating,
  score,
}: BadgeSource) {
  const scoreValue = Number(score);

  return {
    subCount: formatCount(is_sub),
    dubCount: formatCount(is_dub),
    scoreText:
      Number.isFinite(scoreValue) && scoreValue > 0
        ? scoreValue.toFixed(1)
        : null,
    details: [cleanText(rating), formatDuration(duration)]
      .filter(Boolean)
      .join(" · "),
  };
}