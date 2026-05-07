import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import {
  Camera,
  FileText,
  Zap,
  Shield,
  Download,
  CheckCircle,
  ArrowRight,
  Layers,
  BarChart2,
  Clock,
} from 'lucide-react';
import type { Metadata } from 'next';
import styles from './Landing.module.css';

export const metadata: Metadata = {
  title: 'TerraLens — AI-Powered Drone Survey Reports',
  description:
    'Turn drone photos into professional survey reports in minutes. TerraLens uses AI to generate detailed findings, recommendations, and PDF exports for agriculture, construction, and environmental surveys.',
};

export default function LandingPage() {
  return (
    <>
      {/* ── NAV ──────────────────────────────────────────── */}
      <nav className={styles.nav} aria-label="Main navigation">
        <div className={styles.navInner}>
          <Link href="/" style={{ textDecoration: 'none' }} aria-label="TerraLens home">
            <Logo size="md" />
          </Link>

          <div className={styles.navLinks}>
            <Link href="#hero-heading" className={styles.navLink}>
              Home
            </Link>
            <Link href="#features-heading" className={styles.navLink}>
              Features
            </Link>
            <Link href="#how-heading" className={styles.navLink}>
              How it works
            </Link>
          </div>

          <div className={styles.navActions}>
            <Link href="/login" className={styles.navLink}>
              Sign in
            </Link>
            <Link href="/register" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <main>
        <div className={styles.sectionOne}>
          <div className={styles.sectionOneInner} />
          {/* ── HERO ─────────────────────────────────────────── */}
          <section className={styles.hero} aria-labelledby="hero-heading">
            <div className={styles.heroInner}>
              <div className={styles.heroBadge} aria-hidden="true">
                <span className={styles.heroBadgeDot} />
                AI-Powered Survey Reporting
              </div>

              <h1 id="hero-heading" className={styles.heroTitle}>
                Turn Survey Photos into<br />
                <span className={styles.heroTitleAccent}>Client-Ready Reports</span>
                {' '}in Minutes
              </h1>

              <p className={styles.heroSubtitle}>
                Upload your survey photos, add field notes, and let TerraLens generate
                structured findings, recommendations, and client-ready reports in minutes.
              </p>

               <div className={styles.heroCtas}>
                 <Link href="/register" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                   Get started for free
                   <ArrowRight size={16} style={{ marginLeft: '6px' }} />
                 </Link>
               </div>

              <p className={styles.heroNote}>No credit card required · Get started for free</p>
            </div>
          </section>

          {/* ── TRUST BAR ────────────────────────────────────── */}
          <div className={styles.trustBar} aria-label="Key platform features">
            <div className={styles.trustBarTicker}>
              <div className={styles.trustBarTrack}>
                <div className={styles.trustItem}>
                  <Shield size={20} className={styles.trustIcon} aria-hidden="true" />
                  Secure file storage
                </div>
                <div className={styles.trustItem}>
                  <Zap size={20} className={styles.trustIcon} aria-hidden="true" />
                  AI in seconds, not hours
                </div>
                <div className={styles.trustItem}>
                  <Download size={20} className={styles.trustIcon} aria-hidden="true" />
                  Export-ready PDF reports
                </div>
                <div className={styles.trustItem}>
                  <Layers size={20} className={styles.trustIcon} aria-hidden="true" />
                  Agriculture, construction &amp; environmental
                </div>
                {/* Duplicate for infinite effect */}
                <div className={styles.trustItem}>
                  <Shield size={20} className={styles.trustIcon} aria-hidden="true" />
                  Secure file storage
                </div>
                <div className={styles.trustItem}>
                  <Zap size={20} className={styles.trustIcon} aria-hidden="true" />
                  AI in seconds, not hours
                </div>
                <div className={styles.trustItem}>
                  <Download size={20} className={styles.trustIcon} aria-hidden="true" />
                  Export-ready PDF reports
                </div>
                <div className={styles.trustItem}>
                  <Layers size={20} className={styles.trustIcon} aria-hidden="true" />
                  Agriculture, construction &amp; environmental
                </div>
              </div>
            </div>
          </div>
         </div>

         {/* ── SPACER ────────────────────────────────────────── */}
         <div style={{ height: '4rem' }} />

         {/* ── FEATURES ─────────────────────────────────────── */}
        <section
          className={`${styles.section} ${styles.sectionAlt}`}
          aria-labelledby="features-heading"
        >
          <div className={styles.sectionInner}>
            <span className={styles.sectionLabel}>Features</span>
            <h2 id="features-heading" className={styles.sectionTitle}>
              Everything you need to deliver faster
            </h2>
            <p className={styles.sectionSubtitle}>
              One workflow from field to client — upload, tag, generate, export.
            </p>

            <div className={styles.featuresGrid}>
              <div className={styles.featureCard}>
                <div className={styles.featureIconWrap} aria-hidden="true">
                  <Camera size={20} />
                </div>
                <h3 className={styles.featureTitle}>Drag-and-drop photo upload</h3>
                <p className={styles.featureDesc}>
                  Upload up to 50 photos per report. Supports JPEG, PNG, WebP, and HEIC.
                  Stored securely and never shared.
                </p>
              </div>

              <div className={styles.featureCard}>
                <div className={styles.featureIconWrap} aria-hidden="true">
                  <Layers size={20} />
                </div>
                <h3 className={styles.featureTitle}>Smart field tagging</h3>
                <p className={styles.featureDesc}>
                  Tag each photo with categories like crop health, erosion, boundary markers,
                  or infrastructure damage — then add concise field notes.
                </p>
              </div>

              <div className={styles.featureCard}>
                <div className={styles.featureIconWrap} aria-hidden="true">
                  <Zap size={20} />
                </div>
                <h3 className={styles.featureTitle}>AI-generated findings</h3>
                <p className={styles.featureDesc}>
                  Our AI reads your field notes and category tags to generate a professional
                  caption, technical finding, and actionable recommendation for every photo.
                </p>
              </div>

              <div className={styles.featureCard}>
                <div className={styles.featureIconWrap} aria-hidden="true">
                  <FileText size={20} />
                </div>
                <h3 className={styles.featureTitle}>Editable report preview</h3>
                <p className={styles.featureDesc}>
                  Review and refine every section inline before export. Reorder photos, edit
                  AI outputs, and customise the summary — all auto-saved.
                </p>
              </div>

              <div className={styles.featureCard}>
                <div className={styles.featureIconWrap} aria-hidden="true">
                  <Download size={20} />
                </div>
                <h3 className={styles.featureTitle}>One-click PDF export</h3>
                <p className={styles.featureDesc}>
                  Export a polished, A4 PDF with your logo, client details, photo findings,
                  and summary — ready to send the moment the survey wraps up.
                </p>
              </div>

              <div className={styles.featureCard}>
                <div className={styles.featureIconWrap} aria-hidden="true">
                  <BarChart2 size={20} />
                </div>
                <h3 className={styles.featureTitle}>Version history</h3>
                <p className={styles.featureDesc}>
                  Every exported report is snapshotted. Restore any prior version or compare
                  changes across site visits with full audit history.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── HOW IT WORKS ─────────────────────────────────── */}
        <section className={styles.section} aria-labelledby="how-heading">
          <div className={styles.sectionInner}>
            <span className={styles.sectionLabel}>How it works</span>
            <h2 id="how-heading" className={styles.sectionTitle}>
              From survey to report in 4 steps
            </h2>
            <p className={styles.sectionSubtitle}>
              A streamlined workflow built around how surveyors actually work in the field.
            </p>

            <div className={styles.stepsGrid}>
              <div className={styles.stepCard}>
                <div className={styles.stepNumber} aria-label="Step 1">1</div>
                <h3 className={styles.stepTitle}>Create a report</h3>
                <p className={styles.stepDesc}>
                  Select a client, choose a survey template (agriculture, construction, or
                  environmental), and set the survey date.
                </p>
              </div>

              <div className={styles.stepCard}>
                <div className={styles.stepNumber} aria-label="Step 2">2</div>
                <h3 className={styles.stepTitle}>Upload drone photos</h3>
                <p className={styles.stepDesc}>
                  Drop in your field photos. Drag to reorder, and add a short field note to
                  each image to guide the AI.
                </p>
              </div>

              <div className={styles.stepCard}>
                <div className={styles.stepNumber} aria-label="Step 3">3</div>
                <h3 className={styles.stepTitle}>Generate with AI</h3>
                <p className={styles.stepDesc}>
                  Hit Generate — TerraLens writes a caption, finding, and recommendation for
                  every photo, then drafts a full report summary.
                </p>
              </div>

              <div className={styles.stepCard}>
                <div className={styles.stepNumber} aria-label="Step 4">4</div>
                <h3 className={styles.stepTitle}>Preview &amp; export</h3>
                <p className={styles.stepDesc}>
                  Edit any section inline, then export a client-ready PDF in one click.
                  Every export is version-controlled automatically.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── REPORT PREVIEW MOCKUP ─────────────────────────── */}
        <section
          className={`${styles.previewSection} ${styles.sectionAlt}`}
          aria-labelledby="preview-heading"
        >
          <div className={styles.previewInner}>
            <div className={styles.previewText}>
              <span className={styles.sectionLabel}>Report quality</span>
              <h2 id="preview-heading" className={styles.sectionTitle}>
                Reports your clients actually trust
              </h2>
              <p className={styles.sectionSubtitle} style={{ marginBottom: 0 }}>
                Every report generated by TerraLens is structured, professional, and ready
                for client delivery — not a raw AI dump.
              </p>

              <ul className={styles.previewList} aria-label="Report quality features">
                {[
                  'Per-photo captions, findings, and recommendations',
                  'Executive summary and closing remarks',
                  'Category colour-coding and tagging',
                  'A4 PDF with logo, client name, and survey date',
                  'Mandatory AI disclaimer on every export',
                ].map((item) => (
                  <li key={item} className={styles.previewListItem}>
                    <CheckCircle
                      size={16}
                      className={styles.previewCheckIcon}
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Decorative report mockup */}
            <div className={styles.previewMockup} aria-hidden="true">
              <div className={styles.mockupHeader}>
                <p className={styles.mockupHeaderTitle}>Site Survey Report — Farmland A</p>
                <span className={styles.mockupHeaderDate}>12 April 2026</span>
              </div>
              <div className={styles.mockupBody}>
                {[
                  { tag: 'Crop Health', wide: true },
                  { tag: 'Erosion', wide: false },
                  { tag: 'Boundary', wide: false },
                ].map(({ tag, wide }) => (
                  <div key={tag}>
                    <div className={styles.mockupPhotoRow}>
                      <div className={styles.mockupPhoto}>
                        <Camera size={20} aria-hidden="true" />
                      </div>
                      <div className={styles.mockupContent}>
                        <span className={styles.mockupTag}>{tag}</span>
                        <div className={`${styles.mockupLine} ${styles.mockupLineLong}`} />
                        <div className={`${styles.mockupLine} ${wide ? styles.mockupLineMed : styles.mockupLineShort}`} />
                        <div className={`${styles.mockupLine} ${styles.mockupLineLong}`} />
                      </div>
                    </div>
                    <div className={styles.mockupDivider} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA BANNER ───────────────────────────────────── */}
        <section className={styles.ctaSection} aria-labelledby="cta-heading">
          <div className={styles.sectionInner}>
            <h2 id="cta-heading" className={styles.ctaTitle}>
              Ready to cut report time in half?
            </h2>
            <p className={styles.ctaSubtitle}>
              Join surveyors who use TerraLens to deliver faster, higher-quality reports
              without the hours of manual write-up.
            </p>

            <div className={styles.ctaActions}>
              <Link href="/register" className={styles.ctaBtnPrimary} id="cta-get-started">
                Get started free
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/login" className={styles.ctaBtnSecondary} id="cta-sign-in">
                Already have an account? Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ── FOOTER ───────────────────────────────────────── */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <Link href="/" className={styles.footerLogo} aria-label="TerraLens home">
            <Logo size="sm" showText={false} />
            TerraLens
          </Link>

          <nav className={styles.footerLinks} aria-label="Footer navigation">
            <Link href="/login" className={styles.footerLink}>Sign in</Link>
            <Link href="/register" className={styles.footerLink}>Register</Link>
          </nav>

          <p className={styles.footerCopy}>
            © {new Date().getFullYear()} TerraLens. AI-generated reports should be verified
            by a qualified professional.
          </p>
        </div>
      </footer>
    </>
  );
}
