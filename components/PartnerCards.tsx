"use client";
import { useT } from "@/components/LangProvider";
import "./partners.css";

export interface Partner {
  id: string;
  name: string;
  town?: string;
  offer?: string;
  logo?: string | null;
  used?: boolean;
}

const PENDING = /to be (confirmed|agreed)/i;

// "911 Cafe" gives "911", "Trove Sweets" gives "TS".
function initials(name: string) {
  const words = name.split(/\s+/).filter(Boolean);
  if (/^\d+$/.test(words[0] ?? "")) return words[0];
  return words.slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

// A town or offer that still says "to be confirmed" counts as unknown.
const known = (s?: string) => (s && !PENDING.test(s) ? s : undefined);

function waiting(t: ReturnType<typeof useT>, town?: string, offer?: string) {
  if (!town && !offer) return t("Offer and town to be confirmed");
  return !offer ? t("Offer to be confirmed") : t("Town to be confirmed");
}

// Partner cafes as plain cards: the cafe's logo (or initials), its name and status, then the offer once known.
export default function PartnerCards({ partners }: { partners: Partner[] }) {
  const t = useT();
  return (
    <ul className="partner-cards" role="list">
      {partners.map((p) => {
        const town = known(p.town);
        const offer = known(p.offer);
        return (
          <li key={p.id} className="partner-card" data-used={p.used || undefined}>
            <div className="pc-head">
              {p.logo ? (
                <img className="pc-mark" src={p.logo} width={64} height={64} alt="" decoding="async" />
              ) : (
                <span className="pc-mark is-initials" aria-hidden="true">{initials(p.name)}</span>
              )}
              <div className="pc-title">
                <strong className="pc-name"><bdi>{t.soft(p.name)}</bdi></strong>
                {town && <span className="pc-sub">{t.soft(town)}</span>}
                {(!offer || p.used) && (
                  <span className="pc-tags">
                    {!offer && <span className="pc-tag is-confirmed">{t("Confirmed partner")}</span>}
                    {p.used && <span className="pc-tag is-used">{t("Used")}</span>}
                  </span>
                )}
              </div>
            </div>
            <p className={`pc-offer${offer ? "" : " is-waiting"}`}>
              {offer ? t.soft(offer) : waiting(t, town, offer)}
              {offer && !town && <small>{waiting(t, town, offer)}</small>}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
