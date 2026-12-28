import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { report } from "../report";
const input = { days: 7, currency: "RUB", campaign: "a&b" };
const mock = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.stubEnv("UMAMI_TOKEN", "fixture");
  vi.stubEnv("UMAMI_ORIGIN", "https://analytics.example.org");
  vi.stubEnv("UMAMI_WEBSITE", "00000000-0000-4000-8000-000000000001");
  vi.stubGlobal("fetch", mock);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  mock.mockReset();
});
const traffic = () =>
  mock
    .mockResolvedValueOnce(Response.json({ visitors: 11, visits: 20, pageviews: 32 }))
    .mockResolvedValueOnce(Response.json([{ x: "a&b", y: 11 }]));
it("filters all endpoints and normalizes decimal revenue", async () => {
  traffic().mockResolvedValueOnce(Response.json({ count: 2, sum: "123.45" }));
  const data = await report(input);
  expect(data.result).toMatchObject({
    visitors: 11,
    campaigns: [{ name: "a&b", value: 11 }],
    revenue: 123.45,
  });
  expect(mock).toHaveBeenCalledTimes(3);
  for (const [url, options] of mock.mock.calls) {
    const u = new URL(String(url));
    expect(u.origin).toBe("https://analytics.example.org");
    expect(u.searchParams.get("utmCampaign")).toBe("a&b");
    expect(Number(u.searchParams.get("endAt")) - Number(u.searchParams.get("startAt"))).toBe(
      7 * 86400000,
    );
    expect(options?.redirect).toBe("error");
    expect(options?.method ?? "GET").toBe("GET");
  }
});
it("distinguishes no sales from a denied report", async () => {
  traffic().mockResolvedValueOnce(new Response("", { status: 403 }));
  expect((await report(input)).result?.revenue).toBeNull();
  traffic().mockResolvedValueOnce(Response.json({ count: 0, sum: null }));
  expect((await report(input)).result?.revenue).toBe(0);
});
it.each(["http://example.org", "https://a.example/private", "https://user@example.org"])(
  "rejects invalid origin %s",
  async (origin) => {
    vi.stubEnv("UMAMI_ORIGIN", origin);
    expect((await report(input)).error).toBeTruthy();
    expect(mock).not.toHaveBeenCalled();
  },
);
it("requires user credentials", async () => {
  vi.stubEnv("UMAMI_TOKEN", "");
  expect((await report(input)).error).toBeTruthy();
  expect(mock).not.toHaveBeenCalled();
});
it("fails closed on broken stats", async () => {
  mock
    .mockResolvedValueOnce(Response.json({}))
    .mockResolvedValueOnce(Response.json([]))
    .mockRejectedValueOnce(new Error("private-fixture"));
  const r = await report(input);
  expect(r.error).toBeTruthy();
  expect(JSON.stringify(r)).not.toContain("private-fixture");
});

it("preserves refund-only totals", async () => {
  traffic().mockResolvedValueOnce(Response.json({ count: 0, sum: "-100.50" }));
  expect((await report(input)).result?.revenue).toBe(-100.5);
});
it("filters all requests by anonymous visitor and omits the ID from output", async () => {
  const distinctId = "00000000-0000-4000-8000-000000000003";
  traffic().mockResolvedValueOnce(Response.json({ count: 1, sum: 15 }));
  const response = await report({ ...input, distinctId });
  expect(response.result?.visitorFiltered).toBe(true);
  expect(JSON.stringify(response)).not.toContain(distinctId);
  for (const [url] of mock.mock.calls)
    expect(new URL(String(url)).searchParams.get("distinctId")).toBe(distinctId);
});
it("rejects personal data as a visitor filter", async () => {
  expect((await report({ ...input, distinctId: "user@example.invalid" })).error).toBeTruthy();
  expect(mock).not.toHaveBeenCalled();
});
