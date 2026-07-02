/**
 * Notification strategy for daily guidance:
 *
 * 1. Morning digest (primary) — 8:00 AM in user's profile timezone
 *    - channel: in_app + push (push when tokens exist)
 *    - type: daily_guidance
 *    - body: highlights mother health tip + child bonding activity
 *
 * 2. Lazy generation on app open — if no plan for today, generate immediately
 *    and show in-app card without waiting for push.
 *
 * 3. Idempotency — skip scheduling if notification_scheduled_at already set on plan.
 *
 * 4. Quiet hours — respect notification prefs (client-side); server schedules at 8am only.
 *
 * 5. Re-engagement — if plan exists but 0 items completed by 6pm, optional reminder
 *    (not scheduled in v1; reserved in payload).
 */

export function nextMorningInTimezone(timezone: string, hour = 8): Date {
  try {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const parts = formatter.formatToParts(now);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '0';
    const y = Number(get('year'));
    const m = Number(get('month'));
    const d = Number(get('day'));
    const h = Number(get('hour'));

    const target = new Date(Date.UTC(y, m - 1, d, hour, 0, 0));
    const offsetMs = now.getTime() - new Date(formatter.format(now)).getTime();

    if (h >= hour) {
      target.setUTCDate(target.getUTCDate() + 1);
    }

    return new Date(target.getTime() - offsetMs);
  } catch {
    const fallback = new Date();
    fallback.setHours(hour, 0, 0, 0);
    if (fallback.getTime() <= Date.now()) {
      fallback.setDate(fallback.getDate() + 1);
    }
    return fallback;
  }
}

export function buildDigestCopy(childName: string | null, motherTitle: string, childTitle: string) {
  const who = childName ? `for ${childName}` : 'for today';
  return {
    title: `Your daily guidance ${who}`,
    body: `Mom: ${motherTitle} · Baby: ${childTitle}`,
    actionUrl: '/(app)/daily-guidance',
  };
}
