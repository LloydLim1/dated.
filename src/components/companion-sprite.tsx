"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";

const poses = [
  "tala",
  "hello",
  "think",
  "celebrate",
  "wait",
  "review",
  "fly",
  "rest",
] as const;
export type TalaPose = (typeof poses)[number];
export type TalaReaction = { kind: TalaPose; sequence: number };

const durations: Record<TalaPose, number> = {
  tala: 0,
  hello: 1650,
  think: 1850,
  celebrate: 2400,
  wait: 2200,
  review: 2200,
  fly: 500,
  rest: 320,
};

export function useTalaPose(reaction: TalaReaction, ambient: TalaPose) {
  const [finished, setFinished] = useState(0);
  useEffect(() => {
    if (!reaction.sequence) return;
    const remaining = Math.max(
      0,
      durations[reaction.kind] - (Date.now() - reaction.sequence),
    );
    const timer = window.setTimeout(
      () => setFinished(reaction.sequence),
      remaining,
    );
    return () => window.clearTimeout(timer);
  }, [reaction.kind, reaction.sequence]);
  return reaction.sequence > finished ? reaction.kind : ambient;
}

export function TalaSprite({
  pose,
  animate,
  blinking,
  arrival,
}: {
  pose: TalaPose;
  animate: boolean;
  blinking: boolean;
  arrival: boolean;
}) {
  return (
    <span
      className={`tala-sprite${animate ? " tala-sprite-motion" : ""}`}
      data-pose={pose}
      data-arrival={arrival || undefined}
      data-blinking={(blinking && pose === "tala") || undefined}
      aria-hidden="true"
    >
      <span className="tala-gesture">
        <span className="tala-lantern" />
        {poses.map((frame) => {
          const source = `/companion/${frame}.webp`;
          return (
            <span
              key={frame}
              className={frame === pose ? "tala-frame current" : "tala-frame"}
              data-frame={frame}
              style={{ "--tala-art": `url("${source}")` } as CSSProperties}
            >
              <span className="tala-wing tala-wing-left" />
              <span className="tala-wing tala-wing-right" />
              <Image
                className="tala-body"
                src={source}
                width={224}
                height={224}
                alt=""
                unoptimized
                loading="eager"
                fetchPriority={frame === "tala" ? "auto" : "low"}
              />
            </span>
          );
        })}
        <span className="tala-lid tala-lid-left" />
        <span className="tala-lid tala-lid-right" />
      </span>
    </span>
  );
}
