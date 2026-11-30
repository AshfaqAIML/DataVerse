"use client";

/**
 * Shared pieces for the code-split course route families: the not-found
 * panel every lazy router reuses.
 */

export function RouteNotFound({
  title,
  back,
  hash,
  tone,
}: {
  title: string;
  back: string;
  hash: string;
  tone: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-8 text-center">
      <p className="text-lg font-semibold text-foreground">{title}</p>
      <a href={hash} className={`mt-3 inline-block text-sm font-medium hover:underline ${tone}`}>
        {back}
      </a>
    </div>
  );
}
