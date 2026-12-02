"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  Compass,
  Hand,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import {
  companionGoals,
  companionStages,
  type CompanionSummary,
} from "@/lib/companion";
import {
  readTalaQuestion,
  type TalaDestination,
  type TalaReply,
} from "@/lib/tala-guide";
import { METRO_CITIES } from "@/lib/types";
import {
  TalaSprite,
  useTalaPose,
  type TalaPose,
  type TalaReaction,
} from "./companion-sprite";

const welcomeKey = "dated-tala-welcome-v2";
let welcomedInThisSession = false;
const tourSteps = [
  {
    view: "explore",
    title: "Find your next place",
    text: "Search by place, neighborhood, or city. Use the category filters for cafés, restaurants, museums, and cinemas.",
    next: "See how to save places",
  },
  {
    view: "saved",
    title: "Save it for another day",
    text: "Use the bookmark on a place to keep it here. You can group your saved places into collections once you sign in.",
    next: "See how to plan an outing",
  },
  {
    view: "outings",
    title: "Make a day of it",
    text: "Add stops and invite someone from Outings. After the visit, your journal is where you can keep the photos and memories.",
    next: "Finish tour",
  },
] as const;

function hasSeenWelcome() {
  if (welcomedInThisSession) return true;
  try {
    return localStorage.getItem(welcomeKey) === "seen";
  } catch {
    return false;
  }
}

function rememberWelcome() {
  welcomedInThisSession = true;
  try {
    localStorage.setItem(welcomeKey, "seen");
  } catch {
    /* In-memory fallback. */
  }
}

function talaReaction(kind: TalaPose): TalaReaction {
  return { kind, sequence: Date.now() };
}

export function FloatingTala({
  pet,
  signedIn,
  view,
  earned,
  onNavigate,
  onSignIn,
  onSave,
  onHide,
}: {
  pet?: CompanionSummary | null;
  signedIn: boolean;
  view: string;
  earned: number;
  onNavigate: (destination: TalaDestination) => void;
  onSignIn: () => void;
  onSave: (input: { nickname: string; animate?: boolean }) => Promise<void>;
  onHide: () => void;
}) {
  const name = pet?.nickname ?? "Tala";
  const animate = pet?.animate ?? true;
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const [welcomeOn, setWelcomeOn] = useState<string | null>(null);
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const tourStep = tourIndex === null ? null : tourSteps[tourIndex];
  const open = openedOn === view;
  const welcome = !open && welcomeOn === view;
  const [reaction, setReaction] = useState<TalaReaction>({
    kind: "tala",
    sequence: 0,
  });
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);
  const [blinking, setBlinking] = useState(false);
  const [attentive, setAttentive] = useState(false);
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState<TalaReply | null>(null);
  const [thinking, setThinking] = useState(false);
  const considering = open && thinking;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const launcher = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const tourHeading = useRef<HTMLHeadingElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const flight = useRef<number | null>(null);
  const answerTimer = useRef<number | null>(null);
  const motionEnabled = animate && !reduced && visible;
  const sequence = Math.max(earned, reaction.sequence);
  const pose = useTalaPose(
    earned > reaction.sequence ? { kind: "celebrate", sequence } : reaction,
    !visible ? "rest" : considering ? "think" : busy ? "wait" : "tala",
  );
  const stage = [...companionStages]
    .reverse()
    .find((entry) => (pet?.xp ?? 0) >= entry.xp);
  const description =
    view === "outings"
      ? "Ready to plan your next day out?"
      : view === "profile"
        ? "Want to keep a memory from your last outing?"
        : view === "explore" || view === "map"
          ? "See somewhere you like? Save it for another day."
          : "Where would you like to go today?";

  useEffect(() => {
    const dock = root.current;
    const header = dock?.closest(".app-shell")?.querySelector(".topbar");
    if (!dock || !header) return;
    const measure = () => {
      dock.style.setProperty(
        "--tala-header",
        `${header.getBoundingClientRect().height}px`,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReduced(motion.matches);
      setVisible(!document.hidden);
    };
    const frame = requestAnimationFrame(sync);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (!motionEnabled) return;
    let blinkTimer: number;
    let reopenTimer: number;
    const schedule = () => {
      blinkTimer = window.setTimeout(
        () => {
          setBlinking(true);
          reopenTimer = window.setTimeout(() => {
            setBlinking(false);
            schedule();
          }, 225);
        },
        3000 + Math.random() * 4600,
      );
    };
    schedule();
    return () => {
      window.clearTimeout(blinkTimer);
      window.clearTimeout(reopenTimer);
    };
  }, [motionEnabled]);

  useEffect(() => {
    if (!visible || open || hasSeenWelcome()) return;
    const greeting = window.setTimeout(() => {
      if (hasSeenWelcome()) return;
      rememberWelcome();
      setWelcomeOn(view);
      setReaction(talaReaction("hello"));
    }, 650);
    return () => window.clearTimeout(greeting);
  }, [open, view, visible]);

  useEffect(
    () => () => {
      if (flight.current !== null) window.clearTimeout(flight.current);
      if (answerTimer.current !== null)
        window.clearTimeout(answerTimer.current);
      flight.current = null;
      answerTimer.current = null;
    },
    [view],
  );
  useEffect(() => {
    if (open) heading.current?.focus();
  }, [open]);
  useEffect(() => {
    if (tourStep?.view !== view) return;
    let focusFrame = 0;
    const afterNavigation = requestAnimationFrame(() => {
      focusFrame = requestAnimationFrame(() =>
        tourHeading.current?.focus({ preventScroll: true }),
      );
    });
    return () => {
      cancelAnimationFrame(afterNavigation);
      cancelAnimationFrame(focusFrame);
    };
  }, [tourStep, view]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !root.current?.contains(event.target)
      ) {
        if (answerTimer.current !== null)
          window.clearTimeout(answerTimer.current);
        answerTimer.current = null;
        setThinking(false);
        setOpenedOn(null);
      }
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function react(kind: TalaPose) {
    setReaction(talaReaction(kind));
  }
  function close() {
    if (answerTimer.current !== null) window.clearTimeout(answerTimer.current);
    answerTimer.current = null;
    setThinking(false);
    setWelcomeOn(null);
    setTourIndex(null);
    setOpenedOn(null);
    launcher.current?.focus();
  }
  function openGuide() {
    rememberWelcome();
    setWelcomeOn(null);
    setTourIndex(null);
    setOpenedOn(view);
    setMessage("");
    setReply(null);
    setQuestion("");
    setThinking(false);
    react("hello");
  }
  function showTourStep(index: number) {
    const step = tourSteps[index];
    if (!step) {
      close();
      react("celebrate");
      return;
    }
    rememberWelcome();
    setWelcomeOn(null);
    setOpenedOn(null);
    setTourIndex(index);
    react("fly");
    onNavigate({ type: step.view });
  }
  function guideTo(run: () => void) {
    if (flight.current !== null) return;
    close();
    if (!motionEnabled) {
      run();
      return;
    }
    react("fly");
    flight.current = window.setTimeout(() => {
      flight.current = null;
      run();
    }, 300);
  }
  function ask(text: string) {
    const prompt = text.trim();
    if (!prompt) return;
    if (answerTimer.current !== null) window.clearTimeout(answerTimer.current);
    setQuestion("");
    setMessage("");
    setReply(null);
    const answer = readTalaQuestion(prompt, METRO_CITIES);
    const showAnswer = () => {
      answerTimer.current = null;
      setThinking(false);
      setReply(answer);
      react("review");
    };
    if (!motionEnabled) {
      showAnswer();
      return;
    }
    setThinking(true);
    react("think");
    answerTimer.current = window.setTimeout(showAnswer, 260);
  }

  return (
    <div
      className="tala-float"
      data-map={view === "map" || undefined}
      data-onboarding={welcome || !!tourStep || undefined}
      data-behavior={
        welcome
          ? "arrival"
          : considering
            ? "thinking"
            : open
              ? "listening"
              : attentive
                ? "attention"
                : "idle"
      }
      ref={root}
      onKeyDown={(event) => {
        if (event.key === "Escape" && (open || welcome || tourStep)) {
          event.stopPropagation();
          close();
        }
      }}
    >
      {welcome && (
        <section className="tala-popover tala-welcome" aria-label="Meet Tala">
          <div className="tala-popover-header">
            <h2>Hi, I’m Tala!</h2>
            <button
              type="button"
              className="tala-dismiss"
              aria-label="Dismiss Tala’s greeting"
              onClick={close}
            >
              <X size={18} />
            </button>
          </div>
          <p>I can help you find a place, plan an outing, or keep a memory.</p>
          <button
            type="button"
            className="tala-primary"
            onClick={() => showTourStep(0)}
          >
            <Compass size={17} /> Show me around
          </button>
          <button type="button" className="tala-skip" onClick={close}>
            Skip tour
          </button>
        </section>
      )}
      {tourStep && tourStep.view === view && (
        <section className="tala-popover tala-tour" aria-label="Dated tour">
          <p className="tala-tour-step">
            Step {Number(tourIndex) + 1} of {tourSteps.length}
          </p>
          <h2 ref={tourHeading} tabIndex={-1}>
            {tourStep.title}
          </h2>
          <p>{tourStep.text}</p>
          <button
            type="button"
            className="tala-primary"
            onClick={() => showTourStep(Number(tourIndex) + 1)}
          >
            {tourStep.next}
          </button>
          <button type="button" className="tala-skip" onClick={close}>
            Skip tour
          </button>
        </section>
      )}
      {open && (
        <section
          className="tala-popover"
          id="tala-guide"
          aria-labelledby="tala-guide-title"
        >
          <div className="tala-popover-header">
            <h2 id="tala-guide-title" ref={heading} tabIndex={-1}>
              {name}
            </h2>
            <button
              type="button"
              className="tala-dismiss"
              onClick={close}
              aria-label="Close guide"
            >
              <X size={18} />
            </button>
          </div>
          <p aria-live="polite">
            {thinking
              ? "Let me think…"
              : (reply?.text ?? (message || description))}
          </p>
          <form
            className="tala-question"
            onSubmit={(event) => {
              event.preventDefault();
              ask(question);
            }}
          >
            <label className="tala-visually-hidden" htmlFor="tala-question">
              Ask Tala
            </label>
            <input
              id="tala-question"
              value={question}
              maxLength={160}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Ask Tala about Dated…"
              enterKeyHint="send"
              autoComplete="off"
            />
            <button
              type="submit"
              aria-label="Send question"
              disabled={!question.trim()}
            >
              <Send size={17} />
            </button>
          </form>
          {reply ? (
            reply.actions.map(({ label, to }) => (
              <button
                key={label}
                type="button"
                onClick={() => guideTo(() => onNavigate(to))}
              >
                <Compass size={17} /> {label}
              </button>
            ))
          ) : (
            <>
              <button
                type="button"
                onClick={() => guideTo(() => onNavigate({ type: "explore" }))}
              >
                <Compass size={17} /> Find a place
              </button>
              <button
                type="button"
                onClick={() => guideTo(() => onNavigate({ type: "outing" }))}
              >
                <CalendarDays size={17} /> Plan an outing
              </button>
              <button
                type="button"
                onClick={() => guideTo(() => onNavigate({ type: "journal" }))}
              >
                <BookOpen size={17} /> Open my journal
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              react("hello");
              setReply(null);
              setMessage("Hi! I’m happy to see you.");
            }}
          >
            <Hand size={17} /> Say hello
          </button>
          <details
            className="tala-details"
            onToggle={(event) => {
              if (event.currentTarget.open) react(pet ? "review" : "think");
            }}
          >
            <summary>
              <Sparkles size={15} />{" "}
              {pet ? "Progress and settings" : "Make me your companion"}
            </summary>
            {pet && (
              <p>
                {stage?.name} · {pet.xp} XP
                <br />
                {pet.goalComplete
                  ? "Today’s goal is complete."
                  : `Today: ${companionGoals[pet.goal].title}`}
                <br />
                {pet.week.filter(({ xp }) => xp > 0).length} active days this
                week
              </p>
            )}
            {signedIn ? (
              <form
                onSubmit={async (event) => {
                  event.preventDefault();
                  if (busy) return;
                  const form = new FormData(event.currentTarget);
                  setBusy(true);
                  setError("");
                  react("wait");
                  try {
                    await onSave({
                      nickname: String(form.get("nickname")),
                      ...(pet && { animate: form.has("animate") }),
                    });
                    setMessage(
                      pet ? "Settings saved." : "We’re ready for an adventure!",
                    );
                    react(pet ? "hello" : "celebrate");
                  } catch (cause) {
                    setError(
                      cause instanceof Error
                        ? cause.message
                        : "Couldn’t save. Please try again.",
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <label>
                  Nickname{" "}
                  <input
                    name="nickname"
                    defaultValue={name}
                    required
                    maxLength={24}
                  />
                </label>
                {pet && (
                  <label>
                    <input
                      type="checkbox"
                      name="animate"
                      defaultChecked={animate}
                    />{" "}
                    Animate Tala
                  </label>
                )}
                <button type="submit" disabled={busy}>
                  {busy ? "Saving…" : pet ? "Save settings" : "Adopt Tala"}
                </button>
                {error && <p role="alert">{error}</p>}
              </form>
            ) : (
              <button type="button" onClick={() => guideTo(onSignIn)}>
                Sign in to keep your progress
              </button>
            )}
          </details>
          <button type="button" className="tala-hide" onClick={onHide}>
            Hide Tala on this device
          </button>
        </section>
      )}
      <button
        ref={launcher}
        type="button"
        className="tala-launcher"
        aria-label={open ? `Close ${name} guide` : `Open ${name} guide`}
        aria-expanded={open}
        aria-controls={open ? "tala-guide" : undefined}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setAttentive(true);
        }}
        onPointerLeave={() => setAttentive(false)}
        onFocus={() => setAttentive(true)}
        onBlur={() => setAttentive(false)}
        onClick={() => {
          if (open) close();
          else openGuide();
        }}
      >
        <TalaSprite
          pose={visible ? pose : "rest"}
          animate={motionEnabled}
          blinking={motionEnabled && blinking}
          arrival={motionEnabled && welcome}
        />
        <span className="tala-launcher-label" aria-hidden="true">
          {name}
        </span>
      </button>
    </div>
  );
}
