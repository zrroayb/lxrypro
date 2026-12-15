/** Interim logo: the eye mark from bielinvest.com/brand/biel-invest.svg + wordmark set in Poppins.
 *  Replace with the official logo file when available. */
export default function Logo({ tone = "dark", className = "" }: { tone?: "dark" | "light"; className?: string }) {
  const mark = tone === "light" ? "#448CC1" : "#256A9C";
  return (
    <span className={`inline-flex items-center gap-3 ${className}`} aria-label="BIEL Invest">
      <svg viewBox="240 150 320 100" className="h-5 w-auto" aria-hidden="true">
        <g fill="none" stroke={mark} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round">
          <path d="M250 200 C 300 150, 400 150, 450 200 C 400 250, 300 250, 250 200 Z" />
          <path d="M350 200 C 400 150, 500 150, 550 200 C 500 250, 400 250, 350 200 Z" />
        </g>
      </svg>
      <span className="text-[13px] font-normal tracking-[0.34em]">BIEL&nbsp;INVEST</span>
    </span>
  );
}
