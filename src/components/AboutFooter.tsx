import { useState } from "react";
import { CheckCircle2, XCircle, Mail, Instagram, Youtube, Copy, Check } from "lucide-react";
import { OWNERSHIP_PASSPORT } from "../data/elevateData";

const WILL_FIND = [
  "Long-distance ownership journals across India",
  "Plain-English engineering explanations",
  "DriveLab experiments & real-world validation",
  "Raw Honda Connect & MID cluster insights",
  "Practical, experience-backed buyer guidance",
];

const WONT_FIND = [
  "Sponsored reviews or manufacturer talking points",
  "Clickbait headlines or rushed 2-hour impressions",
  "Spec-sheet battles without real road context",
  "Affiliate links or opinion presented as fact",
];

export function AboutFooter() {
  const [revealedEmail, setRevealedEmail] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleRevealEmail = () => {
    const { emailUserCodes, emailDomainCodes } = OWNERSHIP_PASSPORT.contact;
    const addr =
      String.fromCharCode(...emailUserCodes) +
      String.fromCharCode(64) +
      String.fromCharCode(...emailDomainCodes);
    setRevealedEmail(addr);
  };

  const handleCopyEmail = () => {
    if (!revealedEmail) return;
    navigator.clipboard?.writeText(revealedEmail).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {/* About / Philosophy Section */}
      <section id="about" className="py-20 sm:py-28 bg-[#07090d] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-5">
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
                Why This Journal Exists
              </div>
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-white leading-[1.04]">
                Understand before you recommend.
              </h2>
              <p className="text-sm sm:text-base text-[#b7c2d0] leading-relaxed">
                This is not a review website. It is not affiliated with Honda. It is not
                sponsored. It is an independent ownership journal documenting one{" "}
                <span className="text-white font-medium">Honda Elevate ZX CVT</span>{" "}
                through careful observation, engineering curiosity, and over{" "}
                <span className="text-white font-medium">25,249 kilometres</span> of real
                Indian driving.
              </p>
              <p className="text-sm sm:text-base text-[#9eaab6] leading-relaxed">
                Every article starts as something noticed on the road, becomes a hypothesis,
                and earns its place only after surviving long-distance trips, Honda Connect
                telemetry, and repeated real-world driving.
              </p>

              <blockquote className="rounded-2xl bg-[#11161f] border border-[#e4b04a]/30 p-5 font-serif italic text-xl text-[#f3d48c]">
                "Helping people become better buyers, better owners, and calmer drivers."
              </blockquote>
            </div>

            <div className="lg:col-span-6 grid sm:grid-cols-2 gap-4">
              <div className="rounded-3xl bg-[#11161f] border border-white/10 p-6 space-y-4">
                <div className="text-xs font-mono uppercase tracking-wider text-[#34A853]">
                  What You'll Find
                </div>
                <ul className="space-y-3">
                  {WILL_FIND.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#dbe3ec]">
                      <CheckCircle2 className="w-4 h-4 text-[#34A853] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl bg-[#11161f] border border-white/10 p-6 space-y-4">
                <div className="text-xs font-mono uppercase tracking-wider text-[#EA4335]">
                  What You Won't Find
                </div>
                <ul className="space-y-3">
                  {WONT_FIND.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#a7b3c2]">
                      <XCircle className="w-4 h-4 text-[#EA4335] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Global Editorial Footer */}
      <footer className="bg-[#05070a] border-t border-[#D9A84E]/30 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-2 max-w-lg">
              <div className="font-serif text-4xl sm:text-5xl font-semibold text-white">
                TheLongOwner
              </div>
              <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#e4b04a]">
                Independent Journal of Long-Term Honda Ownership
              </div>
              <p className="text-sm text-[#9fb0c3] pt-1">
                Documenting engineering observations, long-distance expeditions, and
                ownership discoveries from 25,249+ real-world kilometres.
              </p>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-[#9eaab6]">
                Let's Connect
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {!revealedEmail ? (
                  <button
                    type="button"
                    onClick={handleRevealEmail}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-white hover:border-[#e4b04a] transition-colors cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#e4b04a]" />
                    <span>Email the Owner</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-1.5 pl-3.5 pr-1.5 py-1 rounded-full bg-white/10 border border-[#e4b04a]/50 text-xs font-medium text-white">
                    <Mail className="w-3.5 h-3.5 text-[#e4b04a] shrink-0" />
                    <a
                      href={`mailto:${revealedEmail}`}
                      className="hover:text-[#e4b04a] transition-colors px-1"
                    >
                      {revealedEmail}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#e4b04a] text-[#07090d] text-[11px] font-bold hover:bg-[#f2c365] transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
                <a
                  href={OWNERSHIP_PASSPORT.contact.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-white hover:border-[#e4b04a] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#e4b04a]" />
                  <span>{OWNERSHIP_PASSPORT.contact.instagram}</span>
                </a>
                <a
                  href={OWNERSHIP_PASSPORT.contact.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-white hover:border-[#e4b04a] transition-colors"
                >
                  <Youtube className="w-3.5 h-3.5 text-[#e4b04a]" />
                  <span>{OWNERSHIP_PASSPORT.contact.youtube}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#7c8999]">
            <span>Independent owner project. Not affiliated with Honda Cars India.</span>
            <span>
              © 2026 TheLongOwner • Built with curiosity, 25,249 km, and countless cups of chai.
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
