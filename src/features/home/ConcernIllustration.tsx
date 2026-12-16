import type { ReactNode } from "react";
import type { Concern } from "@/lib/public-catalog";

const illustrations: Record<Concern["spec"], { background: string; artwork: ReactNode }> = {
  "general-medicine": {
    background: "#E4F0FC",
    artwork: (
      <>
        <path d="M46 25v12a16 16 0 0 0 32 0V25M62 53v13a14 14 0 1 1-28 0v-4" fill="none" stroke="#2779B5" strokeWidth="5" />
        <path d="M46 25h5m22 0h5" stroke="#0B2E59" strokeWidth="6" strokeLinecap="round" />
        <circle cx="34" cy="59" r="8" fill="#087D75" />
        <circle cx="34" cy="59" r="3" fill="#D6F6F0" />
        <path d="M23 30v12m-6-6h12" stroke="#68BFB7" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  dermatology: {
    background: "#F9EBF1",
    artwork: (
      <>
        <path d="M40 32c6-12 28-14 37-1 5 8 3 15 8 25l-8 4v8a10 10 0 0 1-10 10h-9l-3 10H32l5-23z" fill="#F3B693" />
        <path d="M34 66c-9-8-13-22-8-34 6-16 25-22 40-16 11 4 17 13 18 23-11 4-20 0-29-7-3 14-10 23-21 34z" fill="#635194" />
        <path d="M69 49h4" stroke="#68414F" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M56 57h.1m7 5h.1m-8 4h.1" stroke="#C75E76" strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
  },
  paediatrics: {
    background: "#FFF1DC",
    artwork: (
      <>
        <path d="M26 85c3-13 12-22 26-22s24 9 27 22" fill="#67BDB4" />
        <circle cx="52" cy="46" r="24" fill="#F5BE94" />
        <path d="M28 43c-2-17 12-25 24-25 11 0 20 5 24 15-11 2-20-1-25-6-6 10-14 13-23 16z" fill="#83584C" />
        <path d="M43 47h.1m18 0h.1m-14 9c3 3 7 3 10 0" fill="none" stroke="#63424D" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M79 19v14m-7-7h14" stroke="#C47B30" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  gynaecology: {
    background: "#FCEBE7",
    artwork: (
      <>
        <path d="M55 42c-10-13-25-17-35-10m35 10c10-13 25-17 35-10" fill="none" stroke="#A74E69" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="22" cy="40" rx="9" ry="7" fill="#D47789" />
        <ellipse cx="88" cy="40" rx="9" ry="7" fill="#D47789" />
        <path d="M36 42c0-5 6-8 12-8h14c6 0 12 3 12 8 0 14-15 17-15 30v8h-8v-8c0-13-15-16-15-30z" fill="#C15C76" />
        <path d="M55 60l-9-9a5 5 0 0 1 9-5 5 5 0 0 1 9 5z" fill="#FFE3E7" />
      </>
    ),
  },
  psychiatry: {
    background: "#EDE9FA",
    artwork: (
      <>
        <path d="M33 86V68c-7-6-11-14-11-24a29 29 0 0 1 58 0l7 15h-9v9a8 8 0 0 1-8 8h-6v10z" fill="#7864AC" />
        <path d="M52 38c-8-12-24-2-15 9l15 15 15-15c9-11-7-21-15-9z" fill="#FDE2E7" />
        <path d="M87 20v12m-6-6h12" stroke="#A791CB" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  cardiology: {
    background: "#FDEBED",
    artwork: (
      <>
        <path d="M55 80 24 51a18 18 0 0 1 26-25l5 5 5-5a18 18 0 0 1 26 25z" fill="#D46778" />
        <path d="M23 52h18l6-12 8 24 8-15h24" fill="none" stroke="#FFF6F4" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  orthopaedics: {
    background: "#E2F3F4",
    artwork: (
      <>
        <path d="M50 38a11 11 0 0 1-11-16 11 11 0 0 1 15-2 11 11 0 1 1 11 17l-24 34a11 11 0 1 1-11 17 11 11 0 0 1-11-16 11 11 0 0 1 12-6z" transform="rotate(12 55 55)" fill="#4D9DA5" />
        <path d="m73 61 10-3m-13 13 10 6m-19-3 2 11" stroke="#087D75" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  ent: {
    background: "#FFF0E0",
    artwork: (
      <>
        <path d="M34 44c-2-14 8-25 22-25s24 10 24 24c0 12-7 18-14 23-6 5-4 16-14 19-8 2-15-3-15-11v-7" fill="#F4BA91" />
        <path d="M44 44c0-7 5-13 12-13 8 0 13 5 13 12 0 7-5 11-10 15-3 2-5 5-5 9m-9-15c5-5 11-5 16 0" fill="none" stroke="#AD5E58" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M24 44h-8m12-10-6-5m6 25-6 5" stroke="#D28D5B" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  ophthalmology: {
    background: "#E6EFFA",
    artwork: (
      <>
        <path d="M15 55c9-15 23-23 40-23s31 8 40 23c-9 15-23 23-40 23S24 70 15 55z" fill="#FFFFFF" stroke="#4C7CA5" strokeWidth="3" />
        <circle cx="55" cy="55" r="16" fill="#68BEB9" />
        <circle cx="55" cy="55" r="8" fill="#245775" />
        <circle cx="60" cy="50" r="3.5" fill="#FFFFFF" />
        <path d="M55 17v7m-21-2 4 5m38-5-4 5" stroke="#6795BB" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
};

export function ConcernIllustration({ spec }: { spec: Concern["spec"] }) {
  const { background, artwork } = illustrations[spec];

  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 110 110" className="size-20 shrink-0 sm:size-24">
      <circle cx="55" cy="55" r="55" fill={background} />
      {artwork}
    </svg>
  );
}
