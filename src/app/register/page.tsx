"use client";
import { useState } from "react";
import { useForm, useWatch, useFieldArray, FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  ArrowLeft,
  TrainFront,
  UsersRound,
  FileUp,
  ClipboardCheck,
  Plus,
  Trash2,
  Check,
  Presentation,
  Ticket,
  Info,
  CalendarDays,
  Pencil,
  Link2,
} from "lucide-react";
import Portal from "@/components/Portal";
import Train from "@/components/TrainIllustration";
import {
  Form,
  Entry,
  schema,
  empty,
  samples,
  statuses,
} from "@/lib/application";
import { localDeck, presentation } from "@/lib/presentation";
import { db, syncRegistrations, useContent } from "@/lib/db";
import { tracks, event, cases } from "@/lib/event";
import { labels, clauses, compose, splitStatement } from "@/lib/definitions";
const hints = [
  "Who experiences the problem?",
  "What should change?",
  "What is the baseline and its unit?",
  "What target would count as success?",
  "What improves for them?",
  "What makes this difficult?",
];
import "./reservation.css";
const steps = ["Team details", "Project details", "Review & submit"];
const icons = [UsersRound, FileUp, ClipboardCheck];
function Reservation({ owner, entry }: { owner: string; entry?: Entry }) {
  const [choice] = useState(() =>
    cases.find(
      (c) => c.id === new URLSearchParams(window.location.search).get("case"),
    ),
  );
  const [parts, change] = useState(() => splitStatement(entry?.payload.custom));
  const [step, go] = useState(0),
    [file, pick] = useState<File>(),
    [error, msg] = useState(""),
    [pendingSync, pending] = useState(false),
    [done, finish] = useState(""),
    [busy, wait] = useState(false);
  const {
    register,
    control,
    setValue,
    getFieldState,
    trigger,
    handleSubmit,
    formState,
    clearErrors,
  } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      team: "",
      ...empty,
      members: [{ ...empty }, { ...empty }],
      track: choice?.track ?? tracks[0],
      problem: choice?.id ?? "",
      custom: "",
      demo: "",
      ...entry?.payload,
      consent: false,
      declaration: false,
    },
  });
  const members = useFieldArray({ control, name: "members" }),
    data = useContent(),
    v = useWatch({ control }),
    own = v.problem === "OWN";
  const problems = data.cases;
  const selected = problems.find((c) => c.id === v.problem);
  const filename =
    file?.name || entry?.payload.filename || entry?.file.split("/").pop();
  const jump = (n: number) => {
    msg("");
    go(n);
    window.scrollTo(0, 0);
  };
  function field(
    name: FieldPath<Form>,
    label: string,
    placeholder: string,
    type = "text",
  ) {
    const err = getFieldState(name, formState).error;
    return (
      <label className="bookingField">
        {label}
        <input
          {...register(name)}
          placeholder={placeholder}
          type={type}
          autoComplete="off"
          aria-invalid={!!err}
          aria-describedby={err ? name + "-issue" : undefined}
        />
        {err && (
          <span id={name + "-issue"} role="alert">
            {name === "demo"
              ? "Enter an HTTPS link or leave this blank."
              : err.message}
          </span>
        )}
      </label>
    );
  }
  async function submit(values: Form) {
    let path = entry?.file || "";
    const payload = {
      ...entry?.payload,
      ...values,
      custom: own ? values.custom : "",
      filename,
    };
    if (!own && !selected)
      throw Error("Select a published case or enter your own problem.");
    if (!filename) throw Error("Attach your presentation before submitting.");
    if (db) {
      if (file) {
        const { ext, type } = await presentation(file);
        path = owner + "/" + crypto.randomUUID() + "." + ext;
        const { error } = await db.storage
          .from("submissions")
          .upload(path, file, { contentType: type });
        if (error) throw error;
      }
      const table = db.from("applications"),
        values = { payload, file: path };
      const { data, error } = await (
        entry ? table.update(values).eq("id", entry.id) : table.insert(values)
      )
        .select("id")
        .single();
      if (error) throw error;
      finish(data.id);
      void syncRegistrations(data.id).catch(() => pending(true));
    } else {
      if (
        entry &&
        samples().find((r) => r.id === entry.id)?.status !== "Waitlisted"
      )
        throw Error(
          "Your status changed. Open your dashboard to see the latest decision.",
        );
      const rows = samples(),
        id =
          entry?.id ||
          "HBG-2027-" + crypto.randomUUID().slice(0, 8).toUpperCase();
      if (file) {
        path = "local/" + crypto.randomUUID();
        await localDeck(path, file);
      }
      const row = {
        status: statuses[0],
        payment: "Not requested",
        compartment: "",
        attendance: false,
        feedback: "",
        certificate: "",
        token: crypto.randomUUID(),
        ...entry,
        owner,
        id,
        payload,
        file: path,
      };
      localStorage.entries = JSON.stringify([
        ...rows.filter((r) => r.owner !== owner),
        row,
      ]);
      finish(id);
    }
    window.scrollTo(0, 0);
  }
  if (done || (entry && entry.status !== statuses[0]))
    return (
      <div className="bookingFinish">
        <Ticket size={48} />
        <h1>
          {done
            ? db
              ? "Application saved"
              : "Demo saved locally"
            : "Submission locked"}
        </h1>
        <strong>
          {done || entry?.id} ·{" "}
          {done
            ? "Waiting list"
            : entry?.status === "Confirmed"
              ? "Seats confirmed"
              : entry?.status}
        </strong>
        <p>
          {done
            ? "Your team is on the waiting list. Check your dashboard for organiser confirmation and your event pass. No payment has been taken. A separate railway ticket is required."
            : "Your team can view its status in the dashboard."}
        </p>
        {pendingSync && (
          <p role="status">
            Your application is saved. Organiser sheet sync is pending. You do
            not need to resubmit.
          </p>
        )}
        <a href="/dashboard" className="forward">
          Team dashboard <ArrowRight size={18} />
        </a>
      </div>
    );
  const Heading = icons[step];
  return (
    <>
      <div className="bookingTitle">
        <h1>Team reservation</h1>
        <ol>
          {steps.map((name, i) => {
            const Icon = icons[i];
            return (
              <li
                key={name}
                aria-current={step === i ? "step" : undefined}
                className={step > i ? "complete" : ""}
              >
                <button
                  type="button"
                  disabled={step <= i}
                  onClick={() => jump(i)}
                >
                  <span>
                    {step > i ? <Check size={18} /> : <Icon size={18} />}
                  </span>
                  {name}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="bookingGrid">
        <form
          className="bookingForm"
          noValidate
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            wait(true);
            msg("");
            try {
              if (step === 0) {
                if (
                  await trigger(["team", "name", "email", "members"], {
                    shouldFocus: true,
                  })
                )
                  jump(1);
              } else if (step === 1) {
                if (own && parts.some((v) => !v.trim()))
                  throw Error(
                    "Complete all six parts of your problem statement.",
                  );
                const valid = await trigger(
                  ["track", "problem", "custom", "demo"],
                  { shouldFocus: true },
                );
                if (!own && !selected)
                  throw Error("Choose a problem statement or enter your own.");
                if (!valid) return;
                if (file) await presentation(file);
                else if (!filename)
                  throw Error("Attach your presentation to continue.");
                jump(2);
              } else
                await handleSubmit(submit, () =>
                  msg("Check the required details and consent."),
                )(e);
            } catch (e) {
              msg((e as Error).message);
            } finally {
              wait(false);
            }
          }}
        >
          <h2>
            <Heading size={21} />
            {steps[step]}
            <span>STEP 0{step + 1} / 03</span>
          </h2>
          <div className="bookingBody">
            {step === 0 && (
              <>
                {field("team", "Team name", "Enter your team name")}
                <div className="rosterTitle">
                  <h3>Team members</h3>
                  <span>3–4 students</span>
                </div>
                {[null, ...members.fields].map((m, i) => (
                  <fieldset className="passenger" key={m?.id || "leader"}>
                    <legend>
                      {i === 0 ? "Team leader" : "Member " + (i + 1)}
                    </legend>
                    <div className="passengerGrid">
                      <span className="seatIndex">0{i + 1}</span>
                      {field(
                        i === 0 ? "name" : `members.${i - 1}.name`,
                        "Full name",
                        i === 0 ? "Team leader" : "Member " + (i + 1),
                      )}
                      {field(
                        i === 0 ? "email" : `members.${i - 1}.email`,
                        "Email ID",
                        "name@example.com",
                        "email",
                      )}
                    </div>
                  </fieldset>
                ))}
                <button
                  type="button"
                  className="addPassenger"
                  onClick={() => {
                    clearErrors("members");
                    if (members.fields.length === 2)
                      members.append({ ...empty });
                    else members.remove(2);
                  }}
                >
                  {members.fields.length === 2 ? (
                    <>
                      <Plus size={17} />
                      Add fourth member
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      Remove fourth member
                    </>
                  )}
                </button>
              </>
            )}
            {step === 1 && (
              <>
                <h3>Problem statement</h3>
                <div className="choice">
                  {["Choose a listed problem", "Write your own"].map(
                    (text, i) => (
                      <button
                        key={text}
                        type="button"
                        aria-pressed={own === Boolean(i)}
                        onClick={() => {
                          if (own !== Boolean(i)) {
                            setValue("problem", i ? "OWN" : "");
                            setValue(
                              "track",
                              i ? "Open innovation" : tracks[0],
                            );
                            clearErrors(["custom", "problem"]);
                            msg("");
                          }
                        }}
                      >
                        {text}
                      </button>
                    ),
                  )}
                </div>
                {own ? (
                  <fieldset className="ownDefinition">
                    <legend>Your problem statement</legend>
                    {labels.map((label, i) => (
                      <label key={label} className="bookingField">
                        {clauses[i]} · {label}
                        <input
                          maxLength={230}
                          name={"definition" + i}
                          value={parts[i]}
                          placeholder={hints[i]}
                          onChange={(e) => {
                            const next = parts.map((v, j) =>
                              j === i ? e.target.value : v,
                            );
                            change(next);
                            setValue("custom", compose(next));
                            clearErrors("custom");
                          }}
                        />
                      </label>
                    ))}
                    {formState.errors.custom && (
                      <span role="alert">
                        {formState.errors.custom.message}
                      </span>
                    )}
                  </fieldset>
                ) : (
                  <>
                    <label className="bookingField">
                      Problem statement
                      <select
                        {...register("problem", {
                          onChange: (e) => {
                            msg("");
                            setValue(
                              "track",
                              problems.find((c) => c.id === e.target.value)
                                ?.track || tracks[0],
                            );
                          },
                        })}
                      >
                        <option value="">Select a problem</option>
                        {problems.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.id} · {c.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    {selected && (
                      <p className="caseNote">
                        {selected.background} ·{" "}
                        <a
                          className="underline"
                          href={"/problems?case=" + selected.id}
                          target="_blank"
                          rel="noopener"
                        >
                          Explore in 3D ↗
                        </a>
                      </p>
                    )}
                  </>
                )}
                <label className="bookingField">
                  Team presentation
                  <span className="uploadBox">
                    <Presentation size={28} />
                    <span>
                      <strong>{filename || "Choose your presentation"}</strong>
                      <br />
                      PPT, PPTX or PDF · Up to 10 MB
                    </span>
                    <b>{filename ? "Replace" : "Browse"}</b>
                    <input
                      type="file"
                      aria-label="Team presentation"
                      accept=".ppt,.pptx,.pdf"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          pick(f);
                          msg("");
                        }
                        e.currentTarget.value = "";
                      }}
                    />
                  </span>
                </label>
                {field("demo", "Prototype link (optional)", "https://", "url")}
              </>
            )}
            {step === 2 && (
              <>
                <div className="reviewHeading">
                  <h3>{v.team}</h3>
                  <button type="button" onClick={() => jump(0)}>
                    <Pencil size={15} />
                    Edit team
                  </button>
                </div>
                {[v, ...(v.members ?? [])].map((m, i) => (
                  <div key={m.email} className="reviewLine">
                    <span>
                      {i + 1}. {m.name}
                      {!i && " (Leader)"}
                    </span>
                    {m.email}
                  </div>
                ))}
                <div className="reviewHeading">
                  <h3>Project details</h3>
                  <button type="button" onClick={() => jump(1)}>
                    <Pencil size={15} />
                    Edit project
                  </button>
                </div>
                <p className="whitespace-pre-wrap">
                  {own ? v.custom : v.problem + " · " + selected?.title}
                </p>
                <p className="material">
                  <Presentation size={19} />
                  {filename}
                </p>
                {v.demo && (
                  <p className="material">
                    <Link2 size={18} />
                    {v.demo}
                  </p>
                )}
                <label className="confirmLine">
                  <input type="checkbox" {...register("declaration")} />I
                  confirm the team details and presentation are accurate.
                </label>
                {formState.errors.declaration && (
                  <span role="alert">Declaration required</span>
                )}
                <label className="confirmLine">
                  <input type="checkbox" {...register("consent")} />
                  All members agree to share these details with the organisers
                  for review and event coordination.
                </label>
                {formState.errors.consent && (
                  <span role="alert">Consent required</span>
                )}
              </>
            )}
            {error && <p role="alert">{error}</p>}
          </div>
          <div className="bookingActions">
            {step ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => jump(step - 1)}
              >
                <ArrowLeft size={17} />
                Back
              </button>
            ) : (
              <a href="/">
                <ArrowLeft size={17} />
                Home
              </a>
            )}
            <button type="submit" className="forward" disabled={busy}>
              {busy
                ? "Please wait…"
                : step < 2
                  ? "Continue"
                  : db
                    ? "Submit application"
                    : "Save demo"}
              <ArrowRight size={19} />
            </button>
          </div>
        </form>
        <aside className="journeyStub">
          <div className="stubHeader">
            <Ticket size={22} />
            Journey summary
          </div>
          <div className="stubArt">
            <span>HACK BOGIE</span>
            <Train />
          </div>
          <div className="stubBody">
            <div className="stationPair">
              Tumakuru{" "}
              <span>
                <TrainFront size={17} />
              </span>{" "}
              Talaguppa
            </div>
            <p>
              <CalendarDays size={17} />
              {event.date} · Round trip
            </p>
            <dl>
              <div>
                <dt>Outward / Return</dt>
                <dd>16555 / 16556</dd>
              </div>
              <div>
                <dt>Team size</dt>
                <dd>{members.fields.length + 1} members</dd>
              </div>
              <div>
                <dt>Reporting at</dt>
                <dd>{event.report}</dd>
              </div>
            </dl>
          </div>
          <div className="stubTotal">
            Due now <strong>₹0</strong>
          </div>
          <div className="feeNote">
            <Info size={16} />
            <span>
              Proposed fee of ₹{event.fee.toLocaleString("en-IN")} per team only
              after selection. Applying does not reserve a train seat.
            </span>
          </div>
        </aside>
      </div>
    </>
  );
}
export default function Page() {
  return (
    <Portal booking>
      {(owner, rows) => (
        <Reservation
          owner={owner}
          entry={rows.find((r) => r.owner === owner)}
        />
      )}
    </Portal>
  );
}
