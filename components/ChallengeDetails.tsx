"use client";
import Image from "next/image";
import { useRef } from "react";

type Props = { id: string; order: number; type: string; title: string; description: string; judgeRole: string; credit?: string };

// Opens the full challenge description in a modal, so the cards around it keep their size.
export default function ChallengeDetails({ id, order, type, title, description, judgeRole, credit }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="details-open" onClick={() => dialog.current?.showModal()}>
        Challenge details<span className="sr-only"> for {title}</span>
      </button>
      <dialog
        ref={dialog}
        className="challenge-dialog"
        aria-labelledby={`${id}-title`}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="still">
          <Image src={`/photos/${id}.jpg`} alt="" fill unoptimized />
          <span>C{order}</span>
          {credit && <small className="credit">{credit}</small>}
        </div>
        <div className="body">
          <span className="label">{type}</span>
          <h3 id={`${id}-title`}>{title}</h3>
          <p>{description}</p>
          <small>Judged by {judgeRole}</small>
          <form method="dialog">
            <button className="btn">Close</button>
          </form>
        </div>
      </dialog>
    </>
  );
}
