import type { Entry } from "./application";
export type SavedTeam = Pick<
  Entry,
  "id" | "status" | "compartment" | "payload" | "file"
> & { created_at: string };

export function sheetUpdate(row: SavedTeam, title: string) {
  // The database assigns immutable sequence numbers. A retry targets the same row.
  const sequence = /^HBG-2027-(\d{9})$/.exec(row.id);
  if (!sequence || !Number(sequence[1]))
    throw Error("Invalid application number");
  const index = Number(sequence[1]) + 1;
  const p = row.payload;
  const values = [
    row.id,
    row.created_at,
    p.team,
    row.status,
    row.compartment,
    p.name,
    p.email,
    ...[0, 1, 2].flatMap((i) => [
      p.members[i]?.name ?? "",
      p.members[i]?.email ?? "",
    ]),
    p.problem,
    title,
    p.custom ?? "",
    p.filename ?? "",
    row.file,
    p.demo ?? "",
  ];
  return {
    range: `Registrations!A${index}:S${index}`,
    values: [values.map((v) => String(v ?? ""))],
  };
}
