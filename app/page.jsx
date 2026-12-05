"use client";

import { useState } from "react";
import {
  ArrowRight, ShieldCheck, LockKeyhole, PackageCheck, Search,
  Fingerprint, FileSearch, Trophy, ChevronRight, Menu, X,
  Globe2, BadgeCheck, Eye, Star, ArrowUpRight
} from "lucide-react";

const cases = [
  { id: "ICD-CASE-001", title: "The Blackwood Disappearance", type: "COLD CASE", level: "ADVANCED", text: "A vanished heir. A sealed estate. Seven conflicting accounts. Reconstruct the final 48 hours.", art: "estate", stamp: "REOPENED" },
  { id: "ICD-CASE-002", title: "The Last Transmission", type: "INTELLIGENCE FILE", level: "INTERMEDIATE", text: "An intercepted message was never meant to be decoded. Every symbol leaves a trail.", art: "radio", stamp: "CLASSIFIED" },
  { id: "ICD-CASE-003", title: "A Study in Red Ledger", type: "FINANCIAL CRIME", level: "EXPERT", text: "A missing ledger, impossible transactions and a witness who remembers too much.", art: "ledger", stamp: "EVIDENCE" }
];

const steps = [
  { icon: PackageCheck, n: "01", title: "Secure your case", text: "Receive an official ICD case file, verify its unique serial and unlock your investigation." },
  { icon: FileSearch, n: "02", title: "Investigate the evidence", text: "Examine documents, photographs, timelines and witness statements. Connect every detail." },
  { icon: Trophy, n: "03", title: "Submit your verdict", text: "Build your conclusion, support it with evidence and submit it for Directorate review." }
];

function Seal({ children }) { return <span className="seal">{children}</span>; }

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const nav = [{ label: "The Directorate", href: "#directorate" }, { label: "Case Files", href: "#cases" }, { label: "The Process", href: "#process" }, { label: "The Archives", href: "#archives" }];
  function join(e) { e.preventDefault(); setNotice("Agent registration will open when the secure Directorate portal is activated."); }
  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#" aria-label="ICD home"><img src="/icd-logo.png" alt="ICD Investigation & Case Directorate" /><span className="brand-copy"><b>ICD</b><small>INVESTIGATION &amp; CASE DIRECTORATE</small></span></a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X/> : <Menu/>}</button>
        <nav className={menuOpen ? "nav-links open" : "nav-links"}>{nav.map(item => <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>)}</nav>
        <a className="nav-cta" href="#agent-access">AGENT ACCESS <ArrowUpRight size={15}/></a>
      </header>

      <section className="hero">
        <div className="hero-image" />
        <div className="hero-shade" />
        <div className="hero-content">
          <div className="eyebrow"><span/> DIRECTORATE OPERATIONS <span className="eyebrow-line"/></div>
          <h1>Every detail<br/>leaves a <em>trace.</em></h1>
          <p className="hero-lead">The truth is rarely on the surface. Enter a world of evidence, unanswered questions and cases waiting for the right mind.</p>
          <div className="hero-actions"><a className="button-gold" href="#cases">EXPLORE CASE FILES <ArrowRight size={17}/></a><a className="button-outline" href="#process">HOW IT WORKS</a></div>
          <div className="hero-foot"><span><ShieldCheck size={16}/> AUTHENTICATED CASE MATERIALS</span><span><LockKeyhole size={15}/> RESTRICTED ACCESS</span></div>
        </div>
        <div className="hero-index"><span>FIELD DOSSIER</span><b>001 / 026</b><i/></div>
      </section>

      <section className="cred-strip" id="directorate">
        <div><Fingerprint/><span><b>UNIQUE AGENT IDENTITY</b><small>Your record. Your reputation.</small></span></div>
        <div><LockKeyhole/><span><b>VERIFIED CASE ACCESS</b><small>Every file has a key.</small></span></div>
        <div><FileSearch/><span><b>EVIDENCE-LED INQUIRY</b><small>Nothing without a reason.</small></span></div>
        <div><Trophy/><span><b>MERIT &amp; RECOGNITION</b><small>Earn your place in history.</small></span></div>
      </section>

      <section className="section cases-section" id="cases">
        <div className="section-heading"><div><div className="eyebrow"><span/> THE CASE ARCHIVE</div><h2>Some truths refuse<br/>to stay <em>buried.</em></h2></div><p>Carefully constructed investigations. Tangible evidence. Complex questions. Each case is an invitation to think beyond the obvious.</p></div>
        <div className="case-grid">{cases.map((c, i) => <article className="case-card" key={c.id}>
          <div className={"case-art " + c.art}><div className="art-grain"/><span className="file-number">{c.id}</span><Seal>{c.stamp}</Seal><div className="art-object">{i===0 ? <><div className="house-shape"/><div className="moon"/></> : i===1 ? <><div className="radio-shape"/><div className="signal-lines"/></> : <><div className="book-shape"/><div className="ink-mark"/></>}</div><span className="art-caption">DIRECTORATE EVIDENCE UNIT</span></div>
          <div className="case-info"><div className="case-meta"><span>{c.type}</span><span>{c.level}</span></div><h3>{c.title}</h3><p>{c.text}</p><div className="case-bottom"><span>CASE FILE <b>{String(i+1).padStart(3,"0")}</b></span><span className="locked"><LockKeyhole size={13}/> ACCESS RESTRICTED</span></div></div>
        </article>)}</div>
        <div className="archive-note"><span> <Eye size={16}/> </span><p>Case access is granted to verified owners only. Each physical case carries a unique serial number for secure activation.</p><a href="#agent-access">UNDERSTAND ACCESS <ArrowRight size={15}/></a></div>
      </section>

      <section className="process-section" id="process"><div className="process-inner">
        <div className="eyebrow"><span/> THE INVESTIGATIVE METHOD</div><h2>Three stages.<br/><em>One pursuit.</em></h2>
        <p className="process-intro">An investigation is only as strong as the method behind it. The Directorate gives every agent a clear path from first contact to final finding.</p>
        <div className="steps">{steps.map(({icon:Icon,n,title,text})=><div className="step" key={n}><div className="step-top"><Icon/><span>{n}</span></div><h3>{title}</h3><p>{text}</p><div className="step-rule"/></div>)}</div>
      </div></section>

      <section className="quote-section" id="archives"><div className="quote-mark">“</div><blockquote>Facts do not cease to exist because they are ignored.</blockquote><p>THE DIRECTORATE PRINCIPLE</p><div className="quote-line"/></section>

      <section className="agent-section" id="agent-access"><div className="agent-panel"><div className="agent-emblem"><img src="/icd-logo.png" alt="ICD insignia"/></div><div className="agent-copy"><div className="eyebrow"><span/> THE DIRECTORATE AWAITS</div><h2>Your investigation<br/>begins <em>here.</em></h2><p>Registration and secure agent access will be available through the Directorate portal. Prepare to establish your identity and claim your first case.</p><form onSubmit={join}><input aria-label="Email address" type="email" placeholder="Your email address" value={email} onChange={e=>setEmail(e.target.value)} required/><button type="submit">REQUEST ACCESS <ArrowRight size={16}/></button></form>{notice && <small className="notice">{notice}</small>}</div></div></section>

      <footer className="footer"><div className="footer-main"><div className="footer-brand"><a className="brand" href="#"><img src="/icd-logo.png" alt="ICD insignia"/><span className="brand-copy"><b>ICD</b><small>INVESTIGATION &amp; CASE DIRECTORATE</small></span></a><p>An independent case-solving experience built for curious minds, careful reasoning and the pursuit of truth.</p></div><div className="footer-col"><b>DIRECTORATE</b><a href="#directorate">Our principles</a><a href="#process">How it works</a><a href="#cases">Case archive</a></div><div className="footer-col"><b>AGENTS</b><a href="#agent-access">Agent access</a><a href="#agent-access">Registration</a><a href="#archives">Recognition</a></div><div className="footer-col"><b>INFORMATION</b><a href="#footer-note">Privacy</a><a href="#footer-note">Terms of use</a><a href="mailto:contact@icd-directorate.com">Contact</a></div></div><div className="footer-bottom" id="footer-note"><span>© {new Date().getFullYear()} INVESTIGATION &amp; CASE DIRECTORATE</span><span><Globe2 size={14}/> AN INDEPENDENT FICTIONAL CASE-SOLVING EXPERIENCE</span><span>INVESTIGATE · ANALYSE · DELIVER</span></div></footer>
    </main>
  );
}