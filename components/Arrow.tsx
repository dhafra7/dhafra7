export default function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg className={diagonal ? "arrow arrow-diag" : "arrow"} width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={diagonal ? "M5 19 19 5M6 5h13v13" : "M3 12H21M14 5l7 7-7 7"} />
    </svg>
  );
}
