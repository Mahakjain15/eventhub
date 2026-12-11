import test from "node:test";
import assert from "node:assert/strict";
import { validateAnswers } from "../lib/formValidate";
import { regState } from "../lib/reg";
import { slugify } from "../lib/utils";

const fields: any[] = [
  { key: "name", label: "Name", type: "text", required: true },
  { key: "email", label: "Email", type: "email", required: true },
  { key: "phone", label: "Phone", type: "phone", required: false },
  { key: "age", label: "Age", type: "number", required: false, rules: { min: 16, max: 60 } },
  { key: "year", label: "Year", type: "dropdown", required: false, options: ["1", "2"] },
];
test("required + email + phone validation", () => {
  const r = validateAnswers(fields, { email: "bad", phone: "abc" });
  assert.ok(r.errors.name && r.errors.email && r.errors.phone);
});
test("number range and dropdown options", () => {
  assert.ok(validateAnswers(fields, { name: "A", email: "a@b.co", age: "5" }).errors.age);
  assert.ok(validateAnswers(fields, { name: "A", email: "a@b.co", year: "9" }).errors.year);
  assert.deepEqual(validateAnswers(fields, { name: "A", email: "a@b.co", age: "20", extra: "ignored" }).errors, {});
});
const base = { status: "published", maxRegistrations: 10, regStart: null, regEnd: null, tickets: [{ id: "g", name: "General", quantity: 5 }, { id: "v", name: "VIP", quantity: 5 }] };
test("seats: per category and event cap", () => {
  const s = regState(base, { g: 5, v: 3 });
  assert.equal(s.tickets.find((t: any) => t.id === "g")!.remaining, 0);
  assert.equal(s.tickets.find((t: any) => t.id === "v")!.remaining, 2);
  assert.equal(s.open, true);
  assert.equal(regState({ ...base, maxRegistrations: 8 }, { g: 5, v: 3 }).open, false);
});
test("closes when ended, closed, draft or sold out", () => {
  assert.equal(regState({ ...base, regEnd: new Date(Date.now() - 1000) }, {}).open, false);
  assert.equal(regState({ ...base, status: "closed" }, {}).open, false);
  assert.equal(regState({ ...base, status: "draft" }, {}).open, false);
  assert.equal(regState(base, { g: 5, v: 5 }).open, false);
});
test("slugify", () => assert.equal(slugify("TechFest 2027!"), "techfest-2027"));
test("file upload validation", () => {
  const fileFields = [{ key: "resume", label: "Resume", type: "file", required: true }];
  assert.ok(validateAnswers(fileFields, { resume: "not-a-file" }).errors.resume);
  assert.deepEqual(validateAnswers(fileFields, { resume: "data:application/pdf;base64,AAAA" }).errors, {});
  assert.ok(validateAnswers(fileFields, { resume: `data:application/pdf;base64,${"A".repeat(1_500_001)}` }).errors.resume);
});
