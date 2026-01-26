import type { Metadata } from "next";
import Link from "next/link";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Pulsenyx - Environmental Tourism Monitoring",
  description:
    "Real-time environmental monitoring of tourism impact. Discover how Pulsenyx tracks and analyzes ecosystem health across monitored locations.",
  openGraph: {
    title: "Pulsenyx - Environmental Tourism Monitoring",
    description:
      "Real-time environmental monitoring of tourism impact. Discover how Pulsenyx tracks and analyzes ecosystem health across monitored locations.",
    type: "website",
    url: "http://localhost:3000/",
  },
};

/**
 * Landing Page - Server Component
 * Introduces Pulsenyx's mission and provides clear CTA to Observatory
 */
export default function Home() {
  return (
    <main className={styles.main}>
      {/* Hero Section */}
      <section className={styles.hero} aria-label="Pulsenyx introduction">
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>Pulsenyx</h1>
          <p className={styles.heroTagline}>
            Monitor the pulse of Earth&apos;s most precious ecosystems
          </p>
          <p className={styles.heroSubtitle}>
            Real-time environmental impact tracking for sustainable tourism
          </p>
          <Link href="/observatory" className={styles.ctaButton} aria-label="Go to Observatory">
            Explore Observable Data
          </Link>
        </div>
      </section>

      {/* Visual Element Section */}
      <section className={styles.visualSection} aria-label="Data visualization">
        <div className={styles.visualContainer}>
          <svg
            className={styles.dataPattern}
            viewBox="0 0 400 300"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {/* Animated grid pattern suggesting data flow and monitoring */}
            <defs>
              <linearGradient id="gradientFlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0f172a" stopOpacity="0.3" />
                <stop offset="50%" stopColor="#0d9488" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.3" />
              </linearGradient>
              <linearGradient id="accentGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#14b8a6" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>

            {/* Grid background */}
            <g className={styles.gridPattern} opacity="0.3">
              {Array.from({ length: 5 }).map((_, i) => (
                <line
                  key={`v${i}`}
                  x1={i * 100}
                  y1="0"
                  x2={i * 100}
                  y2="300"
                  stroke="url(#gradientFlow)"
                  strokeWidth="1"
                />
              ))}
              {Array.from({ length: 4 }).map((_, i) => (
                <line
                  key={`h${i}`}
                  x1="0"
                  y1={i * 75}
                  x2="400"
                  y2={i * 75}
                  stroke="url(#gradientFlow)"
                  strokeWidth="1"
                />
              ))}
            </g>

            {/* Animated circles representing monitoring points */}
            <g className={styles.monitoringPoints}>
              <circle cx="100" cy="75" r="6" fill="url(#accentGradient)" opacity="0.8" />
              <circle cx="200" cy="150" r="8" fill="url(#accentGradient)" opacity="0.9" />
              <circle cx="300" cy="100" r="6" fill="url(#accentGradient)" opacity="0.8" />
              <circle cx="150" cy="225" r="7" fill="url(#accentGradient)" opacity="0.85" />
              <circle cx="350" cy="250" r="6" fill="url(#accentGradient)" opacity="0.8" />
            </g>

            {/* Connection lines between monitoring points */}
            <g className={styles.connectionLines} stroke="url(#accentGradient)" strokeWidth="1.5" opacity="0.4">
              <line x1="100" y1="75" x2="200" y2="150" />
              <line x1="200" y1="150" x2="300" y2="100" />
              <line x1="150" y1="225" x2="200" y2="150" />
              <line x1="300" y1="100" x2="350" y2="250" />
            </g>
          </svg>
        </div>
      </section>

      {/* Mission Section */}
      <section className={styles.missionSection} aria-label="Pulsenyx mission and vision">
        <div className={styles.missionContent}>
          <h2 className={styles.missionTitle}>Our Mission</h2>

          <article className={styles.missionArticle}>
            <p className={styles.missionParagraph}>
              Pulsenyx is dedicated to understanding and monitoring the environmental impact of tourism on Earth&apos;s
              most fragile ecosystems. Through real-time data collection and scientific analysis, we provide researchers,
              conservationists, and tourism stakeholders with the insights needed to make sustainable decisions.
            </p>

            <p className={styles.missionParagraph}>
              Our observatory network tracks biodiversity indicators, environmental stress markers, and ecosystem
              recovery patterns across monitored locations. By making this data accessible and actionable, we empower
              global communities to balance economic development with environmental preservation.
            </p>

            <p className={styles.missionParagraph}>
              Every location tells a story—discover what the data reveals about our planet&apos;s resilience and
              vulnerability.
            </p>
          </article>

          <Link href="/observatory" className={styles.secondaryLink} aria-label="Access the Observatory">
            View Real-Time Data
          </Link>
        </div>
      </section>

      {/* Call to Action Footer */}
      <section className={styles.ctaFooter} aria-label="Secondary call to action">
        <div className={styles.ctaFooterContent}>
          <h2 className={styles.ctaFooterTitle}>Ready to Explore?</h2>
          <p className={styles.ctaFooterDescription}>
            Access our comprehensive observatory and discover environmental insights from around the world.
          </p>
          <Link href="/observatory" className={styles.ctaButton} aria-label="Go to Observatory">
            Launch Observatory
          </Link>
        </div>
      </section>
    </main>
  );
}
