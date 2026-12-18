"use client";
import Image from "next/image";
import { useRef } from "react";
import Arrow from "@/components/Arrow";
import { STATUS_LABEL } from "@/components/status";
import type { Challenge } from "@/lib/types";

export type PhotoCredit = { author: string; source: string; licence: string; licenceUrl: string };
type Props = { challenge: Challenge; credit?: PhotoCredit };

// A challenge card. The title button covers the whole card and opens the full description in a modal.
export default function ChallengeCard({ challenge: c, credit }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <article className="poster">
      <div className="still">
        <Image src={`/photos/${c.id}.jpg`} alt="" fill unoptimized />
        <span>C{c.order}</span>
      </div>
      <div className="story">
        <span className="label">{c.type}</span>
        <h3>
          <button type="button" className="open" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
            {c.title}
          </button>
        </h3>
        {c.status !== "scheduled" && <p className={`badge ${c.status}`}>{STATUS_LABEL[c.status]}</p>}
        <span className="go" aria-hidden="true">Details <Arrow /></span>
      </div>
      <dialog
        ref={dialog}
        className="challenge-dialog"
        aria-labelledby={`${c.id}-title`}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="still">
          <Image src={`/photos/${c.id}.jpg`} alt="" fill unoptimized />
          <span>C{c.order}</span>
          {credit && (
            <small className="credit">
              Photo: <a href={credit.source} target="_blank" rel="noreferrer">{credit.author}</a>,{" "}
              <a href={credit.licenceUrl} target="_blank" rel="noreferrer">{credit.licence}</a>
            </small>
          )}
        </div>
        <div className="body">
          <span className="label">{c.type}</span>
          <h3 id={`${c.id}-title`}>{c.title}</h3>
          {c.description.split("\n").map((line) => {
            // Lines read "Label: text"; the label is shown in bold.
            const m = line.match(/^([^:]{3,30}):\s(.+)$/);
            return m ? <p key={line}><b>{m[1]}</b><br />{m[2]}</p> : <p key={line}>{line}</p>;
          })}
          <small>Judges: {c.judgeRole}</small>
          <form method="dialog">
            <button className="btn" autoFocus>Close</button>
          </form>
        </div>
      </dialog>
    </article>
  );
}
