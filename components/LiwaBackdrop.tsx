import { duneSeven } from "./Logo";

export default function LiwaBackdrop() {
  return (
    <div className="sky" aria-hidden="true">
      <img src="/photos/hero.jpg" alt="" width={2560} height={1709} fetchPriority="high" decoding="async" />
      <svg className="solar" viewBox="-200 -200 400 400" fill="none" stroke="currentColor">
        {[1.3, 1.62, 2, 2.46, 3.02, 3.7, 4.54].map((scale, i) => (
          <path
            key={scale}
            d={duneSeven}
            transform={`scale(${scale}) translate(-50 -50)`}
            vectorEffect="non-scaling-stroke"
            opacity={0.52 - 0.047 * i}
          />
        ))}
      </svg>
    </div>
  );
}
