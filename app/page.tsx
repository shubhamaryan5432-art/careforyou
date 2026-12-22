import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { SITE } from "@/lib/site";
import HealthTip from "@/components/HealthTip";
import Concerns from "@/components/Concerns";

async function signOut() {
  "use server";
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect("/");
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
.cf-page{--ink:#172b35;--muted:#66777d;--teal:#176b67;--teal-dark:#104d4a;--mint:#dcece6;--paper:#f7f5ef;--white:#fff;--line:#e5e7e1;color:var(--ink);background:var(--paper);font-family:'DM Sans',Arial,sans-serif;line-height:1.55;min-height:100vh;overflow:hidden}
.cf-page *{box-sizing:border-box}.cf-page a{text-decoration:none;color:inherit}.cf-wrap{width:min(1180px,calc(100% - 48px));margin:auto}
.cf-top{background:#153f3d;color:#eaf4ef;font-size:12px;letter-spacing:.04em}.cf-top .cf-wrap{min-height:34px;display:flex;align-items:center;justify-content:space-between;gap:12px}.cf-nav{background:rgba(247,245,239,.94);backdrop-filter:blur(16px);position:sticky;top:0;z-index:30;border-bottom:1px solid rgba(23,43,53,.08)}.cf-navin{height:78px;display:flex;align-items:center;justify-content:space-between;gap:24px}.cf-logo{display:flex;align-items:center;gap:11px;font:800 21px Manrope,sans-serif;letter-spacing:-.06em}.cf-mark{width:38px;height:38px;border-radius:13px;background:var(--teal);color:white;display:grid;place-items:center;font-size:22px;box-shadow:0 7px 18px #176b6730}.cf-navlinks{display:flex;align-items:center;gap:29px;color:#53666b;font-size:13px;font-weight:600}.cf-navlinks a:hover{color:var(--teal)}.cf-actions{display:flex;align-items:center;gap:10px}.cf-btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;border-radius:5px;padding:13px 19px;font-size:13px;font-weight:700;transition:.2s;white-space:nowrap;border:1px solid transparent}.cf-primary{background:var(--teal);color:#fff!important}.cf-primary:hover{background:var(--teal-dark);transform:translateY(-2px)}.cf-outline{border-color:#cbd5d0;color:var(--ink)!important;background:transparent}.cf-outline:hover{border-color:var(--teal);color:var(--teal)!important}.cf-textlink{font-size:13px;font-weight:700;color:var(--teal)!important}
.cf-hero{padding:66px 0 82px;position:relative;background:var(--paper)}.cf-hero:before{content:'';position:absolute;width:560px;height:560px;border-radius:50%;background:#e8eee6;right:-180px;top:-200px;opacity:.7}.cf-herogrid{display:grid;grid-template-columns:1fr 1.03fr;align-items:center;gap:48px;position:relative}.cf-copy{padding:20px 0 24px}.cf-eyebrow{display:inline-flex;align-items:center;gap:10px;color:var(--teal);font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;margin-bottom:24px}.cf-eyebrow:before{content:'';width:28px;height:1px;background:var(--teal)}.cf-h1{font:800 clamp(42px,5.2vw,69px)/1.08 Manrope,sans-serif;letter-spacing:-.065em;margin:0 0 22px;max-width:600px}.cf-h1 em{font-style:normal;color:var(--teal)}.cf-lead{color:var(--muted);font-size:16px;line-height:1.8;max-width:490px;margin:0 0 30px}.cf-herobuttons{display:flex;align-items:center;gap:22px;flex-wrap:wrap;margin-bottom:40px}.cf-herobuttons .cf-btn{padding:16px 23px}.cf-proof{display:flex;align-items:center;gap:14px;color:#607176;font-size:12px}.cf-avatars{display:flex;padding-left:4px}.cf-avatars span{width:29px;height:29px;border-radius:50%;border:2px solid var(--paper);margin-left:-5px;background:#c9d9d2;display:grid;place-items:center;font-size:11px}.cf-proof strong{color:var(--ink)}
.cf-visual{min-height:520px;position:relative}.cf-photo{position:absolute;inset:0 0 0 36px;border-radius:190px 8px 8px 8px;overflow:hidden;background:#dce9e4}.cf-photo img{width:100%;height:100%;object-fit:cover;object-position:65% center;display:block}.cf-photo:after{content:'';position:absolute;inset:45% 0 0;background:linear-gradient(transparent,rgba(13,45,43,.35))}.cf-photo-label{position:absolute;bottom:28px;right:28px;color:#fff;z-index:2;font:700 13px Manrope,sans-serif;letter-spacing:.03em}.cf-float{position:absolute;z-index:3;background:#fff;box-shadow:0 18px 50px #183b3420;border:1px solid #e8ede8;padding:17px 19px}.cf-float-top{left:0;top:52px;border-radius:4px;display:flex;align-items:center;gap:12px}.cf-float-icon{width:38px;height:38px;border-radius:50%;background:var(--mint);display:grid;place-items:center;color:var(--teal);font-size:18px}.cf-float-top b,.cf-float-bottom b{display:block;font:700 13px Manrope}.cf-float-top small,.cf-float-bottom small{color:var(--muted);font-size:11px}.cf-float-bottom{right:-12px;bottom:42px;border-radius:4px;max-width:225px}.cf-float-bottom strong{font:800 24px Manrope;color:var(--teal);display:block}.cf-round{position:absolute;right:8px;top:20px;width:92px;height:92px;border:1px solid #a9c5b8;border-radius:50%;z-index:2;display:grid;place-items:center;text-align:center;color:var(--teal);font-size:9px;letter-spacing:.1em;font-weight:800;transform:rotate(12deg)}
.cf-strip{background:#e8eee6;padding:22px 0}.cf-stripin{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap}.cf-strip-label{font-size:10px;font-weight:800;letter-spacing:.15em;color:#71817b;text-transform:uppercase}.cf-trust{display:flex;align-items:center;gap:9px;color:#36534f;font-size:12px;font-weight:700}.cf-check{width:23px;height:23px;border-radius:50%;background:#cbded4;color:var(--teal);display:grid;place-items:center}
.cf-section{padding:92px 0}.cf-section-head{display:flex;justify-content:space-between;align-items:end;gap:30px;margin-bottom:38px}.cf-kicker{color:var(--teal);font-size:10px;letter-spacing:.17em;font-weight:800;text-transform:uppercase}.cf-h2{font:800 clamp(30px,3.6vw,46px)/1.14 Manrope,sans-serif;letter-spacing:-.055em;margin:12px 0 0}.cf-section-desc{max-width:360px;color:var(--muted);font-size:13px;line-height:1.8;margin:0}.cf-special-grid{display:grid;grid-template-columns:1.35fr 1fr;gap:18px}.cf-special{padding:30px;border:1px solid var(--line);background:#fff;min-height:235px;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;transition:.2s}.cf-special:hover{transform:translateY(-4px);box-shadow:0 16px 40px #183b3410}.cf-special-main{background:#e3eee7;border-color:#e3eee7}.cf-special-top{display:flex;justify-content:space-between;width:100%;align-items:flex-start}.cf-special-icon{width:46px;height:46px;background:#fff;border-radius:50%;display:grid;place-items:center;font-size:20px}.cf-coming{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#87938d;font-weight:800}.cf-special h3{font:800 23px Manrope;margin:24px 0 8px;letter-spacing:-.04em}.cf-special p{margin:0;color:#61716d;font-size:13px;max-width:470px;line-height:1.8}.cf-special-foot{width:100%;display:flex;justify-content:space-between;align-items:center;margin-top:25px}.cf-arrow{font-size:22px;color:var(--teal)}
.cf-health{background:#fff}.cf-howgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}.cf-step{padding:30px 30px 34px 0;position:relative}.cf-step+.cf-step{border-left:1px solid var(--line);padding-left:30px}.cf-stepno{font:700 12px Manrope;color:var(--teal);letter-spacing:.12em}.cf-step h3{font:800 18px Manrope;margin:28px 0 10px}.cf-step p{font-size:13px;color:var(--muted);line-height:1.8;margin:0;max-width:290px}.cf-step-symbol{font-size:23px;color:var(--teal);margin-top:26px}
.cf-cta{background:#153f3d;color:#fff;padding:62px 0}.cf-ctain{display:flex;align-items:center;justify-content:space-between;gap:35px}.cf-cta .cf-kicker{color:#a9d1bf}.cf-cta h2{font:800 clamp(29px,3.5vw,43px)/1.15 Manrope;letter-spacing:-.05em;margin:12px 0}.cf-cta p{color:#c4d8cf;font-size:13px;max-width:570px;margin:0}.cf-cta .cf-btn{background:#dcece6;color:#153f3d!important}.cf-account{margin-top:30px;background:#fff;border:1px solid var(--line);padding:20px 22px;display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap}.cf-account-links{display:flex;gap:9px;flex-wrap:wrap}.cf-account-links form{margin:0}.cf-footer{background:#102f2e;color:#d7e5dd;padding:26px 0;font-size:11px}.cf-footerin{display:flex;justify-content:space-between;gap:15px;flex-wrap:wrap}.cf-muted{color:#a9c0b5}
@media(max-width:900px){.cf-herogrid{grid-template-columns:1fr;gap:24px}.cf-copy{padding-top:0}.cf-visual{min-height:440px}.cf-photo{left:22px}.cf-round{right:0}.cf-section-head{align-items:flex-start;flex-direction:column}.cf-special-grid{grid-template-columns:1fr 1fr}.cf-navlinks{gap:15px}}
@media(max-width:650px){.cf-wrap{width:min(100% - 32px,1180px)}.cf-top .cf-wrap{justify-content:center;text-align:center}.cf-top .cf-wrap span:last-child{display:none}.cf-navin{height:66px}.cf-navlinks{display:none}.cf-actions .cf-outline{display:none}.cf-btn{padding:12px 14px}.cf-hero{padding:45px 0 55px}.cf-h1{font-size:43px}.cf-lead{font-size:14px}.cf-herobuttons{gap:15px;margin-bottom:28px}.cf-visual{min-height:360px}.cf-photo{inset:0 0 0 17px;border-radius:125px 5px 5px 5px}.cf-float-top{top:25px;padding:12px}.cf-float-bottom{right:-4px;bottom:18px;padding:13px;max-width:185px}.cf-round{width:70px;height:70px;font-size:7px;right:-4px}.cf-stripin{justify-content:flex-start;gap:14px 22px}.cf-strip-label{width:100%}.cf-section{padding:65px 0}.cf-special-grid,.cf-howgrid{grid-template-columns:1fr}.cf-special{min-height:205px;padding:24px}.cf-step,.cf-step+.cf-step{border-left:0;border-bottom:1px solid var(--line);padding:25px 0}.cf-step h3{margin:15px 0 8px}.cf-step-symbol{margin-top:15px}.cf-ctain{align-items:flex-start;flex-direction:column}.cf-cta{padding:48px 0}.cf-account{align-items:flex-start}.cf-account-links{width:100%}.cf-account-links .cf-btn{flex:1}.cf-footerin{flex-direction:column}}
`;

export default async function Home() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  let role = "";
  let fullName = "";
  let regNo = "";
  if (user) {
    const { data } = await sb.from("profiles").select("role, full_name, registration_no").eq("id", user.id).single();
    role = data?.role ?? "";
    fullName = data?.full_name ?? "";
    regNo = data?.registration_no ?? "";
  }
  const isPatientView = role !== "doctor" && role !== "admin";
  const steps = [
    ["01", "Choose your doctor", "Explore available doctors and select a consultation time that works for you.", "⌕"],
    ["02", "Book securely", "Confirm your appointment with a simple, secure online payment.", "↗"],
    ["03", "Get the care you need", "Connect by video or voice and access your digital prescription online.", "＋"],
  ];

  return (
    <div className="cf-page">
      <style>{css}</style>
      <div className="cf-top"><div className="cf-wrap"><span>THOUGHTFUL CARE. WHEREVER YOU ARE.</span><span>Private online consultations · Video & voice</span></div></div>
      <header className="cf-nav"><div className="cf-wrap cf-navin">
        <Link href="/" className="cf-logo"><span className="cf-mark">✚</span><span>{SITE.name}</span></Link>
        <nav className="cf-navlinks" aria-label="Primary navigation"><a href="#care">Our care</a><a href="#how">How it works</a><Link href="/pricing">Pricing</Link><Link href="/about">About</Link><Link href="/contact">Contact</Link></nav>
        <div className="cf-actions">{user ? <Link href="/appointments" className="cf-btn cf-outline">My appointments</Link> : <Link href="/login" className="cf-btn cf-outline">Log in</Link>}{isPatientView && <Link href="/doctors" className="cf-btn cf-primary">Find a doctor <span>↗</span></Link>}</div>
      </div></header>

      <main>
        <section className="cf-hero"><div className="cf-wrap cf-herogrid">
          <div className="cf-copy"><div className="cf-eyebrow">Healthcare, made more human</div>
            <h1 className="cf-h1">Good health starts with <em>a conversation.</em></h1>
            <p className="cf-lead">Speak with a registered medical practitioner from the comfort of home. Thoughtful medical guidance, secure consultations and digital prescriptions — without the waiting room.</p>
            <div className="cf-herobuttons">{isPatientView && <Link href="/doctors" className="cf-btn cf-primary">Book a consultation <span>↗</span></Link>}<a href="#how" className="cf-textlink">How it works&nbsp; →</a></div>
            <div className="cf-proof"><div className="cf-avatars"><span>✚</span><span>♡</span><span>＋</span></div><span><strong>Care that fits your day.</strong><br/>Simple, private and accessible.</span></div>
          </div>
          <div className="cf-visual"><div className="cf-photo"><img src="/doctor-hero.png" alt="Doctor ready for an online consultation"/><div className="cf-photo-label">CARE THAT COMES TO YOU</div></div>
            <div className="cf-float cf-float-top"><span className="cf-float-icon">✚</span><span><b>Doctor-led care</b><small>Personal, one-to-one guidance</small></span></div>
            <div className="cf-round">YOUR HEALTH<br/>COMES FIRST</div>
            <div className="cf-float cf-float-bottom"><small>Consult from wherever you are</small><strong>Care, connected.</strong><b>Video · Voice · Digital Rx</b></div>
          </div>
        </div></section>

        <section className="cf-strip"><div className="cf-wrap cf-stripin"><span className="cf-strip-label">A better way to access care</span><span className="cf-trust"><i className="cf-check">✓</i> Registered doctors</span><span className="cf-trust"><i className="cf-check">✓</i> Secure online booking</span><span className="cf-trust"><i className="cf-check">✓</i> Digital prescriptions</span></div></section>

        <section id="care" className="cf-section"><div className="cf-wrap"><div className="cf-section-head"><div><div className="cf-kicker">Find the right care</div><h2 className="cf-h2">Start with what<br/>you need today.</h2></div><p className="cf-section-desc">Choose a care option to explore available doctors and book a consultation. We’re building a more connected healthcare experience, one step at a time.</p></div>
          <div className="cf-special-grid"><Link href="/doctors" className="cf-special cf-special-main"><div className="cf-special-top"><span className="cf-special-icon">✚</span><span className="cf-coming">Available now · Online</span></div><div><h3>General Physician</h3><p>For everyday health concerns, fever, infections, fatigue, blood pressure follow-ups and more.</p></div><div className="cf-special-foot"><span className="cf-textlink">Explore doctors & book</span><span className="cf-arrow">↗</span></div></Link>
            <div className="cf-special"><div className="cf-special-top"><span className="cf-special-icon">⌁</span><span className="cf-coming">Coming soon</span></div><div><h3>Dental Surgeon</h3><p>Guidance for toothache, gum concerns, sensitivity and dental second opinions.</p></div><div className="cf-special-foot"><span className="cf-coming">More care options on the way</span><span className="cf-arrow">＋</span></div></div></div>
        </div></section>

        <div className="cf-health"><HealthTip/><Concerns/></div>

        <section id="how" className="cf-section"><div className="cf-wrap"><div className="cf-section-head"><div><div className="cf-kicker">Simple by design</div><h2 className="cf-h2">Care in three<br/>clear steps.</h2></div><p className="cf-section-desc">From choosing a doctor to receiving your prescription, your online consultation is designed to feel straightforward.</p></div>
          <div className="cf-howgrid">{steps.map(([num,title,desc,symbol])=><div className="cf-step" key={num}><div className="cf-stepno">STEP {num}</div><h3>{title}</h3><p>{desc}</p><div className="cf-step-symbol">{symbol}</div></div>)}</div>
        </div></section>

        <section className="cf-cta"><div className="cf-wrap cf-ctain"><div><div className="cf-kicker">A little closer to better health</div><h2>Whenever you need care,<br/>we’re here to help.</h2><p>Connect with registered doctors through private video and voice consultations, and access your digital prescriptions online.</p></div>{isPatientView && <Link href="/doctors" className="cf-btn">Find a doctor&nbsp; ↗</Link>}</div></section>

        {user && <section className="cf-wrap"><div className="cf-account"><div><div className="cf-kicker">Your account</div><strong>{fullName || (role === "patient" ? <Link href="/welcome">Add your name</Link> : "Welcome back")}</strong><div className="cf-muted" style={{fontSize:12}}>{regNo ? `Patient ID: ${regNo}` : "Manage your care and appointments"}</div></div><div className="cf-account-links">
          <Link href="/appointments" className="cf-btn cf-primary">My appointments</Link>
          {role === "patient" && <><Link href="/prescriptions" className="cf-btn cf-outline">Prescriptions</Link><Link href="/profile" className="cf-btn cf-outline">My profile</Link></>}
          {role === "doctor" && <><Link href="/doctor/slots" className="cf-btn cf-outline">Available times</Link><Link href="/doctor/profile" className="cf-btn cf-outline">Doctor profile</Link><Link href="/doctor/coupons" className="cf-btn cf-outline">Coupons</Link></>}
          {role === "admin" && <Link href="/admin" className="cf-btn cf-outline">Admin dashboard</Link>}
          <form action={signOut}><button type="submit" className="cf-btn cf-outline">Sign out</button></form>
        </div></div></section>}
      </main>
      <footer className="cf-footer"><div className="cf-wrap cf-footerin"><span>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</span><span className="cf-muted">Thoughtful care, wherever you are.</span></div></footer>
    </div>
  );
}
