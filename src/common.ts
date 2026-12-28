export const fail = (): never => {
  throw new Error("Invalid response");
};
export const optionalFilter = (value: unknown) => {
  if (value === undefined || value === null || value === "") return "";
  if (
    typeof value !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u.test(value)
  )
    return fail();
  return value;
};
export const obj = (x: unknown): Record<string, unknown> => {
  if (!x || typeof x !== "object" || Array.isArray(x)) return fail();
  return Object.fromEntries(Object.entries(x));
};
export const getBody = async (res: Response) => {
  if (!res.ok) return fail();
  const raw = await res.text();
  if (raw.length > 4_000_000) return fail();
  const body: unknown = JSON.parse(raw);
  return body;
};
