import Image from "next/image";
import Link from "next/link";

export function Logo({ href = "/", inverted = false, size = "default" }: {
  href?: string;
  inverted?: boolean;
  size?: "default" | "footer";
}) {
  const isFooter = size === "footer";
  return (
    <Link
      href={href}
      className="inline-flex items-center"
      aria-label="Unified Health Clinics home"
    >
      <Image
        src="/brand/uhc-logo.png"
        alt="Unified Health Clinics — Complete Care, Connected."
        width={isFooter ? 220 : 180}
        height={isFooter ? 80 : 64}
        priority={!isFooter}
        className={`w-auto max-w-full object-contain ${isFooter ? "h-14 xl:h-16" : "h-11"} ${inverted ? "brightness-0 invert" : ""}`}
      />
    </Link>
  );
}








// import Link from "next/link";

// /**
//  * Text wordmark. Replace the inline mark with the official logo once it is added at
//  * /public/brand/uhc-logo.webp (see docs/phases/phase-03-ui-ux-design.md §2).
//  */
// export function Logo({ href = "/", inverted = false }: { href?: string; inverted?: boolean }) {
//   return (
//     <Link href={href} className="inline-flex items-center gap-2" aria-label="Unified Health Clinics home">
//       <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
//         <rect width="40" height="40" rx="10" fill="#075DA5" />
//         <path d="M16 9h8v7h7v8h-7v7h-8v-7H9v-8h7z" fill="#fff" />
//         <circle cx="31" cy="9" r="4" fill="#10B8AC" />
//       </svg>
//       <span className="leading-tight">
//         <span className={`block text-lg font-extrabold tracking-tight ${inverted ? "text-white" : "text-brand-navy"}`}>UHC</span>
//         <span className={`block text-[11px] font-medium ${inverted ? "text-blue-100" : "text-slate-500"}`}>Unified Health Clinics</span>
//       </span>
//     </Link>
//   );
// }
