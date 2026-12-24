// Account deletion form rules (Play policy: users must be able to delete their account in the app).
export const DELETE_WORD = 'DELETE';
/** Returns an error message, or '' when the request can be sent. */
export function checkDeletion(password: string, confirmText: string, needsPassword = true): string {
  if (needsPassword && !password) return 'Enter your password to confirm it is you.';
  if (confirmText.trim().toUpperCase() !== DELETE_WORD) return `Type ${DELETE_WORD} to confirm.`;
  return '';
}
/** What is removed, shown before the user confirms (same list as the website page). */
export const DELETED_ITEMS = [
  'Your account (name, email, date of birth, password)',
  'Your synced progress: streak, XP, quiz scores, flashcards, saved answers, question history and settings',
  'Your study group memberships (groups with no members left are deleted)',
  'Your daily question counter',
];
export const KEPT_NOTE = 'Answer feedback and reports are kept without any name, email or account link. Our database keeps an automatic recovery copy for up to 30 days, then it is gone for good.';
