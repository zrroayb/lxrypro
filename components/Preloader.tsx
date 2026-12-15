/** First-visit loader. Hidden without JS; driven by lib/motion/engine.ts (preloader). */
export default function Preloader({ label }: { label: string }) {
  return (
    <div className="preloader" data-preloader aria-hidden="true">
      <div className="flex flex-col items-center gap-7" data-pl-out>
        <svg data-pl-mark viewBox="236 140 328 120" className="h-11 w-auto md:h-14">
          <g fill="none" stroke="#448CC1" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round">
            <path d="M250 200 C 300 150, 400 150, 450 200 C 400 250, 300 250, 250 200 Z" />
            <path d="M350 200 C 400 150, 500 150, 550 200 C 500 250, 400 250, 350 200 Z" />
          </g>
        </svg>
        <span className="text-[13px] font-normal tracking-[0.34em]" data-pl-in>
          BIEL&nbsp;INVEST
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-6 pb-7 md:px-12 md:pb-9">
        <span className="pl-count" data-pl-count data-pl-out>
          000
        </span>
        <span className="label pb-3 text-white/60" data-pl-in data-pl-out>
          {label}
        </span>
      </div>
      <span className="absolute inset-x-0 bottom-0 h-px bg-white/15">
        <i data-pl-bar className="block h-full origin-left scale-x-0 bg-accent-on-navy" />
      </span>
    </div>
  );
}
