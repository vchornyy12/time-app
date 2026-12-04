# Changelog

Android app releases. The web app at [time24.pro](https://time24.pro) deploys continuously from `main`.

## [1.0.10] - 2026-12-04

### Changed
- **New task reads as a task, not an AI chat.** The field says it is a new task for your Inbox and shows an example ("Call Anna about the invoice"). A line under the title says: "Goes to your Inbox. You decide what to do with it later."
- **"Added to Inbox" after saving.** A short bar confirms where the task went.
- **A hint when the text reads like a request to an assistant** ("Can you plan my week?"): the task is a note in your Inbox and no AI answers it. The task still saves.

### Permissions
- No changes.

## [1.0.9] - 2026-12-03

### Changed
- **Mark done is in one place on every list.** The done circle is always first in the row, on the left, on Today, Next Actions, Calendar, Waiting For, the Weekly Review lists and a project's next step. Same as the web app.
- **Undo after marking done.** The task is saved as done after 5 seconds; tap Undo before then to keep it. Leaving the app saves it at once.
- Waiting For: the "Mark done: they delivered" link is replaced by the done circle.
- Projects: each project card shows its next action with a done circle.
- A larger tap area for the done circle (44 dp), and it stays by the first line when a title wraps.

### Permissions
- No changes.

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

[1.0.10]: https://github.com/vchornyy12/time-app/compare/android-v1.0.9...android-v1.0.10
[1.0.9]: https://github.com/vchornyy12/time-app/compare/android-v1.0.8...android-v1.0.9
[1.0.8]: https://github.com/vchornyy12/time-app/compare/android-v1.0.7...android-v1.0.8
[1.0.7]: https://github.com/vchornyy12/time-app/compare/android-v1.0.6...android-v1.0.7
[1.0.6]: https://github.com/vchornyy12/time-app/compare/android-v1.0.5...android-v1.0.6
[1.0.5]: https://github.com/vchornyy12/time-app/releases/tag/android-v1.0.5
