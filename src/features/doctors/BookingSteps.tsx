import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const steps = [
  {
    title: "Choose a doctor",
    description: "Find a doctor by concern or speciality and compare consultation fees.",
    artwork: (
      <>
        <rect x="24" y="12" width="101" height="66" rx="12" fill="white" stroke="#BDD7EF" strokeWidth="2" />
        <circle cx="53" cy="44" r="16" fill="#DCEEFF" />
        <circle cx="53" cy="40" r="5" fill="#377DB4" />
        <path d="M44 53a9 9 0 0 1 18 0" fill="#377DB4" />
        <path d="M79 35h24m-24 10h18m-18 10h13" fill="none" stroke="#9ABCD9" strokeWidth="3" strokeLinecap="round" />
        <circle cx="119" cy="68" r="16" fill="#075DA5" />
        <circle cx="117" cy="66" r="5" fill="none" stroke="white" strokeWidth="2" />
        <path d="m121 70 4 4" stroke="white" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  {
    title: "Pick a time",
    description: "Choose an available slot for a video call or in-clinic visit.",
    artwork: (
      <>
        <rect x="35" y="16" width="78" height="64" rx="10" fill="white" stroke="#BDD7EF" strokeWidth="2" />
        <path d="M35 26a10 10 0 0 1 10-10h58a10 10 0 0 1 10 10v10H35z" fill="#DCEEFF" />
        <path d="M54 12v11m40-11v11" stroke="#377DB4" strokeWidth="3" strokeLinecap="round" />
        <path d="M51 50h3m18 0h3m18 0h3M51 64h3m18 0h3" stroke="#9ABCD9" strokeWidth="4" strokeLinecap="round" />
        <circle cx="109" cy="66" r="18" fill="#075DA5" />
        <path d="M109 56v10l6 4" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  {
    title: "Get confirmed",
    description: "Your doctor confirms the request, and UHC shares the appointment details.",
    artwork: (
      <>
        <rect x="26" y="14" width="105" height="62" rx="12" fill="white" stroke="#BBDDD8" strokeWidth="2" />
        <circle cx="58" cy="45" r="16" fill="#087D75" />
        <path d="m51 45 5 5 9-10" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M84 39h27m-27 12h19" stroke="#8ABDB7" strokeWidth="3" strokeLinecap="round" />
        <path d="M130 11v12m-6-6h12" stroke="#399B91" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
  },
];

export function BookingSteps({
  headingId,
  href = "/doctors",
  descriptions,
}: {
  headingId: string;
  href?: string;
  descriptions?: readonly [string, string, string];
}) {
  return (
    <div className="grid items-center gap-6 rounded-3xl bg-white p-4 shadow-soft sm:p-7 md:grid-cols-[minmax(0,1fr)_auto] lg:gap-8 lg:p-9">
      <h2 id={headingId} className="text-[1.75rem] leading-tight font-bold text-balance text-brand-navy md:text-[2.125rem]">
        Booking takes a few minutes
      </h2>
      <ol role="list" className="grid gap-3 md:col-span-2 md:grid-cols-3 md:gap-5">
        {steps.map(({ title, description, artwork }, index) => (
          <li key={title} className="relative grid min-w-0 grid-cols-[5.25rem_minmax(0,1fr)] items-center gap-3 rounded-2xl bg-surface p-3 sm:grid-cols-[7rem_minmax(0,1fr)] md:grid-cols-1 md:content-start md:items-start md:p-4 lg:p-5">
            <div aria-hidden="true" className="relative grid min-h-20 place-items-center rounded-xl bg-linear-to-br from-blue-100 to-teal-50 md:min-h-28 lg:min-h-32">
              <span className="absolute top-1.5 left-1.5 grid size-6 place-items-center rounded-full bg-white text-xs font-bold text-brand-blue md:top-2 md:left-2 md:size-8 md:text-sm">{index + 1}</span>
              <svg focusable="false" viewBox="0 0 160 92" className="w-full max-w-36 md:w-2/3">
                {artwork}
              </svg>
            </div>
            <div>
              <h3 className="text-base leading-snug font-bold text-brand-navy lg:text-lg">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{descriptions?.[index] ?? description}</p>
            </div>
            {index < steps.length - 1 && (
              <span aria-hidden="true" className="absolute top-[4.5rem] -right-5 z-10 hidden size-5 items-center justify-center text-brand-blue md:inline-flex">
                <Icon name="chevronRight" className="size-4" />
              </span>
            )}
          </li>
        ))}
      </ol>
      <ButtonLink href={href} size="lg" className="w-full md:col-start-2 md:row-start-1 md:w-auto">
        <Icon name="calendar" className="size-5" /> Book appointment <Icon name="arrowRight" className="size-4" />
      </ButtonLink>
    </div>
  );
}
