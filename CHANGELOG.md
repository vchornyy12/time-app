# Changelog

Android app releases. The web app at [time24.pro](https://time24.pro) deploys continuously from `main`.

## [1.0.8] - 2026-12-03

### Added
- **Weekly Review**: a new tab with the web's seven steps (Mind Sweep, Inbox, Waiting For, Projects, Next Actions, Someday, Summary). If you leave partway, it resumes at the same step.
- **Attachments**: view, add and delete a task's files. Files are added through the system picker, so the app needs no storage or camera permission. Up to 10 MB per file and 20 files per task, as on the web.
- **Share to time24**: share text or a link from any app and it opens Capture, ready to save to the Inbox.
- **Reminders on this phone** (off by default, turned on in Settings):
  - Calendar items: 10 minutes before they start.
  - Waiting For items: at 09:00 on the day they are expected.
  - Covers the next two weeks. Turning reminders on asks for permission to show notifications.
- **Settings**: shows whether Google Calendar is connected and lets you manage your own contexts. It replaces the Account screen; signing out and deleting the account are still there.
- Links in task text open when tapped.
- A date and time picker for iOS builds.

### Permissions
- New: `POST_NOTIFICATIONS` (only asked for when you turn reminders on) and `RECEIVE_BOOT_COMPLETED` (keeps reminders after a restart).

## [1.0.7] - 2026-12-02

### Added
- Task actions after processing: delegate, reschedule, set Waiting For and Someday dates, move between lists, Trash.
- Choose a project's next step and complete the project.
- Account screen with account deletion.

## [1.0.6] - 2026-11-26

### Added
- Sign in with Google.
- Mark Waiting For items done.
- Assistant suggestions in the app.
- The full time24 logo as the app icon.

## [1.0.5] - 2026-11-24

### Changed
- Release builds are signed with a dedicated release key, and the APK check verifies that key. Later versions install over this one.

[1.0.8]: https://github.com/vchornyy12/time-app/compare/android-v1.0.7...android-v1.0.8
[1.0.7]: https://github.com/vchornyy12/time-app/compare/android-v1.0.6...android-v1.0.7
[1.0.6]: https://github.com/vchornyy12/time-app/compare/android-v1.0.5...android-v1.0.6
[1.0.5]: https://github.com/vchornyy12/time-app/releases/tag/android-v1.0.5
