# Preview 0.1.0 verification

Test environment was an isolated Twenty 2.75.0 app development container. No production workspace or live provider credentials were used for this application.

| Check | Result | Evidence or limitation |
| --- | --- | --- |
| Dependencies | Pass | Immutable install with Yarn 4.18.1. Transitive peer warnings remain. |
| Static checks and build | Pass | yarn check ran lint, TypeScript, unit tests and the Twenty app build. |
| Application tests | Pass | 9 tests passed using synthetic data. |
| Clean installation | Pass | Twenty CLI applied the app to a local workspace. |
| Route authentication | Pass | An anonymous POST returned 403. An authenticated POST without provider settings returned 200 with a configuration prompt. |
| Permissions | Reviewed | No broad CRM record permissions. Personal credentials are user-scoped secrets. Check your server and network access before installation. |
| Recovery and throttling | Partial | Reports run on demand. Live rate limits and provider outage recovery remain unverified. |
| Interface | Unverified | Check sidebar and widget rendering, keyboard navigation, small screens, loading, empty and error states locally. |
| Jobs, bulk selection and CRM writes | N/A | No scheduled tasks, batch record operations or automated CRM changes. |
| Upgrades and live data | Unverified | First preview. Test with a separate workspace and limited credentials before relying on results. |

To reproduce, follow README.md in a disposable workspace. Run yarn check before installation. Open the report before entering credentials and verify the configuration prompt. Then compare a known result with the provider's original report. Never include private data in issues.
