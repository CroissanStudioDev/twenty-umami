import { defineApplication } from "twenty-sdk/define";

import {
  APP_DESCRIPTION,
  APP_DISPLAY_NAME,
  APPLICATION_UNIVERSAL_IDENTIFIER,
} from "src/constants/universal-identifiers";

export default defineApplication({
  universalIdentifier: APPLICATION_UNIVERSAL_IDENTIFIER,
  author: "Croissan Studio",
  logo: "public/logo.svg",
  galleryImages: ["public/report.png"],
  websiteUrl: "https://github.com/CroissanStudioDev/twenty-umami",
  displayName: APP_DISPLAY_NAME,
  description: APP_DESCRIPTION,
  applicationVariables: {
    UMAMI_ORIGIN: {
      label: "HTTPS origin of self-hosted Umami",
      universalIdentifier: "7088c7f6-235f-413e-8ca7-1a1bf738e1c6",
      isSecret: false,
      isRequired: true,
      scope: "WORKSPACE",
    },
    UMAMI_WEBSITE: {
      label: "Website UUID",
      universalIdentifier: "895275ac-7234-41f9-b78e-45f404eb6439",
      isSecret: false,
      isRequired: true,
      scope: "WORKSPACE",
    },
    UMAMI_TOKEN: {
      label: "Personal read-only Bearer token",
      universalIdentifier: "f435eae1-84f0-4171-828c-7732b8061342",
      isSecret: true,
      isRequired: true,
      scope: "USER",
    },
  },
});
