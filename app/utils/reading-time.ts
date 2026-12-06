const WORDS_PER_MINUTE = 220;

export function estimateReadingTime(markdown: string): number {
  const prose = markdown
    .replace(/```[\s\S]*?(?:```|$)/g, " ")
    .replace(/~~~[\s\S]*?(?:~~~|$)/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .trim();

  const segmenter = new Intl.Segmenter("en", {
    granularity: "word",
  });

  const wordCount = Array.from(segmenter.segment(prose)).filter(
    (segment) => segment.isWordLike,
  ).length;

  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}
