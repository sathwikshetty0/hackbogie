import assert from "node:assert/strict";
import { sheetUpdate } from "../src/lib/sheetRow.ts";
const fixture = {
  id: "HBG-2027-000000001",
  created_at: "2026-12-21T00:00:00Z",
  status: "Waitlisted",
  compartment: "",
  token: "not-exported",
  file: "sample/demo.pdf",
  payload: {
    team: "Sample",
    name: "A",
    email: "a@example.com",
    members: [
      { name: "B", email: "b@example.com" },
      { name: "C", email: "c@example.com" },
    ],
    problem: "R1",
    filename: "demo.pdf",
  },
};
const first = sheetUpdate(fixture, "The coach at 6 AM");
assert.equal(first.range, "Registrations!A2:S2");
assert.equal(first.values[0].length, 19);
assert.deepEqual(first.values[0].slice(5, 13), [
  "A",
  "a@example.com",
  "B",
  "b@example.com",
  "C",
  "c@example.com",
  "",
  "",
]);
assert.ok(!JSON.stringify(first).includes(fixture.token));
fixture.payload.members.push({ name: "D", email: "d@example.com" });
fixture.payload.problem = "OWN";
fixture.payload.custom = "How might we help a passenger?";
fixture.status = "Confirmed";
const edit = sheetUpdate(fixture, "Open innovation");
assert.equal(first.range, edit.range);
assert.equal(edit.values[0][3], "Confirmed");
assert.equal(edit.values[0][12], "d@example.com");
assert.equal(edit.values[0][15], fixture.payload.custom);
assert.throws(() => sheetUpdate({ ...fixture, id: "HBG-2027-000000000" }, ""));
assert.throws(() => sheetUpdate({ ...fixture, id: "demo" }, ""));
console.log("Registration row mapping passed");
