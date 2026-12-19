import Image from "next/image";
import "./partners.css";

export interface Partner {
  id: string;
  name: string;
  town?: string;
  offer?: string;
  // Path of a logo image under /public. Without one the card shows the cafe's initials.
  logo?: string;
}

// "911 Cafe" gives "911", "Trove Sweets" gives "TS".
function initials(name: string) {
  const words = name.split(/\s+/).filter(Boolean);
  if (/^\d+$/.test(words[0] ?? "")) return words[0];
  return words.slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

// One card per partner cafe: its mark, name and town, then its offer once one is agreed.
export default function PartnerCards({ partners }: { partners: Partner[] }) {
  return (
    <ul className="partner-cards" role="list">
      {partners.map((p) => (
        <li key={p.id} className="partner-card">
          <span className={`partner-mark${p.logo ? " has-logo" : ""}`} aria-hidden="true">
            {p.logo ? <Image src={p.logo} alt="" width={56} height={56} unoptimized /> : initials(p.name)}
          </span>
          <div className="partner-body">
            <strong className="partner-name">{p.name}</strong>
            {p.town && <span className="partner-town">{p.town}</span>}
            {p.offer ? (
              <p className="partner-offer">{p.offer}</p>
            ) : (
              <span className="partner-status">
                <svg viewBox="0 0 12 10" width="12" height="10" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M1 5l3.5 3.5L11 1" /></svg>
                Confirmed partner
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
