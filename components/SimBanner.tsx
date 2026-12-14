export default function SimBanner({ note }: { note?: string }) {
  return (
    <div className="banner">
      <strong>Simulation.</strong>{" "}
      {note ??
        "Round 1 is a disclosed simulation for Milestone 3. The Liwa International Festival, its dates and Tal Moreeb are real; the teams, judges, scores and shifts are placeholders."}
    </div>
  );
}
