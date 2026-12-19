import { z } from "zod";
import { tracks } from "./event";
const required = z.string().trim().min(1, "Required").max(120);
export const member = z.object({
  name: required,
  email: z.string().trim().email("Enter a valid email address"),
  department: required.optional(),
  year: required.optional(),
});
export const schema = z
  .object({
    team: required,
    name: required,
    email: member.shape.email,
    members: z.array(member).min(2).max(3),
    track: required,
    problem: required,
    custom: z.string().trim().max(1500),
    demo: z.union([z.literal(""), z.url({ protocol: /^https$/ })]),
    consent: z.boolean().refine(Boolean, "Consent required"),
    declaration: z.boolean().refine(Boolean, "Declaration required"),
  })
  .superRefine((a, c) => {
    const emails = new Set<string>();
    for (const [i, m] of [a, ...a.members].entries()) {
      const email = m.email.toLowerCase();
      if (emails.has(email))
        c.addIssue({
          code: "custom",
          path: ["members", i - 1, "email"],
          message: "Use a different email for each member",
        });
      emails.add(email);
    }
    if (a.problem === "OWN" && a.custom.length < 10)
      c.addIssue({
        code: "custom",
        path: ["custom"],
        message: "Describe your problem in at least 10 characters.",
      });
  });
export type Form = z.infer<typeof schema>;
type Legacy = Partial<
  Record<
    | "college"
    | "phone"
    | "department"
    | "year"
    | "github"
    | "concept"
    | "skills"
    | "solution"
    | "understanding",
    string
  >
>;
export type Entry = {
  id: string;
  owner: string;
  payload: Omit<Form, "custom"> &
    Legacy & { custom?: string; filename?: string };
  status: string;
  payment: string;
  compartment: string;
  token: string;
  attendance: boolean;
  feedback: string;
  certificate: string;
  file: string;
};
export const statuses = [
  "Waitlisted",
  "Under Review",
  "Shortlisted",
  "Not Selected",
  "Payment Pending",
  "Confirmed",
];
export function label(status: string) {
  return status === "Waitlisted"
    ? "Waiting list"
    : status === "Confirmed"
      ? "Seats confirmed"
      : status;
}
export const empty = { name: "", email: "" };
const demo: Entry = {
  id: "HBG-2027-0001",
  owner: "sample",
  payload: {
    team: "Sample Express",
    college: "Demo college",
    department: "CSE",
    track: tracks[0],
    problem: "R8",
    name: "Sample A",
    email: "a@example.org",
    phone: "9000000000",
    year: "2",
    members: ["b", "c"].map((n) => ({
      name: "Sample " + n,
      email: n + "@example.org",
      department: "CSE",
      year: "2",
    })),
    skills: "Web development",
    understanding: "Limited network access",
    solution: "Store local copies of timetables",
    concept: "A small offline route planner",
    github: "",
    demo: "",
    consent: true,
    declaration: true,
  },
  status: "Confirmed",
  payment: "Waived",
  compartment: "S1",
  token: "SAMPLE-ONLY",
  attendance: false,
  feedback: "",
  certificate: "",
  file: "",
};
export function samples(): Entry[] {
  const rows: Entry[] = JSON.parse(localStorage.entries || "null") || [demo];
  return rows.map((r) =>
    r.status === "Application Submitted" ? { ...r, status: "Waitlisted" } : r,
  );
}
