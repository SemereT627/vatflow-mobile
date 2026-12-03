/** Today's date in Addis Ababa (UTC+3, no DST) as YYYY-MM-DD — same as
 * vatflow-web's addisTodayIso. Plain toISOString() gives the UTC day, which is
 * still yesterday until 03:00 in Addis; this doesn't depend on the phone's
 * time zone setting either. */
export function addisTodayIso(): string {
  return new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
