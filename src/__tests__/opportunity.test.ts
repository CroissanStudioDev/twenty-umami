import { it, expect } from "vitest";
import { readDeal } from "../opportunity";
const record = (values: object) => ({ data: { opportunity: { id: "current", ...values } } });
const fields = { umamiCampaign: "winter_demo" };
it("extracts only report fields", () =>
  expect(readDeal(record({ ...fields, name: "private" }), "current")).toEqual({
    distinctId: "",
    campaign: "winter_demo",
  }));
it("rejects stale deal IDs", () => expect(() => readDeal(record(fields), "previous")).toThrow());
it("rejects missing permissions", () => expect(() => readDeal(record({}), "current")).toThrow());
it.each([
  { umamiCampaign: "" },
  { umamiCampaign: "client@example.invalid" },
  { umamiCampaign: "a&b" },
  { umamiCampaign: "*" },
])("rejects invalid metadata %j", (patch) =>
  expect(() => readDeal(record({ ...fields, ...patch }), "current")).toThrow(),
);
it("rejects malformed optional filters instead of broadening the report", () =>
  expect(() => readDeal(record({ ...fields, umamiDistinctId: "bad" }), "current")).toThrow());
