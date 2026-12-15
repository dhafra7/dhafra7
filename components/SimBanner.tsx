export default function SimBanner({ note }: { note?: string }) {
  return (
    <div className="banner" role="note">
      <span className="tag">Simulation</span>
      <span>
        {note ??
          "Round 1 is a test. The festival, dates and place are real. The teams, judges, scores and shifts are not."}
      </span>
    </div>
  );
}
