import { defineFrontComponent, PageLayoutType } from "twenty-sdk/define";
import {
  MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  APP_DISPLAY_NAME,
  APP_DESCRIPTION,
} from "../constants/universal-identifiers";
import { ReportView } from "../report-view";
const MainPage = () => <ReportView />;
export default defineFrontComponent({
  universalIdentifier: MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: APP_DISPLAY_NAME,
  description: APP_DESCRIPTION,
  component: MainPage,
  widgetAvailability: { pageLayoutType: PageLayoutType.DASHBOARD },
});
