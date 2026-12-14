"use client";

import type { Audience } from "@/features/appointments/format";
import type { Appointment } from "@/features/appointments/types";
import { JoinCard, MeetingLinkPanel } from "./MeetingLink";
import { PaymentPanel } from "./Payments";
import { PrescriptionsPanel } from "./Prescriptions";

/**
 * Phase 8 sections of the appointment page. What each person sees follows the API: the doctor manages the
 * link and prescription, the patient joins and downloads, reception and admin handle payment (never clinical content).
 */
export function ConsultationPanels({ appointment: a, audience, onChanged }: { appointment: Appointment; audience: Audience; onChanged: () => void }) {
  return (
    <>
      {audience === "patient" && <JoinCard appointment={a} />}
      {audience === "doctor" && <MeetingLinkPanel appointment={a} onChanged={onChanged} />}
      {(audience === "patient" || audience === "doctor") && <PrescriptionsPanel appointment={a} onChanged={onChanged} />}
      {audience === "staff" && (a.payment_status !== "not_required" || a.allowed_actions.includes("record_payment")) && <PaymentPanel appointment={a} onChanged={onChanged} />}
    </>
  );
}
