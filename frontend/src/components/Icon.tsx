import type { IconName } from "../data/navigation";

const paths: Record<IconName, string> = {
  dashboard: "M3 3h8v8H3z M13 3h8v5h-8z M13 10h8v11h-8z M3 13h8v8H3z",
  users: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  building: "M3 21h18 M5 21V5l7-3 7 3v16 M9 9h1 M14 9h1 M9 13h1 M14 13h1 M10 21v-4h4v4",
  customers: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 8h4 M19 6v4",
  work: "M3 7h18v14H3z M7 7V4h10v3 M3 12h18 M10 12v2h4v-2",
  tasks: "m4 12 4 4L20 4 M4 4h7 M4 20h16",
  attendance: "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z M8 15h3",
  payroll: "M12 2v20 M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
  reports: "M3 3v18h18 M8 16V9 M13 16V5 M18 16v-4",
  settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06-1.7 2.94-.08-.02a1.7 1.7 0 0 0-1.76.36l-.07.05h-3.4l-.05-.07a1.7 1.7 0 0 0-1.77-.35l-.07.03-2.94-1.7.02-.09A1.7 1.7 0 0 0 7.86 16l-.05-.07v-3.4l.07-.05a1.7 1.7 0 0 0 .35-1.77l-.03-.07 1.7-2.94.09.02a1.7 1.7 0 0 0 1.76-.35l.07-.06h3.4l.05.07a1.7 1.7 0 0 0 1.77.35l.07-.03 2.94 1.7-.02.09a1.7 1.7 0 0 0 .35 1.76l.06.07v3.4z",
  search: "m20 20-4.5-4.5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0z",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4",
  chevron: "m7 10 5 5 5-5",
  arrow: "M7 17 17 7 M7 7h10v10",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M12 6v6l4 2",
  check: "m5 12 4 4L19 6",
  menu: "M4 6h16 M4 12h16 M4 18h16",
  plus: "M12 5v14 M5 12h14",
  calendar: "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z",
  more: "M5 12h.01 M12 12h.01 M19 12h.01",
  close: "M18 6 6 18 M6 6l12 12",
};

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
