# Preview 0.2.0 verification

Test environment was an isolated Twenty 2.75.0 app development container. No production workspace or live provider credentials were used for this application.

| Check | Result | Evidence or limitation |
| --- | --- | --- |
| Dependencies | Pass | Immutable install with Yarn 4.18.1. Transitive peer warnings remain. |
| Static checks and build | Pass | yarn check ran lint, TypeScript, unit tests and the Twenty app build. |
| Application tests | Pass | 16 tests passed using synthetic data. |
| Clean installation | Pass | Twenty CLI applied the app to a local workspace. |
| Route authentication | Pass | An anonymous POST returned 403. An authenticated POST without provider settings returned 200 with a configuration prompt. |
| Permissions | Reviewed | Read access to Opportunities only. Verified a projected response in the local record widget. Personal credentials are user-scoped secrets. Check your server and network access before installation. |
| Recovery and throttling | Partial | Reports run on demand. Live rate limits and provider outage recovery remain unverified. |
| Interface | Partial | Chromium displayed the standalone report and Opportunity widget. Verified the missing-key prompt and synthetic report at desktop and 560px window widths. Full keyboard and assistive technology coverage remains unverified. |
| Jobs, bulk selection and CRM writes | N/A | No scheduled tasks, batch record operations or automated CRM changes. |
| Upgrades and live data | Partial | Applied over 0.1.0 on a disposable instance. Live provider workflow remains unverified. Test with a separate workspace and limited credentials before relying on results. |

To reproduce, follow README.md in a disposable workspace. Run yarn check before installation. Open the report before entering credentials and verify the configuration prompt. Then compare a known result with the provider's original report. Never include private data in issues.

## Marketplace readiness

The project includes original artwork, a real UI capture with simulated values, pricing, support and privacy details. Before submission confirm package ownership, publish with provenance, test with a limited account and a real provider, and complete [Twenty security review](https://docs.twenty.com/developers/extend/apps/operations/marketplace-review). This preview is distributed on GitHub only.

In a Chromium session with both widgets on one test Opportunity, a simulated field change on the second CRM read produced a warning and zero report requests. Reloading the record cleared the warnings.
