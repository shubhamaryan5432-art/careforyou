import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { SITE } from "@/lib/site";
import HealthTip from "@/components/HealthTip";
import Concerns from "@/components/Concerns";
import Snowfall from "@/components/Snowfall";

async function signOut() {
  "use server";
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect("/");
}

const css = `
  .cb-page {
    --primary: #4A0E1F;
    --primary-hover: #360916;
    --primary-light: #F8ECEF;
    --accent: #6E1530;
    --accent-hover: #591026;
    --bg-main: #F8FAFC;
    --bg-tint: #FBF4F5;
    --surface: #FFFFFF;
    --text-main: #0F172A;
    --text-muted: #475569;
    --text-light: #64748B;
    --border: #E2E8F0;
    --success: #6E1530;
    --shadow-sm: 0 1px 3px rgba(15, 23, 42, 0.05);
    --shadow-md: 0 10px 25px -5px rgba(74, 14, 31, 0.08), 0 4px 10px -2px rgba(15, 23, 42, 0.04);
    --shadow-lg: 0 20px 35px -10px rgba(74, 14, 31, 0.14);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
    color: var(--text-main);
    background: var(--bg-main);
    line-height: 1.55;
    min-height: 100vh;
  }

  .cb-page * {
    box-sizing: border-box;
  }

  .cb-page a {
    text-decoration: none;
    color: inherit;
  }

  .cb-container {
    width: 100%;
    max-width: 1160px;
    margin: 0 auto;
    padding: 0 24px;
  }

  /* Buttons */
  .cb-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-weight: 600;
    font-size: 0.94rem;
    padding: 12px 22px;
    border-radius: 9999px;
    border: 1px solid transparent;
    cursor: pointer;
    transition: all 0.2s ease;
    white-space: nowrap;
  }

  .cb-btn-primary {
    background: var(--primary);
    color: #FFFFFF !important;
    box-shadow: 0 4px 12px rgba(74, 14, 31, 0.18);
  }

  .cb-btn-primary:hover {
    background: var(--primary-hover);
    transform: translateY(-1px);
  }

  .cb-btn-accent {
    background: var(--accent);
    color: #FFFFFF !important;
    box-shadow: 0 4px 12px rgba(110, 21, 48, 0.22);
  }

  .cb-btn-accent:hover {
    background: var(--accent-hover);
    transform: translateY(-1px);
  }

  .cb-btn-outline {
    background: var(--surface);
    color: var(--primary) !important;
    border-color: var(--border);
  }

  .cb-btn-outline:hover {
    border-color: var(--primary);
    background: var(--primary-light);
  }

  .cb-btn-sm {
    padding: 8px 16px;
    font-size: 0.875rem;
  }

  /* Sticky Navbar */
  .cb-nav {
    position: sticky;
    top: 0;
    z-index: 50;
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
  }

  .cb-nav-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 74px;
    gap: 16px;
  }

  .cb-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 800;
    font-size: 1.28rem;
    color: var(--primary) !important;
    letter-spacing: -0.02em;
  }

  .cb-brand-badge {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    color: #fff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 1.1rem;
  }

  .cb-links {
    display: flex;
    align-items: center;
    gap: 26px;
  }

  .cb-links a {
    font-size: 0.92rem;
    font-weight: 500;
    color: var(--text-muted);
    transition: color 0.15s;
  }

  .cb-links a:hover {
    color: var(--primary);
  }

  .cb-nav-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  /* Hero */
  .cb-hero {
    padding: 52px 0 72px;
    background: radial-gradient(circle at 85% 15%, rgba(110, 21, 48, 0.09), transparent 45%),
                linear-gradient(180deg, #FFFFFF 0%, var(--bg-main) 100%);
  }

  .cb-hero-grid {
    display: grid;
    grid-template-columns: 1.12fr 0.88fr;
    gap: 44px;
    align-items: center;
  }

  .cb-live-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: var(--bg-tint);
    border: 1px solid rgba(110, 21, 48, 0.25);
    color: var(--primary);
    padding: 6px 14px;
    border-radius: 9999px;
    font-size: 0.83rem;
    font-weight: 600;
    margin-bottom: 18px;
  }

  .cb-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--success);
    box-shadow: 0 0 0 4px rgba(110, 21, 48, 0.18);
  }

  .cb-hero h1 {
    font-size: clamp(2.15rem, 4vw, 3.25rem);
    font-weight: 800;
    line-height: 1.13;
    letter-spacing: -0.025em;
    margin: 0 0 16px;
    color: var(--text-main);
  }

  .cb-hero h1 span {
    color: var(--primary);
  }

  .cb-hero-sub {
    font-size: 1.06rem;
    color: var(--text-muted);
    max-width: 540px;
    margin: 0 0 28px;
  }

  /* Quick Consult Cards */
  .cb-quick-stack {
    display: grid;
    gap: 12px;
    margin-bottom: 24px;
  }

  .cb-quick-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 16px 20px;
    box-shadow: var(--shadow-sm);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    transition: all 0.2s ease;
  }

  .cb-quick-card:hover {
    border-color: var(--accent);
    box-shadow: var(--shadow-md);
    transform: translateY(-2px);
  }

  .cb-quick-left {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .cb-quick-icon {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: var(--primary-light);
    color: var(--primary);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.3rem;
    flex-shrink: 0;
  }

  .cb-quick-meta {
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--accent);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .cb-quick-title {
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--text-main);
  }

  .cb-quick-sub {
    font-size: 0.84rem;
    color: var(--text-muted);
  }

  .cb-trust-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 18px;
    font-size: 0.85rem;
    color: var(--text-muted);
    font-weight: 500;
  }

  .cb-trust-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  /* Hero Visual Card */
  .cb-preview-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 24px;
    padding: 18px;
    box-shadow: var(--shadow-lg);
  }

  .cb-video-stage {
    position: relative;
    border-radius: 18px;
    overflow: hidden;
    background: linear-gradient(155deg, #4A0E1F 0%, #591026 60%, #6E1530 100%);
    height: 330px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 16px;
    color: #fff;
  }

  .cb-stage-top {
    position: relative;
    z-index: 2;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }

  .cb-badge-dark {
    background: rgba(15, 23, 42, 0.52);
    backdrop-filter: blur(8px);
    padding: 5px 12px;
    border-radius: 9999px;
    font-size: 0.76rem;
    font-weight: 600;
  }

  .cb-badge-live {
    background: rgba(110, 21, 48, 0.9);
    padding: 4px 10px;
    border-radius: 9999px;
    font-size: 0.74rem;
    font-weight: 700;
  }

  .cb-doc-center {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    margin: auto 0;
  }

  .cb-doc-photo {
    width: 112px;
    height: 112px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid rgba(255, 255, 255, 0.9);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
    margin-bottom: 12px;
    background: #F8ECEF;
  }

  .cb-stage-bottom {
    position: relative;
    z-index: 2;
    display: flex;
    justify-content: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .cb-mini-chip {
    background: rgba(255, 255, 255, 0.16);
    backdrop-filter: blur(6px);
    padding: 5px 12px;
    border-radius: 9999px;
    font-size: 0.78rem;
    font-weight: 500;
  }

  .cb-rx-bar {
    margin-top: 14px;
    background: var(--bg-tint);
    border: 1px solid rgba(110, 21, 48, 0.22);
    border-radius: 14px;
    padding: 13px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  /* Sections */
  .cb-section {
    padding: 72px 0;
  }

  .cb-section-tint {
    background: var(--bg-tint);
    border-top: 1px solid rgba(74, 14, 31, 0.06);
    border-bottom: 1px solid rgba(74, 14, 31, 0.06);
  }

  .cb-sec-head {
    text-align: center;
    max-width: 620px;
    margin: 0 auto 44px;
  }

  .cb-kicker {
    display: inline-block;
    font-size: 0.78rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--accent);
    margin-bottom: 8px;
  }

  .cb-sec-head h2 {
    font-size: clamp(1.7rem, 3vw, 2.25rem);
    font-weight: 800;
    letter-spacing: -0.02em;
    margin: 0 0 10px;
  }

  .cb-sec-head p {
    color: var(--text-muted);
    margin: 0;
    font-size: 1rem;
  }

  .cb-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }

  .cb-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
  }

  .cb-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 28px 24px;
    box-shadow: var(--shadow-sm);
    transition: all 0.2s ease;
  }

  .cb-card:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-md);
    border-color: rgba(74, 14, 31, 0.25);
  }

  .cb-step-num {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--primary);
    color: #fff;
    font-weight: 700;
    font-size: 0.92rem;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
  }

  .cb-card h3 {
    font-size: 1.15rem;
    font-weight: 700;
    margin: 0 0 8px;
  }

  .cb-card p {
    margin: 0;
    color: var(--text-muted);
    font-size: 0.94rem;
  }

  /* Security Banner */
  .cb-banner {
    background: var(--primary);
    color: #fff;
    border-radius: 20px;
    padding: 36px 40px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 28px;
    flex-wrap: wrap;
  }

  .cb-banner h3 {
    font-size: 1.45rem;
    margin: 0 0 8px;
  }

  .cb-banner p {
    margin: 0;
    opacity: 0.9;
    max-width: 600px;
    font-size: 0.95rem;
  }

  /* Signed-in Account Bar */
  .cb-account-box {
    background: var(--surface);
    border: 1px solid var(--border);
    border-left: 4px solid var(--accent);
    border-radius: 16px;
    padding: 22px 24px;
    margin: 32px 0 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
    box-shadow: var(--shadow-sm);
  }

  .cb-account-links {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
  }

  @media (max-width: 960px) {
    .cb-hero-grid {
      grid-template-columns: 1fr;
      gap: 32px;
    }
    .cb-grid-3,
    .cb-grid-2 {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 720px) {
    .cb-links {
      display: none;
    }
    .cb-quick-card {
      flex-direction: column;
      align-items: flex-start;
    }
    .cb-quick-card .cb-btn {
      width: 100%;
    }
    .cb-banner {
      padding: 28px 24px;
    }
  }
`;

export default async function Home() {
  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();

  let role = "";
  let fullName = "";
  let regNo = "";
  let photoUrl = "";
  if (user) {
    const { data } = await sb
      .from("profiles")
      .select("role, full_name, registration_no")
      .eq("id", user.id)
      .single();
    role = data?.role ?? "";
    fullName = data?.full_name ?? "";
    regNo = data?.registration_no ?? "";
    const { data: sg } = await sb.storage.from("avatars").createSignedUrl(`${user.id}/avatar.jpg`, 3600);
    photoUrl = sg?.signedUrl ?? "";
  }
    const isPatientView = role !== "doctor" && role !== "admin";

  const steps = [
    [
      "1",
      "Choose a Doctor & Slot",
      "Browse registered doctors and pick an available time slot that fits your schedule.",
    ],
    [
      "2",
      "Pay Securely by UPI",
      "Confirm your appointment instantaneously using any UPI app with transparent fees.",
    ],
    [
      "3",
      "Consult & Get Digital Rx",
      "Join your private video/voice consultation and download your signed prescription online.",
    ],
  ];

  return (
    <div className="cb-page">
      <style>{css}</style>
      <Snowfall />

      {/* Sticky Navigation */}
      <header className="cb-nav">
        <div className="cb-container cb-nav-inner">
          <Link href="/" className="cb-brand">
            <span className="cb-brand-badge">✚</span>
            <span>{SITE.name}</span>
          </Link>

          <nav className="cb-links" aria-label="Primary">
            <a href="#specialities">Specialities</a>
            <a href="#how">How it works</a>
            <Link href="/pricing">Pricing</Link>
            <Link href="/about">About us</Link>
            <Link href="/contact">Contact</Link>
          </nav>

          <div className="cb-nav-actions">
            {user ? (
              <Link href="/appointments" className="cb-btn cb-btn-outline cb-btn-sm">
                My Appointments
              </Link>
            ) : (
              <Link href="/login" className="cb-btn cb-btn-outline cb-btn-sm">
                Patient Login
              </Link>
            )}
                        {isPatientView && (
              <Link href="/doctors" className="cb-btn cb-btn-primary cb-btn-sm">
                Consult Now
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="cb-hero">
        <div className="cb-container cb-hero-grid">
          <div>
            <div className="cb-live-pill">
              <span className="cb-dot" />
              <span>Registered Doctors Online • Video & Voice</span>
            </div>

            <h1>
              Consult a trusted doctor online <span>from home</span>.
            </h1>

            <p className="cb-hero-sub">
              Skip waiting rooms and travel. Choose a registered doctor, pay securely by UPI, and receive your digital prescription right
              after your call.
            </p>

            {/* Direct Specialty Booking Cards */}
            <div className="cb-quick-stack">
              <div className="cb-quick-card">
                <div className="cb-quick-left">
                  <div className="cb-quick-icon">🩺</div>
                  <div>
                    <div className="cb-quick-meta">Video / Voice • From {SITE.fee}</div>
                    <div className="cb-quick-title">General Physician</div>
                    <div className="cb-quick-sub">
                      Fever, cold, infections, fatigue, BP & everyday healthcare
                    </div>
                  </div>
                </div>
                {isPatientView && (
                <Link href="/doctors" className="cb-btn cb-btn-accent cb-btn-sm">
                  Book Now →
                </Link>
                )}
              </div>

              <div className="cb-quick-card">
                <div className="cb-quick-left">
                  <div className="cb-quick-icon">🦷</div>
                  <div>
                    <div className="cb-quick-meta">Coming soon</div>
                    <div className="cb-quick-title">Dental Surgeon</div>
                    <div className="cb-quick-sub">
                      Toothache, gum care, sensitivity & second opinions
                    </div>
                  </div>
                </div>
                                <span className="cb-btn cb-btn-outline cb-btn-sm" style={{ opacity: 0.6, cursor: "default", pointerEvents: "none" }}>
                  Coming soon
                </span>
              </div>
            </div>

            <div className="cb-trust-strip">
              <span className="cb-trust-item">🔒 Private & Encrypted</span>
              <span className="cb-trust-item">💳 Instant UPI Payment</span>
              <span className="cb-trust-item">📄 Signed Digital Prescription</span>
            </div>
          </div>

          {/* Right Live Preview Card */}
          <div>
            <div className="cb-preview-card">
              <div className="cb-video-stage">
                <div className="cb-stage-top">
                  <span className="cb-badge-dark">🔒 Private Teleconsultation</span>
                  <span className="cb-badge-live">● HD Video / Voice</span>
                </div>

                <div className="cb-doc-center">
                  <img
                    src="/doctor.jpg"
                    alt="Registered Doctor on Care for You"
                    className="cb-doc-photo"
                  />
                  <strong style={{ fontSize: "1.12rem" }}>
                    Registered Medical Practitioners
                  </strong>
                  <span style={{ fontSize: "0.84rem", opacity: 0.9 }}>
                    Verified credentials • Direct 1-on-1 consultation
                  </span>
                </div>

                <div className="cb-stage-bottom">
                  <span className="cb-mini-chip">💳 Pay by UPI</span>
                  <span className="cb-mini-chip">⚡ Easy Slot Booking</span>
                </div>
              </div>

              <div className="cb-rx-bar">
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>
                    📄 Instant Digital e-Prescription
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                    Printable & downloadable from your Appointments dashboard
                  </div>
                </div>
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    color: "var(--success)",
                    background: "#F6E1E6",
                    padding: "4px 10px",
                    borderRadius: "9999px",
                  }}
                >
                  Verified
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specialities Section */}
      <section id="specialities" className="cb-section">
        <div className="cb-container">
          <div className="cb-sec-head">
            <span className="cb-kicker">Available Departments</span>
            <h2>Our Clinical Specialities</h2>
            <p>
              Select a department to view available doctors, experience, and consultation
              fees. More specialities will be added soon.
            </p>
          </div>

          <div className="cb-grid-2">
            <div className="cb-card">
              <div className="cb-quick-icon" style={{ marginBottom: 16 }}>
                🩺
              </div>
              <h3>General Physician</h3>
              <p style={{ marginBottom: 18 }}>
                Comprehensive online consultation for general medical problems, seasonal
                illnesses, chronic condition follow-ups, and preventive healthcare.
              </p>
              {isPatientView && (
                <Link href="/doctors" className="cb-btn cb-btn-primary cb-btn-sm">
                View General Physicians →
              </Link>
                )}
            </div>

            <div className="cb-card">
              <div className="cb-quick-icon" style={{ marginBottom: 16 }}>
                🦷
              </div>
              <h3>Dental Surgeon</h3>
              <p style={{ marginBottom: 18 }}>
                Prompt guidance for dental pain, swelling, oral hygiene, medication
                advice, and pre-procedure evaluations from home.
              </p>
              <span className="cb-btn cb-btn-outline cb-btn-sm" style={{ opacity: 0.6, cursor: "default", pointerEvents: "none" }}>
                Coming soon
              </span>
            </div>
          </div>
        </div>
      </section>

            <HealthTip />
            {isPatientView && <Concerns />}
      {/* How It Works */}
      <section id="how" className="cb-section cb-section-tint">
        <div className="cb-container">
          <div className="cb-sec-head">
            <span className="cb-kicker">Simple 3-Step Care</span>
            <h2>How {SITE.name} Works</h2>
            <p>
              Book and complete your consultation smoothly from your phone or computer.
            </p>
          </div>

          <div className="cb-grid-3">
            {steps.map(([num, title, desc]) => (
              <div key={num} className="cb-card">
                <div className="cb-step-num">{num}</div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About & CTA Banner */}
      <section className="cb-section">
        <div className="cb-container">
          <div className="cb-banner">
            <div>
              <h3>Quality healthcare without travelling or waiting rooms</h3>
              <p>
                {SITE.name} connects you directly with registered doctors for private
                video and voice consultations, complete with digital prescriptions.{" "}
                <Link
                  href="/about"
                  style={{ textDecoration: "underline", fontWeight: 600 }}
                >
                  Learn more about us
                </Link>
              </p>
            </div>
            {isPatientView && (
              <Link href="/doctors" className="cb-btn cb-btn-accent">
                Find a Doctor Now
              </Link>
            )}
          </div>

          {/* Authenticated User Quick Dashboard */}
          {user && (
            <div className="cb-account-box">
              <div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-light)", fontWeight: 600 }}>
                  SIGNED IN AS
                </div>
                <div style={{ fontWeight: 700, fontSize: "0.98rem" }}>
                {fullName || (role === "patient" ? <Link href="/welcome" style={{ textDecoration: "underline" }}>Add your name</Link> : "Your account")}
                </div>
                <div style={{ fontSize: "0.85rem", color: "var(--text-light)" }}>
                  {regNo ? `Patient ID: ${regNo}` : ""}
                </div>
              </div>

              <div className="cb-account-links">
                <Link href="/appointments" className="cb-btn cb-btn-primary cb-btn-sm">
                  My Appointments
                                  {role === "patient" && (
                  <Link href="/prescriptions" className="cb-btn cb-btn-outline cb-btn-sm">
                    My Prescriptions
                  </Link>
                )}
                                  {role === "patient" && (
                  <Link href="/profile" className="cb-btn cb-btn-outline cb-btn-sm">
                    My Profile
                  </Link>
                )}
                </Link>

                {role === "doctor" && (
                  <>
                    <Link href="/doctor/slots" className="cb-btn cb-btn-outline cb-btn-sm">
                      My Available Times
                    </Link>
                    <Link href="/doctor/profile" className="cb-btn cb-btn-outline cb-btn-sm">
                      My Doctor Profile
                    </Link>
                                        <Link href="/doctor/coupons" className="cb-btn cb-btn-outline cb-btn-sm">
                      My Coupons
                    </Link>
                  </>
                )}

                {role === "admin" && (
                  <Link href="/admin" className="cb-btn cb-btn-outline cb-btn-sm">
                    Admin Dashboard
                  </Link>
                )}

                <Link href="/walk-in" className="cb-btn cb-btn-outline cb-btn-sm">
                  {role === "patient" ? "My Clinic Visits" : "Walk-in Patients"}
                </Link>

                <form action={signOut} style={{ margin: 0 }}>
                  <button type="submit" className="cb-btn cb-btn-outline cb-btn-sm">
                    Sign out
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
