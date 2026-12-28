import { obj, fail, optionalFilter } from "./common";
export const readDeal = (raw: unknown, id: string) => {
  const row = obj(obj(obj(raw).data).opportunity);
  if (row.id !== id) return fail();
  const field = (key: string) => {
    const value = row[key];
    if (typeof value !== "string" || !value.trim()) return fail();
    return value.trim();
  };
  const campaign = field("umamiCampaign");
  if (!/^[\p{L}\d._-]{1,100}$/u.test(campaign)) return fail();
  return { distinctId: optionalFilter(row.umamiDistinctId), campaign };
};
