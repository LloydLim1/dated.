"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Compass, Pause, Play } from "lucide-react";
import type { Place } from "@/lib/types";

type Slide = { image: string; place?: Place };

const INTERVAL = 6000;
const CATEGORY_ORDER = ["Café", "Restaurant", "Museum", "Cinema"];

function pickSlides(places: Place[]): Slide[] {
  const seen = new Set(["/images/hero.jpg"]);
  const slides: Slide[] = [{ image: "/images/hero.jpg" }];
  const take = (place: Place) => {
    if (!place.image || seen.has(place.image) || slides.length >= 6) return;
    seen.add(place.image);
    slides.push({ image: place.image, place });
  };
  for (const category of CATEGORY_ORDER)
    places.filter((p) => p.category === category).forEach(take);
  places.forEach(take);
  return slides;
}

export default function HeroCarousel({
  places,
  onExplore,
  onOpen,
}: {
  places: Place[];
  onExplore: () => void;
  onOpen: (place: Place) => void;
}) {
  const slides = useMemo(() => pickSlides(places), [places]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);
  useEffect(() => {
    if (paused || hovered || slides.length < 2) return;
    const timer = setTimeout(
      () => setActive((i) => (i + 1) % slides.length),
      INTERVAL,
    );
    return () => clearTimeout(timer);
  }, [active, paused, hovered, slides.length]);
  const current = slides[active % slides.length];
  return (
    <section
      className={"hero-carousel" + (paused || hovered ? " is-paused" : "")}
      aria-roledescription="carousel"
      aria-label="Places to discover"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div className="hero-slides">
        {slides.map((slide, i) => (
          <img
            key={slide.image}
            className={i === active ? "active" : ""}
            src={slide.image}
            alt=""
            fetchPriority={i === 0 ? "high" : "low"}
            loading={i === 0 ? "eager" : "lazy"}
          />
        ))}
      </div>
      <div className="hero-carousel-copy">
        <h1>
          Go somewhere.
          <br />
          Feel something.
        </h1>
        <p>
          Find places worth your time.
          <br />
          Make memories worth keeping.
        </p>
        <button className="button hero-button" onClick={onExplore}>
          <Compass size={18} />
          Find your next place
        </button>
      </div>
      <div className="hero-carousel-bar">
        {current.place ? (
          <button
            key={current.place.id}
            className="hero-caption"
            onClick={() => current.place && onOpen(current.place)}
          >
            <span>
              <small>
                {current.place.category} · {current.place.neighborhood}
              </small>
              <strong>{current.place.name}</strong>
            </span>
            <ChevronRight size={18} />
          </button>
        ) : (
          <p className="hero-caption quiet" key="intro">
            <span>
              <small>Small plans</small>
              <strong>Lovely possibilities.</strong>
            </span>
          </p>
        )}
        {slides.length > 1 && (
          <div className="hero-carousel-controls">
            <div className="hero-dots">
              {slides.map((slide, i) => (
                <button
                  key={slide.image}
                  className={i === active ? "active" : ""}
                  aria-label={
                    "Show " + (slide.place?.name || "the opening photo")
                  }
                  aria-current={i === active ? "true" : undefined}
                  onClick={() => setActive(i)}
                />
              ))}
            </div>
            <button
              className="hero-pause"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
