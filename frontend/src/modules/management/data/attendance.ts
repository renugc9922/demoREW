import type { AttendanceRecord } from "../types/attendance";

export const initialAttendanceRecords: AttendanceRecord[] = [
  { id: "ATT-001", employeeId: "EMP-001", date: "2026-11-06", status: "Present", checkIn: "08:05", checkOut: "17:10" },
  { id: "ATT-002", employeeId: "EMP-002", date: "2026-11-06", status: "Late", checkIn: "09:20", remarks: "Traffic delay" },
  { id: "ATT-003", employeeId: "EMP-003", date: "2026-11-06", status: "Absent", remarks: "Reported sick" },
  { id: "ATT-004", employeeId: "EMP-004", date: "2026-11-06", status: "Half Day", checkIn: "08:10", checkOut: "12:30" },
  { id: "ATT-005", employeeId: "EMP-005", date: "2026-11-06", status: "Present", checkIn: "07:55", checkOut: "17:00" },
  { id: "ATT-006", employeeId: "EMP-006", date: "2026-11-06", status: "Present", checkIn: "08:00", checkOut: "16:55" },
  { id: "ATT-007", employeeId: "EMP-007", date: "2026-11-06", status: "Late", checkIn: "09:05" },
  { id: "ATT-008", employeeId: "EMP-008", date: "2026-11-06", status: "Present", checkIn: "08:02", checkOut: "17:05" },
];
