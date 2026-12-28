import {
  APP_DESCRIPTION,
  APP_DISPLAY_NAME,
  APPLICATION_UNIVERSAL_IDENTIFIER,
} from "../constants/universal-identifiers";
import { describe, expect, it } from "vitest";

describe("application identifiers", () => {
  it("should expose the application metadata constants", () => {
    expect(APP_DISPLAY_NAME).toBeTruthy();
    expect(typeof APP_DESCRIPTION).toBe("string");
    expect(APPLICATION_UNIVERSAL_IDENTIFIER).toBeTruthy();
  });
});

it("keeps personal credentials out of the client and denies broad data access", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = (file: string) => readFile(new URL("../" + file, import.meta.url), "utf8");
  const config = await source("application-config.ts");
  const client = await source("front-components/main-page.tsx");
  const role = await source("default-role.ts");
  const route = await source("logic-functions/report.ts");
  expect(config).toMatch(/isSecret: true,\s+isRequired: true,\s+scope: "USER"/);
  expect(client).not.toContain("process.env");
  expect(client).not.toContain("_TOKEN");
  expect(role).not.toMatch(/can\w+\s*:\s*true/);
  expect(route).toContain("isAuthRequired: true");
});
