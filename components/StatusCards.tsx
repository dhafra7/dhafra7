import { STATUS } from "@/lib/story";

export default function StatusCards() {
  return (
    <div className="status-cards">
      {STATUS.map((card) => (
        <article key={card.key} className={card.key}>
          <h3>{card.title}</h3>
          <ul>{card.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>
      ))}
    </div>
  );
}
