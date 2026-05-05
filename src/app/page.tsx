import Link from "next/link";
import { Logo } from "@/components/ui";
import styles from "./Landing.module.css";

export default function Home() {
  return (
    <div className={styles.container}>
      {/* Navigation */}
      <nav className={styles.nav}>
        <div className={styles.navInner}>
          <Link href="/" className={styles.navLogo}>
            <div className={styles.navLogoIcon}>
              <Logo size="sm" showText={false} />
            </div>
            TerraLens
          </Link>
          <div className={styles.navActions}>
            <Link href="/login" className={styles.navLink}>
              Sign In
            </Link>
            <Link href="/register" className={styles.navLink}>
              Register
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className={styles.sectionOne}>
        <div className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroBadge}>
              <span className={styles.heroBadgeDot} />
              AI-Powered Survey Reporting
            </div>
            <h1 className={styles.heroTitle}>
              Professional Drone Survey
              <br />
              <span className={styles.heroTitleAccent}>Reports in Minutes</span>
            </h1>
            <p className={styles.heroSubtitle}>
              Upload drone photos, tag observations, and let AI generate professional survey reports. 
              Built for surveyors, engineers, and environmental consultants.
            </p>
            <div className={styles.heroCtas}>
              <Link href="/register" className="btn-primary">
                Get Started Free
              </Link>
              <Link href="#how-it-works" className="btn-secondary">
                See How It Works
              </Link>
            </div>
            <p className={styles.heroNote}>
              No credit card required. Start with 3 free reports.
            </p>
          </div>
        </div>

        {/* Trust Bar */}
        <div className={styles.trustBar}>
          <div className={styles.trustBarInner}>
            <div className={styles.trustItem}>
              <div className={styles.trustIconWrap}>
                <span className={styles.trustIcon}>✓</span>
              </div>
              Secure S3 Storage
            </div>
            <div className={styles.trustItem}>
              <div className={styles.trustIconWrap}>
                <span className={styles.trustIcon}>✓</span>
              </div>
              AI-Powered Analysis
            </div>
            <div className={styles.trustItem}>
              <div className={styles.trustIconWrap}>
                <span className={styles.trustIcon}>✓</span>
              </div>
              PDF Export Ready
            </div>
            <div className={styles.trustItem}>
              <div className={styles.trustIconWrap}>
                <span className={styles.trustIcon}>✓</span>
              </div>
              GDPR Compliant
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={`${styles.section} ${styles.sectionAlt}`} id="features">
        <div className={styles.sectionInner}>
          <span className={styles.sectionLabel}>Features</span>
          <h2 className={styles.sectionTitle}>Everything You Need for Survey Reporting</h2>
          <p className={styles.sectionSubtitle}>
            From photo upload to professional PDF export — TerraLens handles the entire workflow.
          </p>
          <div className={styles.featuresGrid}>
            <div className={styles.featureCard}>
              <div className={styles.featureIconWrap}>
                <span>📷</span>
              </div>
              <h3 className={styles.featureTitle}>Smart Photo Upload</h3>
              <p className={styles.featureDesc}>
                Drag-and-drop upload with automatic categorization. Supports JPEG, PNG, WebP, and HEIC formats.
              </p>
            </div>
            <div className={styles.featureCard}>
              <div className={styles.featureIconWrap}>
                <span>🏷️</span>
              </div>
              <h3 className={styles.featureTitle}>AI Content Generation</h3>
              <p className={styles.featureDesc}>
                Claude AI analyzes your photos and field notes to generate professional captions, findings, and recommendations.
              </p>
            </div>
            <div className={styles.featureCard}>
              <div className={styles.featureIconWrap}>
                <span>📄</span>
              </div>
              <h3 className={styles.featureTitle}>Professional PDF Export</h3>
              <p className={styles.featureDesc}>
                Export polished, branded reports as PDF. Includes executive summary, detailed observations, and disclaimer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className={styles.section} id="how-it-works">
        <div className={styles.sectionInner}>
          <span className={styles.sectionLabel}>How It Works</span>
          <h2 className={styles.sectionTitle}>5 Simple Steps to Your Report</h2>
          <div className={styles.stepsGrid}>
            <div className={styles.stepCard}>
              <div className={styles.stepNumber}>1</div>
              <h3 className={styles.stepTitle}>Create Report</h3>
              <p className={styles.stepDesc}>
                Select your client, choose a template (Agriculture, Construction, or Environmental), and set the survey date.
              </p>
            </div>
            <div className={styles.stepCard}>
              <div className={styles.stepNumber}>2</div>
              <h3 className={styles.stepTitle}>Upload Photos</h3>
              <p className={styles.stepDesc}>
                Drag and drop drone photos. Supports batch upload with progress tracking.
              </p>
            </div>
            <div className={styles.stepCard}>
              <div className={styles.stepNumber}>3</div>
              <h3 className={styles.stepTitle}>Tag Observations</h3>
              <p className={styles.stepDesc}>
                Categorize photos and add field notes. AI uses this context for generation.
              </p>
            </div>
            <div className={styles.stepCard}>
              <div className={styles.stepNumber}>4</div>
              <h3 className={styles.stepTitle}>AI Generation</h3>
              <p className={styles.stepDesc}>
                Watch as Claude AI generates captions, findings, and recommendations for each photo.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <div className={styles.ctaTitle}>Ready to Transform Your Survey Workflow?</div>
        <p className={styles.ctaSubtitle}>
          Join surveyors and engineers who are already using TerraLens to save hours on report writing.
        </p>
        <div className={styles.ctaActions}>
          <Link href="/register" className={styles.ctaBtnPrimary}>
            Start Free Trial
          </Link>
          <Link href="/login" className={styles.ctaBtnSecondary}>
            Sign In
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <Link href="/" className={styles.footerLogo}>
            <Logo size="sm" showText={false} />
            TerraLens
          </Link>
          <div className={styles.footerLinks}>
            <Link href="/login" className={styles.footerLink}>Sign In</Link>
            <Link href="/register" className={styles.footerLink}>Register</Link>
          </div>
          <p className={styles.footerCopy}>© 2026 TerraLens. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
