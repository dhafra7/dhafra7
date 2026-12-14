// The Seven mark: a heptagon, one side per emirate team, with a solid heptagon at its heart.
export default function Logo({ size = 32, className = "mark" }: { size?: number; className?: string }) {
  const hept = (r: number) =>
    Array.from({ length: 7 }, (_, i) => {
      const a = (2 * Math.PI * i) / 7 - Math.PI / 2;
      return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
    }).join(" ");
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <polygon points={hept(44)} fill="none" stroke="currentColor" strokeWidth="6" />
      <polygon points={hept(26)} fill="currentColor" />
    </svg>
  );
}
