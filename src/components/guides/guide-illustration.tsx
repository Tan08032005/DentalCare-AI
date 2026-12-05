import type { HygieneGuide } from "@/lib/data/hygiene-guides";

export function GuideIllustration({
  type,
}: {
  type: HygieneGuide["illustrationKey"];
}) {
  return (
    <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-sky-50 via-cyan-50/70 to-teal-50 border border-sky-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-sky-200/40 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 -bottom-8 h-32 w-32 rounded-full bg-teal-200/40 blur-2xl"
      />

      {type === "brushing" && (
        <svg viewBox="0 0 220 130" className="h-32 w-52" fill="none">
          <path
            d="M72 30C58 30 50 42 50 56C50 72 58 84 62 98C64 106 69 112 76 112C82 112 85 102 88 94C90 89 92 87 95 87C98 87 100 89 102 94C105 102 108 112 114 112C121 112 126 106 128 98C132 84 140 72 140 56C140 42 132 30 118 30C110 30 103 34 95 34C87 34 80 30 72 30Z"
            fill="white"
            stroke="#0284c7"
            strokeWidth="3"
          />
          <rect x="115" y="64" width="76" height="12" rx="6" transform="rotate(-24 115 64)" fill="#0d9488" />
          <rect x="108" y="54" width="28" height="12" rx="4" transform="rotate(-24 108 54)" fill="#38bdf8" />
          <path d="M58 22L61 28L67 31L61 34L58 40L55 34L49 31L55 28L58 22Z" fill="#0ea5e9" />
          <circle cx="152" cy="30" r="5" fill="#14b8a6" fillOpacity="0.45" />
          <circle cx="166" cy="40" r="3" fill="#0284c7" fillOpacity="0.5" />
        </svg>
      )}

      {type === "flossing" && (
        <svg viewBox="0 0 220 130" className="h-32 w-52" fill="none">
          <rect x="52" y="28" width="46" height="72" rx="18" fill="white" stroke="#0284c7" strokeWidth="3" />
          <rect x="122" y="28" width="46" height="72" rx="18" fill="white" stroke="#0284c7" strokeWidth="3" />
          <path d="M110 14C110 42 103 68 110 116" stroke="#0d9488" strokeWidth="3" strokeDasharray="6 4" strokeLinecap="round" />
          <circle cx="110" cy="64" r="10" fill="#ccfbf1" stroke="#0d9488" strokeWidth="2.5" />
          <path d="M106 64L109 67L115 61" stroke="#0f766e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      {type === "water-flosser" && (
        <svg viewBox="0 0 220 130" className="h-32 w-52" fill="none">
          <rect x="50" y="34" width="44" height="68" rx="16" fill="white" stroke="#0284c7" strokeWidth="3" />
          <path d="M168 98V56C168 46 160 40 150 40H134" stroke="#0284c7" strokeWidth="6" strokeLinecap="round" />
          <path d="M126 40C114 40 106 46 98 54" stroke="#0ea5e9" strokeWidth="3" strokeDasharray="4 4" strokeLinecap="round" />
          <circle cx="104" cy="48" r="4" fill="#38bdf8" />
          <circle cx="114" cy="60" r="3.5" fill="#14b8a6" />
          <circle cx="102" cy="70" r="3" fill="#0ea5e9" />
          <rect x="156" y="76" width="24" height="34" rx="8" fill="#0d9488" />
        </svg>
      )}

      {type === "tongue" && (
        <svg viewBox="0 0 220 130" className="h-32 w-52" fill="none">
          <path d="M68 38C68 28 152 28 152 38V68C152 94 134 110 110 110C86 110 68 94 68 68V38Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
          <path d="M110 38V90" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M84 56H136" stroke="#0d9488" strokeWidth="5" strokeLinecap="round" />
          <path d="M110 64V80M103 74L110 81L117 74" stroke="#0f766e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      {type === "mouthwash" && (
        <svg viewBox="0 0 220 130" className="h-32 w-52" fill="none">
          <rect x="78" y="38" width="64" height="72" rx="16" fill="white" stroke="#0284c7" strokeWidth="3" />
          <rect x="94" y="20" width="32" height="18" rx="5" fill="#0d9488" />
          <path d="M80 74C92 66 106 82 120 74C128 69 135 70 140 73V96C140 103 134 108 126 108H94C86 108 80 103 80 96V74Z" fill="#bae6fd" />
          <circle cx="102" cy="88" r="4" fill="#0284c7" fillOpacity="0.6" />
          <circle cx="120" cy="92" r="3" fill="#0d9488" fillOpacity="0.6" />
        </svg>
      )}

      {type === "braces" && (
        <svg viewBox="0 0 220 130" className="h-32 w-52" fill="none">
          <rect x="38" y="34" width="40" height="62" rx="14" fill="white" stroke="#0284c7" strokeWidth="2.8" />
          <rect x="90" y="30" width="40" height="70" rx="14" fill="white" stroke="#0284c7" strokeWidth="2.8" />
          <rect x="142" y="34" width="40" height="62" rx="14" fill="white" stroke="#0284c7" strokeWidth="2.8" />
          <line x1="28" y1="65" x2="192" y2="65" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" />
          <rect x="51" y="58" width="14" height="14" rx="3" fill="#0ea5e9" />
          <rect x="103" y="58" width="14" height="14" rx="3" fill="#0d9488" />
          <rect x="155" y="58" width="14" height="14" rx="3" fill="#0ea5e9" />
        </svg>
      )}

      {type === "dentures" && (
        <svg viewBox="0 0 220 130" className="h-32 w-52" fill="none">
          <path d="M50 76C50 44 76 26 110 26C144 26 170 44 170 76C170 90 158 98 144 98H76C62 98 50 90 50 76Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
          <rect x="68" y="56" width="18" height="28" rx="6" fill="white" stroke="#0284c7" strokeWidth="2.2" />
          <rect x="91" y="52" width="18" height="32" rx="6" fill="white" stroke="#0284c7" strokeWidth="2.2" />
          <rect x="113" y="52" width="18" height="32" rx="6" fill="white" stroke="#0284c7" strokeWidth="2.2" />
          <rect x="135" y="56" width="18" height="28" rx="6" fill="white" stroke="#0284c7" strokeWidth="2.2" />
          <path d="M168 30L171 36L177 39L171 42L168 48L165 42L159 39L165 36L168 30Z" fill="#0d9488" />
        </svg>
      )}

      {type === "children" && (
        <svg viewBox="0 0 220 130" className="h-32 w-52" fill="none">
          <circle cx="110" cy="65" r="42" fill="white" stroke="#0284c7" strokeWidth="3" />
          <circle cx="94" cy="54" r="4" fill="#0284c7" />
          <circle cx="126" cy="54" r="4" fill="#0284c7" />
          <path d="M88 72C94 86 126 86 132 72H88Z" fill="#ccfbf1" stroke="#0d9488" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M160 32L163 39L170 42L163 45L160 52L157 45L150 42L157 39L160 32Z" fill="#0ea5e9" />
          <circle cx="56" cy="40" r="6" fill="#99f6e4" />
        </svg>
      )}
    </div>
  );
}
