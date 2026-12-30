const CORNERS = [
  'left-3 top-3 border-l-4 border-t-4 rounded-tl-xl',
  'right-3 top-3 border-r-4 border-t-4 rounded-tr-xl',
  'bottom-3 left-3 border-b-4 border-l-4 rounded-bl-xl',
  'bottom-3 right-3 border-b-4 border-r-4 rounded-br-xl',
];

// Scanner look drawn over the sheet preview: corner brackets always, plus a glowing line
// that sweeps up and down while `active` (the sheet is being uploaded / checked). The sweep
// is a CSS animation (styles/tokens.css), still for students who ask for reduced motion.
export default function ScanOverlay({ active }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {active ? <div className="absolute inset-0 bg-blue-950/20" /> : null}
      {CORNERS.map(c => (
        <div
          key={c}
          className={`absolute h-8 w-8 ${
            active ? 'border-cyan-300' : 'border-blue-500'
          } ${c}`}
        />
      ))}
      {active ? (
        <div
          data-testid="omr-scan-line"
          className="omr-scan-line absolute inset-x-0 flex h-14 flex-col justify-end">
          <div className="flex-1 bg-cyan-300/25" />
          <div className="h-1 bg-cyan-300" />
        </div>
      ) : null}
    </div>
  );
}
