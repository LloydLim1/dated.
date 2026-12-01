import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUp, Compass, MapPin, ShieldCheck } from "lucide-react";
import DatedLogo from "./dated-logo";
import LandingHeroAtlas from "./landing-hero-atlas";
import LandingMenu from "./landing-menu";
import LandingStory from "./landing-story";

function Wordmark() {
  return (
    <Link className="landing-wordmark" href="/" aria-label="Dated home">
      <DatedLogo />
    </Link>
  );
}

export default function DatedLanding() {
  return (
    <div className="dated-landing" id="landing-top">
      <a className="landing-skip" href="#landing-main">Skip to content</a>

      <header className="landing-header">
        <div className="landing-shell landing-header-inner">
          <Wordmark />
          <div className="landing-header-actions">
            <Link href="/explore?auth=signup" className="landing-button landing-button-accent">
              Join Dated <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <LandingMenu />
          </div>
        </div>
      </header>

      <main id="landing-main" tabIndex={-1}>
        <section className="landing-hero" aria-labelledby="landing-title">
          <LandingHeroAtlas />
          <div className="landing-shell landing-hero-inner">
            <div className="landing-hero-intro">
              <p className="landing-kicker"><MapPin size={16} aria-hidden="true" /> Metro Manila, Philippines</p>
              <p className="landing-hero-description">
                Discover places worth going out for. Plan the day, keep the memories, and earn rewards for eligible reviews.
              </p>
            </div>
            <nav className="landing-hero-index" aria-label="On this page">
              <a href="#landing-top" aria-current="location">Intro</a>
              <a href="#how-it-works">How it works</a>
              <a href="#for-business">Businesses</a>
              <a href="#start-exploring">Get started</a>
            </nav>
            <div className="landing-hero-copy">
              <h1 id="landing-title">
                <span>Find your kind</span>{" "}
                <span>of <em>place.</em></span>
              </h1>
              <div className="landing-hero-actions">
                <Link href="/explore" className="landing-button landing-button-accent">
                  Explore Dated <ArrowRight size={19} aria-hidden="true" />
                </Link>
                <a className="landing-button landing-button-outline" href="#for-business">
                  For businesses
                </a>
              </div>
              <p className="landing-hero-note">Free for customers</p>
            </div>
            <a className="landing-scroll-prompt" href="#how-it-works">
              Follow a day out <ArrowDown size={18} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="landing-loop" id="how-it-works" aria-labelledby="landing-loop-title">
          <div className="landing-shell landing-loop-intro">
            <p className="landing-kicker"><Compass size={16} aria-hidden="true" /> How it works</p>
            <div className="landing-loop-heading">
              <h2 id="landing-loop-title">A day out <em>with Dated.</em></h2>
              <p>From finding the first stop to giving a local favorite a reason to welcome you back.</p>
            </div>
          </div>
          <LandingStory />
        </section>

        <section className="landing-business" id="for-business" aria-labelledby="landing-business-title">
          <div className="landing-shell landing-business-inner">
            <div className="landing-business-photo">
              <Image src="/images/landing-business.webp" alt="Tables and a café counter in a warmly lit restaurant" fill sizes="(max-width: 760px) 100vw, 50vw" />
            </div>
            <div className="landing-business-copy">
              <p className="landing-kicker">For local businesses</p>
              <h2 id="landing-business-title">Give people a reason <em>to come back.</em></h2>
              <p>
                See what customers value through structured public feedback and discovery reports.
                The paid workspace also helps you manage verified branches, offers, and partner vouchers.
              </p>
              <Link href="/business" className="landing-button landing-button-dark">
                Explore business tools <ArrowRight size={19} aria-hidden="true" />
              </Link>
              <p className="landing-business-trust">
                <ShieldCheck size={19} aria-hidden="true" />
                Business insights use public feedback and aggregate performance. Private journals stay private.
              </p>
            </div>
          </div>
        </section>

        <section className="landing-final-cta" id="start-exploring" aria-labelledby="landing-final-title">
          <div className="landing-shell landing-final-inner">
            <div className="landing-compass" aria-hidden="true"><Compass /></div>
            <div className="landing-final-copy">
              <h2 id="landing-final-title">Where to <em>next?</em></h2>
              <p>Find a café, catch a film, or save a place for the weekend.</p>
              <Link href="/explore" className="landing-button landing-button-light">
                Find your next place <ArrowRight size={19} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-shell landing-footer-inner">
          <Wordmark />
          <nav aria-label="Footer">
            <Link href="/business?auth=login">Business sign in</Link>
            <Link href="/operations?auth=login">Staff access</Link>
            <Link href="/app">Open the app</Link>
          </nav>
          <a href="#landing-top" className="landing-back-top">Back to top <ArrowUp size={17} aria-hidden="true" /></a>
        </div>
      </footer>
    </div>
  );
}
