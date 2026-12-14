"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Field, SelectField, Checkbox } from "@/components/ui/Field";
import { api, type Paginated, type Resource } from "@/lib/api";
import { ActionForm, LoadState, useRemote, value, write } from "./forms";
import { type RecordDetail, type Item, modeLabel } from "./types";
import { ScheduleEditor } from "./ScheduleEditor";
export function DoctorWorkspace({
  slug,
  view = "overview",
}: {
  slug?: string;
  view?: string;
}) {
  const [rev, setRev] = useState(0);
  const [preview, setPreview] = useState("");
  const path = slug
    ? "admin/doctors/" + encodeURIComponent(slug)
    : "doctor/profile";
  const result = useRemote<Resource<RecordDetail>>(path, rev);
  const langs = useRemote<Paginated<Item>>("languages"),
    specs = useRemote<Paginated<Item>>("specializations");
  const rooms = useRemote<Paginated<Item>>(
    slug ? "admin/reference/rooms" : "languages",
  );
  if (!result.data) return <LoadState error={result.error} />;
  const d = result.data.data,
    can = (a: string) => d.allowed_actions.includes(a);
  const save = async (action: string, body: object = {}) => {
    const url =
      action === "schedule"
        ? slug
          ? path + "/schedule"
          : "doctor/schedule"
        : path + "/" + action;
    await write(
      url,
      { ...body, version: d.version },
      action === "schedule" ? "PUT" : "POST",
    );
    setRev((v) => v + 1);
  };
  const overview = view === "overview",
    profile = view === "profile",
    credentials = view === "verification";
  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="text-3xl font-bold text-brand-navy">{d.name}</h1>
      <p>
        Account: {d.account_status} · Verification:{" "}
        {d.verification_status.replace("_", " ")} ·{" "}
        {d.published ? "Published" : "Unpublished"}
      </p>
      {d.review_reason && (
        <p role="status">Review feedback: {d.review_reason}</p>
      )}
      {overview && (
        <section className="rounded-xl bg-surface p-5">
          <h2 className="text-xl font-bold">Publication checklist</h2>
          <ul>
            {Object.entries({
              "Approved photo": !!d.photo_url,
              Biography: !!d.biography,
              Specialization: !!d.specializations.length,
              "Consultation service": !!d.services.length,
              "Weekly hours": !!d.weekly.length,
              "Professional verification": d.verification_status === "verified",
            }).map(([label, ok]) => (
              <li key={label}>
                {ok ? "Complete" : "Required"} · {label}
              </li>
            ))}
          </ul>
        </section>
      )}
      {(profile || credentials) && !slug && (
        <ActionForm
          title={profile ? "Professional profile" : "Professional credentials"}
          submit="Save changes"
          disabled={!can("edit")}
          confirm={
            credentials && d.verification_status === "verified"
              ? "Changing credentials hides your profile until UHC verifies it again. Continue?"
              : undefined
          }
          run={(f) =>
            save(
              "edit",
              profile
                ? {
                    biography: value(f, "bio"),
                    experience_years: value(f, "years"),
                    languages: f.getAll("languages"),
                  }
                : {
                    legal_name: value(f, "name"),
                    registration_number: value(f, "reg"),
                    council: value(f, "council"),
                    qualifications: value(f, "qualifications"),
                  },
            )
          }
        >
          {profile ? (
            <>
              <Field
                name="bio"
                label="Biography"
                defaultValue={d.biography ?? ""}
                required
              />
              <Field
                name="years"
                label="Years of experience"
                type="number"
                min="0"
                defaultValue={d.experience_years ?? 0}
              />
              <fieldset>
                <legend>Languages</legend>
                {langs.data?.data.map((i) => (
                  <Checkbox
                    key={i.id}
                    label={i.name}
                    name="languages"
                    value={i.id}
                    defaultChecked={d.language_ids.includes(i.id)}
                  />
                ))}
              </fieldset>
              <p>
                Specializations assigned by UHC:{" "}
                {d.specializations.join(", ") || "None"}
              </p>
            </>
          ) : (
            <>
              <Field
                name="name"
                label="Legal name"
                defaultValue={d.name}
                required
              />
              <Field
                name="reg"
                label="Registration number (private)"
                defaultValue={d.registration_number ?? ""}
                required
              />
              <Field
                name="council"
                label="Council (private)"
                defaultValue={d.council ?? ""}
                required
              />
              <Field
                name="qualifications"
                label="Qualifications"
                defaultValue={d.qualifications ?? ""}
                required
              />
            </>
          )}
        </ActionForm>
      )}
      {profile && (
        <ActionForm
          title="Consultation modes and fees"
          submit="Save consultation services"
          disabled={!can("edit")}
          run={(f) =>
            save("edit", {
              services: ["online", "in_clinic"].map((mode) => ({
                mode,
                enabled: f.has(mode),
                fee_minor: Math.round(Number(value(f, mode + "fee")) * 100),
                duration_minutes: Number(value(f, mode + "duration")),
              })),
            })
          }
        >
          {["online", "in_clinic"].map((mode) => {
            const s = d.configured_services.find((s) => s.mode === mode);
            return (
              <fieldset key={mode} className="grid gap-3 sm:grid-cols-3">
                <legend>{modeLabel(mode)}</legend>
                <Checkbox name={mode} label="Enabled" defaultChecked={s?.enabled??false} />
                <Field
                  name={mode + "fee"}
                  label="Fee in ₹ (0 = free)"
                  type="number"
                  min="0"
                  step=".01"
                  defaultValue={(s?.fee_minor ?? 0) / 100}
                />
                <SelectField
                  name={mode + "duration"}
                  label="Minutes"
                  defaultValue={s?.duration_minutes ?? 20}
                >
                  {[10, 15, 20, 30, 45, 60].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </SelectField>
              </fieldset>
            );
          })}
          <p>Approved location: {d.location ?? "Awaiting UHC assignment"}</p>
        </ActionForm>
      )}
      {(profile || credentials) && (
        <ActionForm
          title={profile ? "Profile photo" : "Private evidence"}
          submit="Upload"
          disabled={!can("upload")}
          run={async (f) => {
            f.set("version", String(d.version));
            await api("/api/v1/" + path + "/upload", {
              method: "POST",
              body: f,
            });
            setRev(rev + 1);
          }}
        >
          {profile ? (
            <input type="hidden" name="kind" value="photo" />
          ) : (
            <SelectField name="kind" label="Document type">
              <option value="registration">Registration proof</option>
              <option value="qualification">Qualification proof</option>
            </SelectField>
          )}
          <Field
            name="file"
            label="File (up to 5 MB)"
            type="file"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setPreview("");
              if (
                !profile ||
                !file ||
                file.size > 5 * 1024 * 1024 ||
                !["image/jpeg", "image/png"].includes(file.type)
              )
                return;
              const reader = new FileReader();
              reader.onload = () => setPreview(String(reader.result));
              reader.readAsDataURL(file);
            }}
            accept={
              profile
                ? "image/jpeg,image/png"
                : "application/pdf,image/jpeg,image/png"
            }
            required
          />
          {profile && preview && (
            <Image
              src={preview}
              width={120}
              height={120}
              unoptimized
              className="h-28 w-28 rounded-full object-cover"
              alt="Profile photo preview"
            />
          )}
        </ActionForm>
      )}
      {(credentials || slug) && (
        <section>
          <h2 className="font-bold">Evidence</h2>
          {d.documents.map((doc) => (
            <p key={doc.id}>
              {doc.kind} · scan {doc.scan_status}{" "}
              {can("download") && (
                <a
                  className="underline"
                  href={"/api/v1/" + path + "/documents/" + doc.id}
                >
                  Download
                </a>
              )}
            </p>
          ))}
        </section>
      )}
      {credentials && (
        <ActionForm
          submit="Submit for verification"
          disabled={!can("submit")}
          run={() => save("submit")}
        />
      )}
      {slug && (
        <>
          <section>
            <p>
              {d.qualifications} · {d.biography}
            </p>
            <p>
              Private registration: {d.registration_number} · {d.council}
            </p>
          </section>
          <ActionForm
            title="Approved consultation room"
            submit="Assign room"
            run={(f) =>
              save("location", {
                consultation_room_id: value(f, "room") || null,
              })
            }
          >
            <SelectField
              name="room"
              label="Room"
              defaultValue={d.room_id ?? ""}
            >
              <option value="">Unassigned</option>
              {rooms.data?.data.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </SelectField>
          </ActionForm>
          <ActionForm
            title="Specializations"
            submit="Update specializations"
            run={(f) =>
              save("specializations", { specializations: f.getAll("ids") })
            }
          >
            {specs.data?.data.map((i) => (
              <Checkbox
                key={i.id}
                name="ids"
                label={i.name}
                value={i.id}
                defaultChecked={d.specialization_ids.includes(i.id)}
              />
            ))}
          </ActionForm>
          {d.photo_pending && can("download") && (
            <a
              className="underline"
              href={"/api/v1/" + path + "/documents/photo"}
            >
              Download photo for review
            </a>
          )}
          <div className="grid gap-3 md:grid-cols-2">
            {[
              "approve_photo",
              "verify",
              "reject",
              "revoke",
              "publish",
              "unpublish",
            ].map((a) => (
              <ActionForm
                key={a}
                submit={a.replace("_", " ")}
                disabled={!can(a)}
                confirm={"Confirm " + a.replace("_", " ") + "?"}
                run={(f) => save(a, { reason: value(f, "reason") })}
              >
                {can(a) && ["reject", "revoke", "unpublish"].includes(a) ? (
                  <Field label="Reason" name="reason" required />
                ) : (
                  <p>
                    {d.blocked_reason[a]?.toLowerCase().replaceAll("_", " ")}
                  </p>
                )}
              </ActionForm>
            ))}
          </div>
          <h2 className="font-bold">Review history</h2>
          {d.history?.map((e, i) => (
            <p key={i}>
              {e.created_at} · {e.action} {e.reason}
            </p>
          ))}
        </>
      )}
      {(slug || view === "availability") && (
        <ScheduleEditor doctor={d} save={(data) => save("schedule", data)} />
      )}
      {view === "review-list" && (
        <section>
          <h2 className="text-xl font-bold">Future appointments for review</h2>
          {d.review_list?.length ? (
            <ul className="divide-y divide-slate-100">
              {d.review_list.map((r) => (
                <li key={r.reference} className="py-2">
                  <Link href={`/doctor/appointments/${r.reference}`} className="font-semibold text-brand-blue hover:underline">{r.reference}</Link>{" "}
                  · {new Date(r.starts_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} · {r.mode === "online" ? "Online" : "In-clinic"} · {r.status.replace("_", " ")}
                </li>
              ))}
            </ul>
          ) : (
            <p>No appointments require follow-up.</p>
          )}
        </section>
      )}
    </div>
  );
}
