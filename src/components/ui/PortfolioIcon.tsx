type Direction = 'upRight' | 'down';

const paths: Record<Direction, string> = {
  upRight: 'M4 12 12 4M6 4h6v6',
  down: 'M8 3v10m-4-4 4 4 4-4',
};

export function PortfolioIcon({ direction = 'upRight' }: { direction?: Direction }) {
  return (
    <svg
      aria-hidden="true"
      className="portfolio-icon"
      focusable="false"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[direction]} />
    </svg>
  );
}
