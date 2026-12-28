import {
  defineFrontComponent,
  PageLayoutType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from "twenty-sdk/define";
import { DealWidget } from "../report-view";
export default defineFrontComponent({
  universalIdentifier: "3f3d96e0-d612-42b9-b1f0-f432a3e54987",
  name: "Umami Campaign",
  description: "View the campaign recorded on the current opportunity.",
  component: DealWidget,
  widgetAvailability: {
    pageLayoutType: PageLayoutType.RECORD_PAGE,
    objectUniversalIdentifiers: [
      STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
    ],
  },
});
