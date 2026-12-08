"use client";
import { useState } from "react";
import { Field, SelectField, Checkbox } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { ActionForm, value } from "./forms";
import type { RecordDetail, Interval } from "./types";
const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
export function ScheduleEditor({
  doctor,
  save,
}: {
  doctor: RecordDetail;
  save: (body: object) => Promise<unknown>;
}) {
  const [kind, setKind] = useState("weekly"),
    [day, setDay] = useState("1"),
    [date, setDate] = useState("");
  const existing =
    kind === "weekly"
      ? doctor.weekly.filter((i) => Number(i.weekday) === Number(day))
      : (doctor.exceptions.find((e) => e.date === date)?.intervals ?? []);
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold">Availability in India time</h2>
      <SelectField
        label="Schedule type"
        value={kind}
        onChange={(e) => setKind(e.target.value)}
      >
        <option value="weekly">Weekly hours</option>
        <option value="date">Date exception</option>
      </SelectField>
      {kind === "weekly" ? (
        <SelectField
          label="Weekday"
          value={day}
          onChange={(e) => setDay(e.target.value)}
        >
          {weekdays.map((n, i) => (
            <option key={n} value={i + 1}>
              {n}
            </option>
          ))}
        </SelectField>
      ) : (
        <Field
          label="Exception date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      )}
      <Intervals
        key={[doctor.version, kind, day, date].join("-")}
        existing={existing}
        exception={kind === "date"}
        reason={doctor.exceptions.find((e) => e.date === date)?.reason ?? ""}
        save={(data) =>
          save({
            ...data,
            ...(kind === "weekly" ? { weekday: Number(day) } : { date }),
          })
        }
      />
      {doctor.exceptions.length > 0 && (
        <p>
          Dates with exceptions:{" "}
          {doctor.exceptions.map((e) => e.date).join(", ")}
        </p>
      )}
    </section>
  );
}
function Intervals({
  existing,
  exception,
  save,
  reason,
}: {
  existing: Interval[];
  exception: boolean;
  save: (body: object) => Promise<unknown>;
  reason: string;
}) {
  const [rows, setRows] = useState(
    existing.map((i, index) => ({ ...i, id: index })),
  );
  return (
    <ActionForm
      title={exception ? "Replace hours for this date" : "Weekly intervals"}
      submit="Save hours"
      run={(f) =>
        save({
          intervals: rows.map((row) => ({
            starts_at: value(f, "start" + row.id),
            ends_at: value(f, "end" + row.id),
            allows_online: f.has("online" + row.id),
            allows_in_clinic: f.has("clinic" + row.id),
          })),
          ...(exception
            ? { reason: value(f, "reason"), remove_exception: f.has("remove") }
            : {}),
        })
      }
    >
      {rows.map((row) => (
        <fieldset
          key={row.id}
          className="grid gap-3 rounded-lg bg-surface p-3 sm:grid-cols-2"
        >
          <legend>Consultation interval</legend>
          <Field
            label="From"
            name={"start" + row.id}
            type="time"
            defaultValue={row.starts_at.slice(0, 5)}
            required
          />
          <Field
            label="Until"
            name={"end" + row.id}
            type="time"
            defaultValue={row.ends_at.slice(0, 5)}
            required
          />
          <Checkbox
            label="Online"
            name={"online" + row.id}
            defaultChecked={!!row.allows_online}
          />
          <Checkbox
            label="In-clinic"
            name={"clinic" + row.id}
            defaultChecked={!!row.allows_in_clinic}
          />
          <Button
            type="button"
            variant="ghost"
            onClick={() => setRows(rows.filter((r) => r.id !== row.id))}
          >
            Remove interval
          </Button>
        </fieldset>
      ))}
      <Button
        type="button"
        variant="secondary"
        onClick={() =>
          setRows([
            ...rows,
            {
              id: Math.max(-1, ...rows.map((r) => r.id)) + 1,
              starts_at: "09:00",
              ends_at: "12:00",
              allows_online: true,
              allows_in_clinic: true,
            },
          ])
        }
      >
        Add interval
      </Button>
      {exception && (
        <>
          <p>Save without intervals to close this day.</p>
          <Field label="Private reason" name="reason" defaultValue={reason} />
          <Checkbox
            label="Remove exception and restore weekly hours"
            name="remove"
          />
        </>
      )}
    </ActionForm>
  );
}
