import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata = {
  title: `${SITE.name} — Online Video & Voice Doctor Consultation`,
  description: "Consult a registered doctor by video or voice from home.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', margin: 0, color: "#0F172A" }}>
        <style>{`@media print { .site-footer { display: none !important; } }`}</style>
        {children}
        <footer
          className="site-footer"
          style={{
            borderTop: "1px solid #E2E8F0",
            background: "#F8FAFC",
            color: "#475569",
            padding: "28px 16px",
            textAlign: "center",
            fontSize: 14,
          }}
        >
          <nav style={{ display: "flex", flexWrap: "wrap", gap: "10px 20px", justifyContent: "center", marginBottom: 10 }}>
            <Link href="/about" style={{ color: "inherit", textDecoration: "none" }}>About us</Link>
            <Link href="/contact" style={{ color: "inherit", textDecoration: "none" }}>Contact us</Link>
            <Link href="/pricing" style={{ color: "inherit", textDecoration: "none" }}>Pricing</Link>
            <Link href="/terms" style={{ color: "inherit", textDecoration: "none" }}>Terms and Conditions</Link>
            <Link href="/privacy" style={{ color: "inherit", textDecoration: "none" }}>Privacy Policy</Link>
            <Link href="/refund" style={{ color: "inherit", textDecoration: "none" }}>Refund and Cancellation</Link>
            <Link href="/doctor/login" style={{ color: "#0F4C5C", fontWeight: 600, textDecoration: "none" }}>Doctor login / sign up</Link>
            <Link href="/admin/login" style={{ color: "inherit", textDecoration: "none" }}>Admin login</Link>
          </nav>
          <p style={{ margin: 0, fontSize: 13, color: "#64748B" }}>
            © {new Date().getFullYear()} {SITE.name}. Not for medical emergencies — in an emergency, call 112.
          </p>
        </footer>
      </body>
    </html>
  );
}
