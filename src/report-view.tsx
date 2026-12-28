import { useSelectedRecordIds, useSelectedObjectMetadata } from "twenty-sdk/front-component";
import { readDeal } from "./opportunity";
import { RestApiClient } from "twenty-client-sdk/rest";
import { useEffect, useState, useRef } from "react";
import { MainButton, TextInput, LightButton } from "twenty-ui/components/input";
import { useTheme } from "twenty-ui/theme";
import type { report } from "./report";
type Reply = Awaited<ReturnType<typeof report>>;
const money = (n: number, currency: string) =>
  new Intl.NumberFormat("ru-RU", { style: "currency", currency }).format(n);
const loadDeal = (dealId: string) =>
  new RestApiClient()
    .get<unknown>("/rest/opportunities/" + dealId, {
      query: { fields: "id,umamiCampaign,umamiDistinctId", depth: 0 },
    })
    .then((raw) => readDeal(raw, dealId));
export const DealWidget = () => {
  const ids = useSelectedRecordIds();
  const meta = useSelectedObjectMetadata();
  if (ids.length !== 1 || meta?.nameSingular !== "opportunity" || !/^[a-f0-9-]{36}$/iu.test(ids[0]))
    return <p>Откройте одну сделку.</p>;
  return <ReportView key={ids[0]} dealId={ids[0]} />;
};
export const ReportView = ({ dealId }: { dealId?: string }) => {
  const theme = useTheme();
  const [form, setForm] = useState({ distinctId: "", campaign: "", currency: "RUB", days: 30 });
  const [response, setResponse] = useState<Reply>();
  const [loading, setLoading] = useState(false);
  const busy = useRef(false);
  const change = (patch: Partial<typeof form>) => {
    setResponse(undefined);
    setForm((prev) => ({ ...prev, ...patch }));
  };
  const [status, setStatus] = useState(dealId ? "loading" : "ready");
  const [revision, reload] = useState(0);
  useEffect(() => {
    if (!dealId) return;
    let active = true;
    setStatus("loading");
    setResponse(undefined);
    void loadDeal(dealId)
      .then((values) => {
        if (!active) return;

        setForm((prev) => ({ ...prev, ...values }));
        setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [dealId, revision]);
  if (status === "loading") return <p role="status">Загружаем сделку…</p>;
  if (status === "error")
    return (
      <div>
        <p role="alert">
          Проверьте Distinct ID и заполните Umami UTM Campaign в сделке. Используйте буквы, цифры,
          точку, дефис или подчёркивание.
        </p>
        <MainButton onClick={() => reload((v) => v + 1)}>Повторить</MainButton>
      </div>
    );
  const run = async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setResponse(undefined);
    try {
      if (dealId) {
        const live = await loadDeal(dealId);
        if (live.distinctId !== form.distinctId || live.campaign !== form.campaign) {
          setResponse({
            error: "Данные сделки изменились. Нажмите «Перечитать сделку» и проверьте значения.",
          });
          return;
        }
      }
      const reply = await new RestApiClient().post<Reply>("/s/croissan/umami/report", form);
      if (!reply?.result && !reply?.error) throw new Error();
      setResponse(reply);
    } catch {
      setResponse({
        error: "Не удалось получить ответ от Twenty. Проверьте настройки приложения.",
      });
    } finally {
      busy.current = false;
      setLoading(false);
    }
  };
  const r = response?.result;
  const line = {
    display: "flex",
    justifyContent: "space-between",
    gap: theme.spacing[2],
    paddingBlock: theme.spacing[2],
    borderBottom: "1px solid " + theme.border.color.light,
  };
  return (
    <div
      style={{
        height: "100%",
        overflowY: "auto",
        color: theme.font.color.primary,
        overflowWrap: "anywhere",
      }}
    >
      <div
        style={{
          display: "grid",
          gap: theme.spacing[4],
          maxWidth: 620,
          margin: "0 auto",
          padding: theme.spacing[5],
        }}
      >
        <strong style={{ fontSize: theme.font.size.xl }}>Трафик и выручка</strong>
        <div style={{ color: theme.font.color.secondary, lineHeight: 1.55 }}>
          {dealId
            ? "Период отсчитывается от момента запроса."
            : "Сводка по сайту за скользящий период. Для фильтра укажите точное значение utm_campaign."}
        </div>
        {dealId && (
          <div>
            <p>
              {form.distinctId
                ? "Фильтр по посетителю и кампании. У посетителя могут быть другие сделки."
                : "Итоги всей кампании из сделки. Выручка кампании может включать другие сделки."}
            </p>
            <MainButton disabled={loading} onClick={() => reload((v) => v + 1)}>
              Перечитать сделку
            </MainButton>
          </div>
        )}
        <TextInput
          label={dealId ? "Кампания сделки" : "Кампания · необязательно"}
          value={form.campaign}
          disabled={loading || !!dealId}
          onValueChange={(v) => change({ campaign: v })}
        />
        <TextInput
          label="Валюта · ISO 4217"
          value={form.currency}
          disabled={loading}
          onValueChange={(v) => change({ currency: v })}
        />
        <div style={{ display: "flex", flexWrap: "wrap", gap: theme.spacing[2] }}>
          {[7, 30, 90].map((days) => (
            <LightButton
              key={days}
              disabled={loading}
              aria-pressed={form.days === days}
              onClick={() => change({ days })}
            >
              {form.days === days ? "✓ " : ""}
              {days} дн.
            </LightButton>
          ))}
        </div>
        <MainButton loading={loading} disabled={loading} onClick={run}>
          Обновить отчёт
        </MainButton>
        <div aria-live="polite">
          {response?.error && <p role="alert">{response.error}</p>}
          {r && (
            <section
              style={{
                background: theme.background.secondary,
                padding: theme.spacing[4],
                borderRadius: theme.border.radius.md,
              }}
            >
              <strong>
                {r.visitorFiltered ? "Посетитель · " : ""}
                {r.campaign || "Все кампании"} · {r.days} дн.
              </strong>
              <div style={line}>
                Посетители <strong>{r.visitors}</strong>
              </div>
              <div style={line}>
                Визиты <strong>{r.visits}</strong>
              </div>
              <div style={line}>
                Просмотры <strong>{r.pageviews}</strong>
              </div>
              <div style={line}>
                Выручка Umami{" "}
                <strong>
                  {r.revenue === null ? "Нет доступа или данных" : money(r.revenue, r.currency)}
                </strong>
              </div>
              <p>{r.campaigns.length ? "Кампании · посетители" : "Нет кампаний за период"}</p>
              {r.campaigns.map((row, i) => (
                <div style={line} key={i}>
                  <span>{row.name}</span>
                  <strong>{row.value}</strong>
                </div>
              ))}
              <small>
                Только данные выбранного сайта Umami. Суммы сделок Twenty не учитываются.
              </small>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
