"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import QRCode from "qrcode";
import { TeamMascot } from "@/components/EmirateIcon";
import Logo from "@/components/Logo";
import { EMIRATE_CODE, TEAM_COLOR, TEAM_GLOW, TEAM_MASCOT_LABEL } from "@/lib/brand";
import { useT } from "@/components/LangProvider";
import { emirateName } from "@/lib/i18n";
import { EMIRATE_ARABIC } from "@/lib/types";
import type { FanPass } from "@/lib/fanpass";
import "./fanpass.css";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

// The fan pass as a collectible ticket: the team side on top, a white tear-off stub with the QR and code below.
// Its QR opens the partner cafe screen with the code filled in.
export default function FanPassCard({ pass }: { pass: FanPass }) {
  const [qr, setQr] = useState("");
  const card = useRef<HTMLElement>(null);
  const t = useT();
  const ar = t.lang === "ar";

  useEffect(() => {
    const link = `${window.location.origin}/cafe?code=${pass.id}`;
    QRCode.toString(link, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#160804", light: "#ffffff" } }).then(setQr);
  }, [pass.id]);

  function tilt(e: React.PointerEvent) {
    const el = card.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${clamp((px - 0.5) * 12, -6, 6)}deg`);
    el.style.setProperty("--rx", `${clamp((0.5 - py) * 12, -6, 6)}deg`);
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
  }

  function settle() {
    const el = card.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }

  return (
    <article
      className="fan-pass"
      ref={card}
      aria-label={t("Fan pass for Team {emirate}", { emirate: emirateName(pass.emirate, t.lang) })}
      onPointerMove={tilt}
      onPointerLeave={settle}
      style={{ "--team": TEAM_COLOR[pass.emirate], "--team-glow": TEAM_GLOW[pass.emirate] } as CSSProperties}
    >
      <div className="fan-pass-main">
        <span className="fan-pass-ghost" aria-hidden="true"><TeamMascot emirate={pass.emirate} size={220} className="fan-pass-ghost-icon" /></span>
        <div className="fan-pass-top">
          <span className="fan-pass-label"><Logo size={15} className="fan-pass-mark" />{t("Dhafra7 fan pass")}</span>
          <span className="fan-pass-code-badge">{EMIRATE_CODE[pass.emirate]}</span>
        </div>
        <div className="fan-pass-crest">
          <span className="fan-pass-medallion"><TeamMascot emirate={pass.emirate} size={40} className="fan-pass-icon" /></span>
          {ar
            ? <span className="fan-pass-ar" lang="en" dir="ltr">{pass.emirate}</span>
            : <span className="fan-pass-ar" lang="ar" dir="rtl">{EMIRATE_ARABIC[pass.emirate]}</span>}
        </div>
        <div className="fan-pass-team">
          <small>{t("I support")}</small>
          <strong>{t("Team {emirate}", { emirate: emirateName(pass.emirate, t.lang) })}</strong>
          <span className="fan-pass-mascot">{t(TEAM_MASCOT_LABEL[pass.emirate])}</span>
        </div>
        <div className="fan-pass-foil" aria-hidden="true" />
      </div>
      <div className="fan-pass-stub">
        <div className="fan-qr" role="img" aria-label={t("QR code for the cafe")} dangerouslySetInnerHTML={{ __html: qr }} />
        <dl className="fan-pass-details">
          {pass.fanName && (
            <div>
              <dt>{t("Fan")}</dt>
              <dd className="fan-pass-holder">{pass.fanName}</dd>
            </div>
          )}
          <div>
            <dt>{t("Pass code")}</dt>
            <dd><code dir="ltr">{pass.id}</code></dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
