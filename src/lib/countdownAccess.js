// Private preview of the real site while the countdown is up.
//   ?preview=<COUNTDOWN_PREVIEW_KEY>  unlocks the full site on this browser
//   ?preview=off                      goes back to the countdown
// This only keeps casual visitors out. It is not security: Admin and TeamChat
// still rely on their own login checks.
import { COUNTDOWN_PREVIEW_KEY } from '@/config/season';

const STORAGE_KEY = 'gsl-countdown-preview';

export function hasPreviewAccess() {
  const param = new URLSearchParams(window.location.search).get('preview');
  try {
    if (param === 'off') localStorage.removeItem(STORAGE_KEY);
    if (param === COUNTDOWN_PREVIEW_KEY) localStorage.setItem(STORAGE_KEY, param);
    return localStorage.getItem(STORAGE_KEY) === COUNTDOWN_PREVIEW_KEY;
  } catch {
    // Storage disabled: access lasts only for this page load.
    return param === COUNTDOWN_PREVIEW_KEY;
  }
}
