export type AttendanceStatus = "Present" | "Absent" | "Late" | "Half Day";

export type AttendanceRecord = {
  id: string;
  employeeId: string;
  date: string;
  status: AttendanceStatus;
  checkIn?: string;
  checkOut?: string;
  remarks?: string;
};
