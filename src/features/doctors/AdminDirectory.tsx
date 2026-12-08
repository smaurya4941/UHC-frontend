"use client";
import { useState } from "react";
import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field, SelectField, Checkbox } from "@/components/ui/Field";
import { ActionForm, useRemote, value, write, LoadState } from "./forms";
import { type Paginated } from "@/lib/api";
import { type Item, type RecordDetail } from "./types";
type Account = {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  last_login_at: string | null;
  doctors_count: number;
  email_verified: boolean;
  roles: string[];
  allowed_actions: string[];
  blocked_reason: Record<string, string>;
};
export function AdminDirectory({ section }: { section: string }) {
  const doctors = section === "doctors" || section === "verification",
    patients = section === "patients",
    staff = section === "staff",
    catalog = section === "specializations";
  const [rev, setRev] = useState(0),
    [page, setPage] = useState(1),
    [search, setSearch] = useState("");
  const params = new URLSearchParams(search);
  params.set("page", String(page));
  if (section === "verification")
    params.set("verification_status", "pending_review");
  const path = doctors
    ? "doctors"
    : patients
      ? "patients"
      : staff
        ? "users"
        : "reference/specializations";
  const rows = useRemote<Paginated<RecordDetail & Account & Item>>(
    "admin/" + path + "?" + params,
    rev,
  );
  const specs = useRemote<Paginated<Item>>("specializations");
  const save = async (path: string, body: object, method = "POST") => {
    await write("admin/" + path, body, method);
    setRev((v) => v + 1);
  };
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold capitalize">
        {section === "verification" ? "Verification queue" : section}
      </h1>
      {doctors && (
        <ButtonLink href="/admin/doctors/new">Onboard doctor</ButtonLink>
      )}
      {!catalog && (
        <form
          className="grid gap-3 sm:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const query = new URLSearchParams();
            f.forEach((v, k) => {
              if (v) query.set(k, String(v));
            });
            setSearch(query.toString());
            setPage(1);
          }}
        >
          <Field name="q" label="Search" />
          {doctors && (
            <>
              <SelectField name="account_status" label="Account">
                <option value="">All</option>
                {["active", "suspended", "inactive"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </SelectField>
              <SelectField name="published" label="Publication">
                <option value="">All</option>
                <option value="1">Published</option>
                <option value="0">Unpublished</option>
              </SelectField>
              <SelectField name="specialization" label="Specialization">
                <option value="">All</option>
                {specs.data?.data.map((s) => (
                  <option value={s.slug} key={s.id}>
                    {s.name}
                  </option>
                ))}
              </SelectField>
              {section === "doctors" && (
                <SelectField name="verification_status" label="Verification">
                  <option value="">All</option>
                  {[
                    "draft",
                    "pending_review",
                    "verified",
                    "rejected",
                    "revoked",
                  ].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </SelectField>
              )}
            </>
          )}
          <Button className="self-end">Search</Button>
        </form>
      )}
      {staff && <Invite staff after={() => setRev(rev + 1)} />}
      {catalog && (
        <ActionForm
          title="New specialization"
          submit="Create"
          run={(f) =>
            save("specializations", { name: value(f, "name"), active: true })
          }
        >
          <Field name="name" label="Name" required />
        </ActionForm>
      )}
      {!rows.data ? (
        <LoadState error={rows.error} />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {rows.data.data.map((r) => (
              <article
                key={r.id}
                className="space-y-2 rounded-xl border border-slate-200 p-4"
              >
                <h2 className="text-lg font-bold">{r.name}</h2>
                {doctors ? (
                  <>
                    <p>{r.specializations.join(", ")}</p>
                    <p>
                      {r.account_status} · {r.verification_status} ·{" "}
                      {r.published ? "Published" : "Unpublished"}
                    </p>
                    <Link
                      className="underline"
                      href={"/admin/doctors/" + r.slug}
                    >
                      Open doctor
                    </Link>
                  </>
                ) : catalog ? (
                  <ActionForm
                    submit="Save"
                    run={(f) =>
                      save(
                        "specializations/" + r.id,
                        { name: value(f, "name"), active: f.has("active") },
                        "PUT",
                      )
                    }
                  >
                    <Field
                      label="Specialization"
                      name="name"
                      defaultValue={r.name}
                    />
                      <p>{r.doctors_count} assigned doctors · {r.slug}</p>
                    <Checkbox
                      label="Active"
                      name="active"
                      defaultChecked={r.active}
                    />
                  </ActionForm>
                ) : (
                  <>
                    <p>
                      {r.email} · {r.phone}
                    </p>
                    <p>
                      {r.roles.join(", ")} · {r.status}
                    </p>
                    {staff && (
                      <details>
                        <summary>Manage account</summary>
                        {r.blocked_reason.remove_admin && (
                          <p>At least one active admin must remain.</p>
                        )}
                        <p>
                          Last sign-in:{" "}
                          {r.last_login_at
                            ? new Date(r.last_login_at).toLocaleString(
                                "en-IN",
                                { timeZone: "Asia/Kolkata" },
                              ) + " IST"
                            : "Never"}
                        </p>
                        <ActionForm
                          title="Account status"
                          submit="Update status"
                          confirm="Apply account status to every role?"
                          run={(f) =>
                            save(
                              "users/" + r.id,
                              {
                                action: "status",
                                status: value(f, "status"),
                                reason: value(f, "reason"),
                              },
                              "PATCH",
                            )
                          }
                        >
                          <SelectField
                            name="status"
                            label="Status"
                            defaultValue={r.status}
                          >
                            {["active", "suspended", "inactive"].map((s) => (
                              <option
                                disabled={
                                  !!r.blocked_reason.suspend && s !== "active"
                                }
                                key={s}
                              >
                                {s}
                              </option>
                            ))}
                          </SelectField>
                          <Field label="Reason" name="reason" required />
                        </ActionForm>
                        <ActionForm
                          title="Staff roles"
                          submit="Update roles"
                          run={(f) =>
                            save(
                              "users/" + r.id,
                              {
                                action: "roles",
                                roles: f.getAll("roles"),
                                reason: value(f, "reason"),
                              },
                              "PATCH",
                            )
                          }
                        >
                          {["admin", "receptionist"].map((role) => (
                            <Checkbox
                              key={role}
                              name="roles"
                              label={role}
                              value={role}
                              defaultChecked={r.roles.includes(role)}
                              onClick={(e) => {
                                if (
                                  role === "admin" &&
                                  r.blocked_reason.remove_admin
                                )
                                  e.preventDefault();
                              }}
                            />
                          ))}
                          <Field name="reason" label="Reason" required />
                        </ActionForm>
                        {r.allowed_actions.includes("resend") && (
                          <ActionForm
                            submit="Resend invitation"
                            run={() =>
                              save(
                                "users/" + r.id,
                                { action: "resend" },
                                "PATCH",
                              )
                            }
                          />
                        )}
                      </details>
                    )}
                  </>
                )}
              </article>
            ))}
          </div>
          {rows.data.data.length === 0 && <p>No matching records.</p>}
          <nav className="flex gap-4" aria-label="Result pages">
            <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <Button
              disabled={page * rows.data.meta.per_page >= rows.data.meta.total}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </nav>
        </>
      )}
    </div>
  );
}
export function Invite({
  staff = false,
  after,
}: {
  staff?: boolean;
  after?: () => void;
}) {
  const specs = useRemote<Paginated<Item>>("specializations");
  const [sent, setSent] = useState("");
  return (
    <ActionForm
      title={staff ? "Invite staff" : "Onboard doctor"}
      submit="Create and send invitation"
      run={async (f) => {
        const email = value(f, "email");
        await write("admin/" + (staff ? "users" : "doctors"), {
          name: value(f, "name"),
          email,
          phone: value(f, "phone") || null,
          ...(staff
            ? { roles: f.getAll("roles") }
            : { specializations: f.getAll("specs") }),
        });
        setSent(email);
        after?.();
      }}
    >
      <Field label="Full name" name="name" required />
      <Field label="Email" type="email" name="email" required />
      <Field label="Mobile (+91)" type="tel" name="phone" />
      {staff ? (
        ["admin", "receptionist"].map((role) => (
          <Checkbox key={role} label={role} value={role} name="roles" />
        ))
      ) : (
        <fieldset>
          <legend>Specializations</legend>
          {specs.data?.data.map((s) => (
            <Checkbox key={s.id} label={s.name} value={s.id} name="specs" />
          ))}
        </fieldset>
      )}
      {sent && <p role="status">Invitation queued for {sent}.</p>}
    </ActionForm>
  );
}
