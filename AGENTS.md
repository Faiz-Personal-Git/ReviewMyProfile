# Form feedback convention

- For form validation, submission success, and submission failure messages, use the shared notification helpers from `src/common/notifications.js` (`notifySuccess`, `notifyError`, `notifyInfo`, or `notifyWarning`).
- Do not add per-form inline success or error message state/banners for submission feedback. Keep field-level validation and accessibility hints beside their fields when needed.
- Use `useNotificationMessage` only when a page also needs to retain message state for a non-form purpose; it emits a shared notification as well.
- Use the shared `Loader` from `src/components/common/Loader.jsx` for visible page, section, and panel loading states. Do not add plain loading text or one-off spinner markup for these states.
