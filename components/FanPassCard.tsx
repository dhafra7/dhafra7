"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { TeamMascot } from "@/components/EmirateIcon";
import { EMIRATE_ARABIC } from "@/lib/types";
import type { FanPass } from "@/lib/fanpass";
import "./fanpass.css";

// The fan pass as a card. Its QR opens the partner cafe screen with the code filled in.
export default function FanPassCard({ pass }: { pass: FanPass }) {
  const [qr, setQr] = useState("");
  useEffect(() => {
    const link = `${window.location.origin}/cafe?code=${pass.id}`;
    QRCode.toString(link, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#2a0f06", light: "#ffffff" } }).then(setQr);
  }, [pass.id]);
  return (
    <article className="fan-pass">
      <div className="fan-pass-top">
        <span className="fan-pass-label">Dhafra7 fan pass</span>
        <span className="fan-pass-ar" lang="ar" dir="rtl">{EMIRATE_ARABIC[pass.emirate]}</span>
      </div>
      <div className="fan-pass-team">
        <TeamMascot emirate={pass.emirate} size={54} className="fan-pass-icon" />
        <div>
          <small>I support</small>
          <strong>Team {pass.emirate}</strong>
          {pass.fanName && <span>{pass.fanName}</span>}
        </div>
      </div>
      <div className="fan-pass-code">
        <div className="fan-qr" role="img" aria-label="QR code for the cafe" dangerouslySetInnerHTML={{ __html: qr }} />
        <div>
          <small>Pass code</small>
          <code>{pass.id}</code>
        </div>
      </div>
    </article>
  );
}
