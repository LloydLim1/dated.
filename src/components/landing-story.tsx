"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Camera, Coins, Compass, MapPin, ShieldCheck, Store } from "lucide-react";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const Scene = dynamic(() => import("./landing-story-scene"), { ssr: false });

const chapters = [
  {
    id: "discover",
    name: "Discover",
    icon: Compass,
    title: "Find somewhere new",
    description: "Start with coffee, a museum, or a film. Explore places around Metro Manila and save the ones you’d like to visit.",
  },
  {
    id: "journal",
    name: "Journal",
    icon: Camera,
    title: "Keep the moment",
    description: "Save photos and notes in your journal, or write a structured review about how the visit went. You choose what to share.",
  },
  {
    id: "rewards",
    name: "Rewards",
    icon: Coins,
    title: "Earn and come back",
    description: "Eligible reviews can earn coins you can exchange for vouchers funded by participating local businesses.",
  },
  {
    id: "local-businesses",
    name: "Businesses",
    icon: Store,
    title: "Help local places learn",
    description: "Independent public reviews and aggregate performance help businesses see what’s working and improve future visits.",
  },
];

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function LandingStory() {
  const section = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);
  const handleFailure = useCallback(() => setFailed(true), []);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    function observeMotion() {
      observer?.disconnect();
      if (motion.matches) {
        setEnabled(false);
        setReady(false);
        return;
      }
      // Start the download shortly before the stage approaches the viewport.
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer?.disconnect();
        // Use the same context type as Three.js so unsupported browsers keep the poster.
        const context = document.createElement("canvas").getContext("webgl2");
        if (!context) {
          setFailed(true);
          return;
        }
        context.getExtension("WEBGL_lose_context")?.loseContext();
        setEnabled(true);
      }, { rootMargin: "280px" });
      if (element) observer.observe(element);
    }
    observeMotion();
    motion.addEventListener("change", observeMotion);
    return () => {
      observer?.disconnect();
      motion.removeEventListener("change", observeMotion);
    };
  }, []);

  return (
    <div ref={section} className="landing-story landing-shell" data-rendered={ready && !failed} data-failed={failed}>
      <figure ref={stage} className="landing-story-stage">
        <div className="landing-story-screen">
          <div className="landing-story-poster" aria-hidden="true" />
          {enabled && !failed && (
            <div className="landing-story-canvas" aria-hidden="true">
              <SceneBoundary onError={handleFailure}>
                <Scene
                  section={section}
                  stage={stage}
                  onReady={handleReady}
                  onFailure={handleFailure}
                />
              </SceneBoundary>
            </div>
          )}
          <div className="landing-story-map-label" aria-hidden="true">
            <MapPin size={15} /> Metro Manila
          </div>
        </div>
        <figcaption>
          <nav className="landing-story-stops" aria-label="Story chapters">
            {chapters.map(({ id, name }) => <a key={id} href={`#${id}`} data-story-stop>{name}</a>)}
          </nav>
          <div className="landing-story-meter" aria-hidden="true"><i /></div>
        </figcaption>
      </figure>
      <div className="landing-story-chapters">
        {chapters.map(({ id, name, icon: Icon, title, description }, index) => (
          <article key={id} id={id} className="landing-story-chapter" data-story-chapter>
            <div className="landing-story-card">
              <p className="landing-kicker"><Icon size={17} aria-hidden="true" /> {name}</p>
              <h3>{title}</h3>
              <p className="landing-story-description">{description}</p>
              {index === 0 && (
                <Link className="landing-text-link" href="/explore">Explore the map <ArrowRight size={16} /></Link>
              )}
              {index === 2 && (
                <p className="landing-story-trust">
                  <ShieldCheck size={17} aria-hidden="true" />
                  Rewards are for eligible participation, never for a positive rating.
                </p>
              )}
              {index === 3 && (
                <a className="landing-text-link" href="#for-business">See how it works for businesses <ArrowRight size={16} /></a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
