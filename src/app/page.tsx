import type { Metadata } from "next";

import {
  hero,
  manifesto,
  expertise,
  method,
  rexoSection,
  notes,
  about,
  contactSection,
} from "@/content/home";
import HeroVisual from "@/components/hero-visual";
import { ExtArrow, FlowArrow } from "@/components/icons";
import { site } from "@/lib/site";

const homepageTitle = `${site.name} | ${site.title}`;
const homepageDescription = site.description;

export const metadata: Metadata = {
  title: homepageTitle,
  description: homepageDescription,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    siteName: "Aria Kianzad",
    locale: "en_US",
    url: "/",
    title: homepageTitle,
    description: homepageDescription,
    images: [
      {
        url: "/og/og.jpg?v=20261128-1",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Aria Kianzad, brand strategist and creative copywriter.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: homepageTitle,
    description: homepageDescription,
    images: ["/og/og.jpg?v=20261128-1"],
  },
};

export default function HomePage() {
  return (
    <>
    <div className="home-page">
      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="shell hero__shell">
          <div className="hero__grid">
            <div className="hero__copy">
              <h1 className="hero__title hero-intro hero-intro--two" id="hero-title">
                {hero.titleLead}
                <br />
                <span>{hero.titleAccent}</span>
              </h1>
              <p className="hero__lede hero-intro hero-intro--three">{hero.lede}</p>
              <div className="hero__actions hero-intro hero-intro--four">
                <a className="button button--primary" href={hero.primaryCta.href}>
                  {hero.primaryCta.label}
                </a>
                <a className="hero__text-link" href={hero.secondaryCta.href}>
                  {hero.secondaryCta.label}
                </a>
              </div>
            </div>

            <HeroVisual />
          </div>

        </div>
      </section>

      <section className="manifesto section" id="perspective" aria-labelledby="manifesto-title">
        <div className="shell">
          <div className="manifesto__grid">
            <h2 className="manifesto__heading" id="manifesto-title" data-reveal="up">
              {manifesto.heading}
            </h2>
            <div className="manifesto__aside" data-reveal="up">
              <p>{manifesto.body}</p>
              <p className="manifesto__closing">{manifesto.closing}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="expertise section" id="expertise" aria-labelledby="expertise-title">
        <div className="shell">
          <div className="expertise__intro">
            <h2 className="section-heading" id="expertise-title" data-reveal="up">
              {expertise.heading}
            </h2>
            <p data-reveal="up">{expertise.intro}</p>
          </div>
          <ol className="expertise-grid">
            {expertise.items.map((item) => (
              <li className="expertise-card" key={item.number} data-reveal="up">
                <h3>{item.title}</h3>
                <p className="expertise-card__body">{item.body}</p>
                <ul className="expertise-card__tags" aria-label={`${item.title} topics`}>
                  {item.tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
              </li>
            ))}
          </ol>
          <p className="expertise__footnote">
            The deliverable isn&apos;t the starting point. Getting the question right is.
            <FlowArrow />
          </p>
        </div>
      </section>

      <section className="method section" id="method" aria-labelledby="method-title">
        <div className="shell">
          <div className="method__intro">
            <h2 className="section-heading" id="method-title" data-reveal="up">
              {method.heading}
            </h2>
            <p data-reveal="up">{method.intro}</p>
          </div>
          <ol className="method-list">
            {method.steps.map((step) => (
              <li className="method-step" key={step.number} data-reveal="left">
                <div className="method-step__rail">
                  <span>{step.number}</span>
                  <i aria-hidden="true" />
                </div>
                <div className="method-step__main">
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
                <p className="method-step__output">{step.output}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="rexo-section" id="rexo" aria-labelledby="rexo-title">
        <div className="shell">
          <div className="rexo-panel" data-reveal="scale">
            <div className="rexo-panel__top">
              <time className="rexo-panel__meta" dateTime="2024">{rexoSection.meta}</time>
            </div>
            <div className="rexo-panel__body">
              <div className="rexo-panel__copy">
                <h2 id="rexo-title">{rexoSection.heading}</h2>
                <p>{rexoSection.body}</p>
                <p className="rexo-panel__secondary">{rexoSection.secondary}</p>
              </div>
              <ol className="rexo-flow">
                {rexoSection.diagram.map((step) => (
                  <li key={step.number}>
                    <span className="rexo-flow__number">{step.number}</span>
                    <span className="rexo-flow__label">{step.label}</span>
                    <span className="rexo-flow__note">{step.note}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rexo-panel__footer">
              <div className="rexo-panel__links">
                {rexoSection.ctas.map((cta) => (
                  <a key={cta.href} href={cta.href} target="_blank" rel="noopener noreferrer">
                    {cta.label}
                    <ExtArrow />
                  </a>
                ))}
              </div>
              <a className="rexo-panel__home" href="https://rexo.agency/" target="_blank" rel="noopener noreferrer">
                rexo.agency <ExtArrow />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="notes section" id="notes" aria-labelledby="notes-title">
        <div className="shell">
          <div className="notes__intro">
            <h2 className="section-heading" id="notes-title" data-reveal="up">
              {notes.heading}
            </h2>
            <p data-reveal="up">{notes.body}</p>
          </div>
          <div className="notes-grid notes-grid--single">
            {notes.items.map((item) => (
              <a
                className="note-card"
                key={item.title}
                href={item.href}
                data-reveal="up"
              >
                <h3 className="note-card__title">{item.title}</h3>
                <span className="note-card__description">{item.description}</span>
                <span className="note-card__action">
                  {item.action} <ExtArrow />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="about section" id="about" aria-labelledby="about-title">
        <div className="shell">
          <div className="about__grid">
            <h2 className="section-heading about__heading" id="about-title" data-reveal="up">
              {about.heading}
            </h2>
            <div className="about__copy" data-reveal="up">
              {about.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
          </div>
          <div className="about__signature" aria-label="Aria Kianzad">
            <span>Aria Kianzad</span>
          </div>
        </div>
      </section>

      <section className="contact section" id="contact" aria-labelledby="contact-title">
        <div className="shell">
          <div className="contact__content">
            <h2 id="contact-title" data-reveal="up">{contactSection.heading}</h2>
            <p data-reveal="up">{contactSection.body}</p>
            <div className="contact__actions" data-reveal="up">
              <a className="contact__email" href={contactSection.cta.href}>
                {contactSection.cta.label}
                <ExtArrow />
              </a>
              <span className="contact__address">{contactSection.email}</span>
              <button className="copy-btn" type="button" data-copy={contactSection.email}>
                {contactSection.copyLabel}
              </button>
              <span className="copy-status" id="copy-status" role="status" aria-live="polite" />
            </div>
          </div>
        </div>
      </section>
    </div>
      <script type="module" src="/_hero/hero-visual.js" />
    </>
  );
}
