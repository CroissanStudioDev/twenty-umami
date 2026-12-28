import { fail, getBody, obj, optionalFilter } from "./common";
const count = (n: unknown) =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= 0 ? n : fail();
export const report = async (body: unknown) => {
  const token = process.env.UMAMI_TOKEN?.trim(),
    site = process.env.UMAMI_WEBSITE?.trim(),
    origin = process.env.UMAMI_ORIGIN?.trim();
  if (!token || !site || !origin || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/iu.test(site))
    return { error: "Проверьте адрес Umami, ID сайта и личный токен." };
  try {
    const base = new URL(origin);
    if (base.protocol !== "https:" || base.origin !== origin.replace(/\/$/u, "")) return fail();
    const { days, campaign, currency } = obj(body);
    if (
      typeof days !== "number" ||
      ![7, 30, 90].includes(days) ||
      typeof campaign !== "string" ||
      campaign.length > 100 ||
      typeof currency !== "string" ||
      !/^[A-Z]{3}$/u.test(currency)
    )
      return fail();
    const distinctId = optionalFilter(obj(body).distinctId);
    const endAt = Date.now();
    const range = new URLSearchParams({
      startAt: String(endAt - days * 86400000),
      endAt: String(endAt),
    });
    if (distinctId) range.set("distinctId", distinctId);
    if (campaign) range.set("utmCampaign", campaign);
    const signal = AbortSignal.timeout(12000);
    const get = async (path: string, extra: string) =>
      getBody(
        await fetch(
          base.origin + "/api/websites/" + site + "/" + path + "?" + range.toString() + extra,
          { signal, headers: { Authorization: "Bearer " + token }, redirect: "error" },
        ),
      );
    const [stats, metrics, revenue] = await Promise.all([
      get("stats", ""),
      get("metrics", "&type=utmCampaign&limit=10"),
      get("revenue/stats", "&currency=" + currency).catch(() => null),
    ]);
    const s = obj(stats);
    if (!Array.isArray(metrics)) return fail();
    const campaigns = metrics
      .slice(0, 10)
      .map((item) => {
        const { x, y } = obj(item);
        if (typeof x !== "string") return fail();
        return { name: x.slice(0, 100), value: count(y) };
      })
      .filter((row) => row.name !== "");
    const value = revenue === null ? null : obj(revenue);
    const total = value?.count === 0 && value.sum === null ? 0 : value?.sum;
    const amount =
      typeof total === "number" || (typeof total === "string" && /^-?\d+(\.\d+)?$/u.test(total))
        ? Number(total)
        : null;
    return {
      result: {
        days,
        campaign,
        currency,
        campaigns,
        endAt,
        visitorFiltered: !!distinctId,
        visitors: count(s.visitors),
        visits: count(s.visits),
        pageviews: count(s.pageviews),
        revenue: amount !== null && Number.isFinite(amount) ? amount : null,
      },
    };
  } catch {
    return {
      error: "Не удалось получить отчёт. Проверьте подключение и доступ к статистике сайта.",
    };
  }
};
