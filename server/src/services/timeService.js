import dayjs from 'dayjs';

const START_EVENT_BY_SESSION = {
  day: 'DAY_IN',
  lunch: 'LUNCH_OUT',
  break: 'BREAK_OUT'
};

const END_EVENT_BY_SESSION = {
  day: 'DAY_OUT',
  lunch: 'LUNCH_IN',
  break: 'BREAK_IN'
};

export function getSessionFromAction(action) {
  if (action.includes('DAY')) return 'day';
  if (action.includes('LUNCH')) return 'lunch';
  if (action.includes('BREAK')) return 'break';
  return null;
}

export function isStartAction(action) {
  return action.endsWith('_IN') || action.endsWith('_OUT')
    ? action === 'DAY_IN' || action === 'LUNCH_OUT' || action === 'BREAK_OUT'
    : false;
}

export function summarizeDay(events) {
  const map = Object.fromEntries(events.map((e) => [e.event_type, e.timestamp]));

  const parse = (key) => (map[key] ? dayjs(map[key]) : null);
  const dayIn = parse('DAY_IN');
  const dayOut = parse('DAY_OUT');
  const lunchOut = parse('LUNCH_OUT');
  const lunchIn = parse('LUNCH_IN');
  const breakOut = parse('BREAK_OUT');
  const breakIn = parse('BREAK_IN');

  const baseMinutes = dayIn && dayOut ? dayOut.diff(dayIn, 'minute') : 0;
  const lunchMinutes = lunchOut && lunchIn ? lunchIn.diff(lunchOut, 'minute') : 0;
  const breakMinutes = breakOut && breakIn ? breakIn.diff(breakOut, 'minute') : 0;
  const workedMinutes = Math.max(baseMinutes - lunchMinutes - breakMinutes, 0);

  const activeSession = detectActiveSession(map);

  return {
    dayIn: map.DAY_IN || null,
    lunchOut: map.LUNCH_OUT || null,
    lunchIn: map.LUNCH_IN || null,
    breakOut: map.BREAK_OUT || null,
    breakIn: map.BREAK_IN || null,
    dayOut: map.DAY_OUT || null,
    totalHours: Number((workedMinutes / 60).toFixed(2)),
    activeSession,
    activeSince: activeSession ? map[START_EVENT_BY_SESSION[activeSession]] : null
  };
}

export function detectActiveSession(map) {
  if (map.DAY_IN && !map.DAY_OUT) {
    if (map.LUNCH_OUT && !map.LUNCH_IN) return 'lunch';
    if (map.BREAK_OUT && !map.BREAK_IN) return 'break';
    return 'day';
  }
  return null;
}

export function validateAction(map, action) {
  const session = getSessionFromAction(action);
  if (!session) return 'Unknown action';

  const startEvent = START_EVENT_BY_SESSION[session];
  const endEvent = END_EVENT_BY_SESSION[session];

  const hasOpenOther = detectActiveSession(map);

  if (action === startEvent) {
    if (map[startEvent]) return `${session} already started`;
    if (session !== 'day' && !map.DAY_IN) return 'Start day first';
    if (session !== 'day' && map.DAY_OUT) return 'Day already ended';
    if (session === 'lunch' && hasOpenOther === 'break') return 'End break first';
    if (session === 'break' && hasOpenOther === 'lunch') return 'End lunch first';
    if (hasOpenOther && hasOpenOther !== 'day') return 'Only one active session at a time';
    return null;
  }

  if (action === endEvent) {
    if (!map[startEvent]) return `Cannot end ${session} before start`;
    if (map[endEvent]) return `${session} already ended`;
    if (detectActiveSession(map) !== session) return `${session} is not active`;
    return null;
  }

  return 'Unsupported action';
}
