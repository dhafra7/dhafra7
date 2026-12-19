"use client";
import { useEffect, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import { useT } from "@/components/LangProvider";
import { STATUS_LABEL } from "@/components/status";
import type { Challenge } from "@/lib/types";

const REDUCE = "(prefers-reduced-motion: reduce)";
const CLOSE_MS = 170;

export type PhotoCredit = { author: string; source: string; licence: string; licenceUrl: string };
type Props = { challenge: Challenge; credit?: PhotoCredit };
type DialogState = "closed" | "opening" | "open" | "closing";

// A challenge card. The title button covers the whole card and opens the full description in a modal.
export default function ChallengeCard({ challenge: c, credit }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<DialogState>("closed");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  function clearPending() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }

  function openDialog() {
    const el = dialog.current;
    if (!el) return;
    clearPending();
    if (!el.open) el.showModal();
    if (window.matchMedia(REDUCE).matches) {
      setState("open");
    } else {
      setState("opening");
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = requestAnimationFrame(() => setState("open"));
      });
    }
  }

  function closeDialog() {
    const el = dialog.current;
    if (!el || !el.open) return;
    clearPending();
    if (window.matchMedia(REDUCE).matches) {
      el.close();
      setState("closed");
    } else {
      setState("closing");
      timerRef.current = setTimeout(() => {
        if (dialog.current?.open) dialog.current.close();
        setState("closed");
      }, CLOSE_MS);
    }
  }

  const t = useT();
  return (
    <article className="poster">
      <div className="still">
        <img src={`/photos/${c.id}.jpg`} alt="" width={1560} height={1040} loading="lazy" decoding="async" />
        <span>C{c.order}</span>
      </div>
      <div className="story">
        <span className="label">{t(c.type)}</span>
        <h3>
          <button type="button" className="open" aria-haspopup="dialog" onClick={openDialog}>
            {t(c.title)}
          </button>
        </h3>
        {c.status !== "scheduled" && <p className={`badge ${c.status}`}>{t(STATUS_LABEL[c.status])}</p>}
        <span className="go" aria-hidden="true">{t("Details")} <Arrow /></span>
      </div>
      <dialog
        ref={dialog}
        className="challenge-dialog"
        data-state={state}
        aria-labelledby={`${c.id}-title`}
        onCancel={(e) => {
          e.preventDefault();
          closeDialog();
        }}
        onClick={(e) => e.target === e.currentTarget && closeDialog()}
      >
        <div className="still">
          <img src={`/photos/${c.id}.jpg`} alt="" width={1560} height={1040} loading="lazy" decoding="async" />
          <span>C{c.order}</span>
          {credit && (
            <small className="credit">
              {t("Photo:")} <a href={credit.source} target="_blank" rel="noreferrer">{credit.author}</a>,{" "}
              <a href={credit.licenceUrl} target="_blank" rel="noreferrer">{credit.licence}</a>
            </small>
          )}
        </div>
        <div className="body">
          <span className="label">{t(c.type)}</span>
          <h3 id={`${c.id}-title`}>{t(c.title)}</h3>
          {c.description.split("\n").map((line) => t(line)).map((line) => {
            // Lines read "Label: text"; the label is shown in bold.
            const m = line.match(/^([^:]{3,30}):\s(.+)$/);
            return m ? <p key={line}><b>{m[1]}</b><br />{m[2]}</p> : <p key={line}>{line}</p>;
          })}
          <small>{t("Judges: {role}", { role: t(c.judgeRole) })}</small>
          <form
            method="dialog"
            onSubmit={(e) => {
              e.preventDefault();
              closeDialog();
            }}
          >
            <button className="btn" autoFocus>{t("Close")}</button>
          </form>
        </div>
      </dialog>
    </article>
  );
}
