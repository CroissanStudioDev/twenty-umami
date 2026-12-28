import { defineLogicFunction } from "twenty-sdk/define";
import type { RoutePayload } from "twenty-sdk/logic-function";
import { report } from "../report";
export default defineLogicFunction({
  universalIdentifier: "ab39ef37-9f71-4449-8854-c1c99ec72571",
  name: "umami-report",
  timeoutSeconds: 25,
  handler: async (event: RoutePayload) => report(event.body),
  httpRouteTriggerSettings: {
    path: "/croissan/umami/report",
    httpMethod: "POST",
    isAuthRequired: true,
  },
});
