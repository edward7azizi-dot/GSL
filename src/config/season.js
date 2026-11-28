// Season-wide feature switches.
//
// PLAYOFFS_MODE swaps the regular splash screen for the playoff bracket splash.
// Set it back to false in the off-season — the regular SplashScreen is untouched
// and comes straight back.
export const PLAYOFFS_MODE = true;

// COUNTDOWN_MODE replaces the WHOLE site with the countdown page. Nothing else is
// removed: set it to false and redeploy to bring the full site back.
export const COUNTDOWN_MODE = true;
export const COUNTDOWN_TARGET = '2026-12-20T12:00:00-05:00'; // noon Eastern
// Open the site with ?preview=<this key> to see the real site during the countdown.
export const COUNTDOWN_PREVIEW_KEY = 'gsl-staff-7k4m9q';
