import { $, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';
import { downloadBrowserFile } from '../app/browser-output.mjs';
import { zoneCities, zoneCandidates } from '../lib/time-zone.mjs';

let calendarEvent;
const calendarDateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'UTC' });
const calendarToday = new Date();
const localCalendarDay = new Date(Date.UTC(calendarToday.getFullYear(), calendarToday.getMonth(), calendarToday.getDate())).toISOString().slice(0, 10);
$('#calendar-start-date').value = localCalendarDay;
$('#calendar-end-date').value = localCalendarDay;
$('#calendar-zone').innerHTML = Object.entries(zoneCities).map(([zone, city]) => `<option value="${zone}">${city}</option>`).join('');
const icsTime = epoch => new Date(epoch).toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
const icsDay = day => day.replaceAll('-', '');
function escapeCalendar(text) {
  return text.replaceAll('\\', '\\\\').replace(/\r\n|[\n\r]/g, '\\n').replaceAll(',', '\\,').replaceAll(';', '\\;');
}
function foldCalendar(line) {
  const encoder = new TextEncoder();
  const lines = [];
  let current = '';
  let size = 0;
  for (const character of line) {
    const length = encoder.encode(character).length;
    if (size + length > 75) {
      lines.push(current);
      current = ' ';
      size = 1;
    }
    current += character;
    size += length;
  }
  return [...lines, current].join('\r\n');
}
function eventFile(event, uid, now) {
  const start = event.allDay ? 'DTSTART;VALUE=DATE:' + event.start : 'DTSTART:' + icsTime(event.start);
  const end = event.allDay ? 'DTEND;VALUE=DATE:' + event.end : 'DTEND:' + icsTime(event.end);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Many Doors//Calendar Event//EN',
    'BEGIN:VEVENT', 'UID:' + uid, 'DTSTAMP:' + icsTime(now), start, end,
    'SUMMARY:' + escapeCalendar(event.title),
    ...(event.location ? ['LOCATION:' + escapeCalendar(event.location)] : []),
    ...(event.notes ? ['DESCRIPTION:' + escapeCalendar(event.notes)] : []),
    'END:VEVENT', 'END:VCALENDAR'].map(foldCalendar).join('\r\n') + '\r\n';
}
function calendarPreview() {
  const allDay = $('#calendar-all-day').checked;
  const fields = ['start', 'end'].map(mark => $('#calendar-' + mark + '-date'));
  const [startDate, endDate] = fields.map(field => field.value);
  const title = $('#calendar-title').value.trim();
  const city = $('#calendar-zone').value;
  for (const id of ['calendar-start-time-row','calendar-end-time-row','calendar-zones']) $('#' + id).hidden = allDay;
  $('#calendar-repeat-row').hidden = true;
  calendarEvent = undefined;
  const details = $('#calendar-results');
  const status = $('#calendar-status');
  const button = $('#calendar-download');
  status.textContent = '';
  const validDates = fields.every(field => field.validity.valid && field.value);
  let start, end, label, days, minutes;
  if (!title || !validDates) {
    status.textContent = 'Enter a title and both dates.';
  } else if (allDay) {
    const first = Date.parse(startDate + 'T00:00Z');
    const last = Date.parse(endDate + 'T00:00Z');
    if (last < first) status.textContent = 'The last day must be on or after the start date.';
    else {
      start = icsDay(startDate);
      end = icsDay(new Date(last + 86_400_000).toISOString().slice(0, 10));
      days = (last - first) / 86_400_000 + 1;
      label = calendarDateLabel.format(first) + (days > 1 ? '–' + calendarDateLabel.format(last) : '');
    }
  } else {
    const starts = zoneCandidates(startDate + 'T' + $('#calendar-start-time').value, city);
    const ends = zoneCandidates(endDate + 'T' + $('#calendar-end-time').value, city);
    $('#calendar-repeat-row').hidden = starts.length < 2 && ends.length < 2;
    const repeat = Number($('#calendar-repeat').value);
    start = starts[Math.min(repeat, starts.length - 1)];
    end = ends[Math.min(repeat, ends.length - 1)];
    if (start === undefined || end === undefined) status.textContent = 'Enter a valid local time. A clock change may skip that time.';
    else if (end <= start) status.textContent = 'The end must follow the start.';
    else {
      minutes = (end - start) / 60_000;
      const localDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short', timeZone: city });
      label = localDate.format(start) + ' · ' + zoneCities[city];
    }
  }
  button.disabled = Boolean(status.textContent);
  if (button.disabled) {
    details.replaceChildren();
    reportChallenge(null);
    return;
  }
  calendarEvent = { title, allDay, start, end, notes: $('#calendar-note').value, location: $('#calendar-location').value.trim() };
  putRows(details, [['Event', title], ['Starts', label], ['Duration', allDay ? days + (days === 1 ? ' day' : ' days') : minutes + ' minutes']]);
  reportChallenge({ allDay, days, minutes, city });
}
$('#calendar-form').addEventListener('input', calendarPreview);
$('#calendar-form').addEventListener('submit', event => event.preventDefault());
$('#calendar-download').addEventListener('click', () => {
  if (!calendarEvent) return;
  const random = globalThis.crypto?.randomUUID?.() ?? Date.now() + '-' + Math.random().toString(36).slice(2);
  downloadBrowserFile('many-doors-event.ics', eventFile(calendarEvent, random + '@manydoors.local', Date.now()), 'text/calendar;charset=utf-8');
  $('#calendar-status').textContent = 'Calendar file ready.';
});
calendarPreview();
