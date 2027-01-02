export function imageMentionLabel(isKling45: boolean, position: number): string {
  return isKling45 ? `@image_${position}` : `@Image${position}`;
}

// Only translate attached references. Preserve ordinary text, unknown indices,
// and other mentions when switching between Kling 4.5 and the other models.
export function switchImageMentions(
  prompt: string,
  from: string | null,
  to: string,
  imageCount: number,
): string {
  const wasKling45 = from === "kling_4p5";
  const isKling45 = to === "kling_4p5";
  if (!imageCount || wasKling45 === isKling45) return prompt;
  const pattern = wasKling45
    ? /(^|[^\w@])@image_([1-9]\d*)\b/gi
    : /(^|[^\w@])@Image([1-9]\d*)\b/gi;
  return prompt.replace(pattern, (match, prefix: string, digits: string) => {
    const position = Number(digits);
    return position <= imageCount ? prefix + imageMentionLabel(isKling45, position) : match;
  });
}
