/** Checks the change-password form. Returns an error message, or '' when it can be sent. */
export function checkNewPassword(current: string, next: string, again: string): string {
  if (!current) return 'Enter your current password.';
  if (next.length < 6) return 'New password needs at least 6 characters.';
  if (next.length > 200) return 'New password is too long.';
  if (next !== again) return 'The two new passwords do not match.';
  if (next === current) return 'New password must be different from the current one.';
  return '';
}
