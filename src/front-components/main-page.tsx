import { defineFrontComponent, PageLayoutType } from "twenty-sdk/define";
import { RestApiClient } from "twenty-client-sdk/rest";
import { useState, useRef } from "react";
import { MainButton, TextInput, LightButton } from "twenty-ui/components/input";
import { useTheme } from "twenty-ui/theme";
import {
  MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  APP_DISPLAY_NAME,
  APP_DESCRIPTION,
} from "../constants/universal-identifiers";
import type { report } from "../report";
type Reply = Awaited<ReturnType<typeof report>>;
const money = (n: number, currency: string) =>
  new Intl.NumberFormat("ru-RU", { style: "currency", currency }).format(n);
const MainPage = () => {
  const theme = useTheme();
  const [form, setForm] = useState({ campaign: "", currency: "RUB", days: 30 });
  const [response, setResponse] = useState<Reply>();
  const [loading, setLoading] = useState(false);
  const busy = useRef(false);
  const change = (patch: Partial<typeof form>) => {
    setResponse(undefined);
    setForm((prev) => ({ ...prev, ...patch }));
  };
  const run = async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setResponse(undefined);
    try {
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
          Сводка по сайту за скользящий период. Для фильтра укажите точное значение utm_campaign.
        </div>
        <TextInput
          label="Кампания · необязательно"
          value={form.campaign}
          disabled={loading}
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
export default defineFrontComponent({
  universalIdentifier: MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: APP_DISPLAY_NAME,
  description: APP_DESCRIPTION,
  component: MainPage,
  widgetAvailability: { pageLayoutType: PageLayoutType.DASHBOARD },
});
