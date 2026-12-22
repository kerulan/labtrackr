import type { Listing } from "@/lib/data";

export type CalendarListing = Pick<Listing, "id" | "title" | "opens" | "closes" | "link">;

export type DateKind = "opens" | "closes";
export type CurrentDate = { readonly kind: DateKind; readonly date: string };

const LINE_LIMIT = 75;
const CRLF = "\r\n";
const MS_PER_DAY = 86_400_000;
const encoder = new TextEncoder();

export const currentDates = (
  listing: Pick<Listing, "opens" | "closes">,
  today: string,
): ReadonlyArray<CurrentDate> => {
  const candidates: ReadonlyArray<CurrentDate> = [
    { kind: "opens", date: listing.opens },
    { kind: "closes", date: listing.closes },
  ];
  return candidates.filter(({ date }) => date !== "" && date >= today);
};

const octetsIn = (text: string): number => encoder.encode(text).length;

export const foldLine = (line: string): string => {
  const pieces = Array.from(line).reduce<ReadonlyArray<{ readonly text: string; readonly size: number }>>(
    (lines, character) => {
      const last = lines.at(-1);
      const size = octetsIn(character);
      const limit = lines.length === 1 ? LINE_LIMIT : LINE_LIMIT - 1;
      if (last && last.size + size <= limit) {
        return [...lines.slice(0, -1), { text: last.text + character, size: last.size + size }];
      }
      return [...lines, { text: character, size }];
    },
    [{ text: "", size: 0 }],
  );
  return pieces.map((piece) => piece.text).join(`${CRLF} `);
};

export const escapeText = (text: string): string =>
  text
    .replaceAll("\\", "\\\\")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");

const compactDate = (isoDate: string): string => isoDate.replaceAll("-", "");

const nextDay = (isoDate: string): string => {
  const [year, month, day] = isoDate.split("-").map(Number);
  const following = new Date(Date.UTC(year, month - 1, day) + MS_PER_DAY);
  return following.toISOString().slice(0, 10);
};

const utcStamp = (moment: Date): string => moment.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

const SUMMARY_PREFIX: Readonly<Record<DateKind, string>> = { opens: "Opens", closes: "Deadline" };

type Alarm = { readonly trigger: string; readonly message: string };

const alarmsFor = (kind: DateKind, title: string): ReadonlyArray<Alarm> =>
  kind === "closes"
    ? [
        { trigger: "-P6DT15H", message: `Deadline in 7 days: ${title}` },
        { trigger: "-PT15H", message: `Deadline tomorrow: ${title}` },
      ]
    : [{ trigger: "PT9H", message: `Applications open today: ${title}` }];

const alarmLines = ({ trigger, message }: Alarm): ReadonlyArray<string> => [
  "BEGIN:VALARM",
  "ACTION:DISPLAY",
  `TRIGGER:${trigger}`,
  `DESCRIPTION:${escapeText(message)}`,
  "END:VALARM",
];

const eventLines = (listing: CalendarListing, { kind, date }: CurrentDate, stamp: Date): ReadonlyArray<string> => [
  "BEGIN:VEVENT",
  `UID:${listing.id}-${kind}@labtrackr`,
  `DTSTAMP:${utcStamp(stamp)}`,
  `DTSTART;VALUE=DATE:${compactDate(date)}`,
  `DTEND;VALUE=DATE:${compactDate(nextDay(date))}`,
  `SUMMARY:${escapeText(`${SUMMARY_PREFIX[kind]}: ${listing.title}`)}`,
  `DESCRIPTION:${escapeText(`Official page: ${listing.link}\nCheck the official page before relying on this date.`)}`,
  `URL:${listing.link}`,
  "TRANSP:TRANSPARENT",
  ...alarmsFor(kind, listing.title).flatMap(alarmLines),
  "END:VEVENT",
];

type EventsInput = {
  readonly listings: ReadonlyArray<CalendarListing>;
  readonly today: string;
  readonly stamp: Date;
};

export const eventsFor = ({ listings, today, stamp }: EventsInput): ReadonlyArray<string> =>
  listings.flatMap((listing) => currentDates(listing, today).flatMap((date) => eventLines(listing, date, stamp)));

export const calendarText = (events: ReadonlyArray<string>, extraHeaders: ReadonlyArray<string> = []): string => {
  const headers = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//labtrackr//EN", "CALSCALE:GREGORIAN", ...extraHeaders];
  return [...headers, ...events, "END:VCALENDAR"].map(foldLine).join(CRLF) + CRLF;
};

export const buildCalendarFor = (input: EventsInput): string | null => {
  const events = eventsFor(input);
  return events.length === 0 ? null : calendarText(events);
};

export const buildCalendar = (input: {
  readonly listing: CalendarListing;
  readonly today: string;
  readonly stamp: Date;
}): string | null => buildCalendarFor({ listings: [input.listing], today: input.today, stamp: input.stamp });
