import type { EmployeeTask, LeaveRequest, NotificationItem } from '../types/employee.types'


// Clearly identified demonstration data. Replace this adapter with agreed REST APIs when available.
export const DEMO_MODE = true
export const employee = {
  id: 'WF-EMP-0248', name: 'Nandini Talkokul', role: 'Production Associate', department: 'Assembly',
  email: 'employee@workforge.com', phone: '+91 00000 00000', location: 'Solapur Plant',
  joiningDate: '12 Jun 2025', shift: 'General Shift · 9:00 AM – 5:00 PM', manager: 'Production Manager',
}
export const initialTasks: EmployeeTask[] = [
  { id: 'TSK-1042', employeeId:'WF-EMP-0248',title: 'Assembly line component inspection', workOrder: 'WO-2026-084', department: 'Assembly', dueDate: '2026-10-29', priority: 'High', status: 'In Progress', expectedQty: 120, completedQty: 76, instructions: 'Inspect each component for dimensional accuracy and surface defects. Record rejected units before submitting.' },
  { id: 'TSK-1048', employeeId:'WF-EMP-0248',title: 'Prepare batch production records', workOrder: 'WO-2026-091', department: 'Production', dueDate: '2026-10-30', priority: 'Medium', status: 'Pending', expectedQty: 40, completedQty: 0, instructions: 'Verify batch identifiers and complete the production record checklist.' },
  { id: 'TSK-1036', employeeId:'WF-EMP-0248',title: 'Verify material issue register', workOrder: 'WO-2026-078', department: 'Store', dueDate: '2026-10-28', priority: 'Urgent', status: 'Blocked', expectedQty: 25, completedQty: 12, instructions: 'Match issued material against the work order and report any variance.', feedback: 'Awaiting material reconciliation from the store team.' },
  { id: 'TSK-1029', employeeId:'WF-EMP-0248',title: 'Workstation 4S housekeeping', workOrder: 'WO-2026-070', department: 'Assembly', dueDate: '2026-10-27', priority: 'Low', status: 'Completed', expectedQty: 1, completedQty: 1, instructions: 'Complete the workstation cleaning and safety checklist.' },
]
export const initialLeaves: LeaveRequest[] = [
  { id: 'LR-0081', type: 'Casual Leave', from: '2026-10-16', to: '2026-10-16', days: 1, reason: 'Personal work', status: 'Approved' },
  { id: 'LR-0094', type: 'Sick Leave', from: '2026-10-31', to: '2026-10-31', days: 1, reason: 'Medical appointment', status: 'Pending' },
]
export const initialNotifications: NotificationItem[] = [
  { id: 'N-1', title: 'Task deadline approaching', message: 'Assembly line component inspection is due today.', time: '25 min ago', category: 'Task', read: false },
  { id: 'N-2', title: 'Shift announcement', message: 'Please review the updated shift safety instructions.', time: '2 hours ago', category: 'Announcement', read: false },
  { id: 'N-3', title: 'Attendance recorded', message: 'Your check-in was recorded at 9:04 AM.', time: 'Today, 9:04 AM', category: 'Attendance', read: true },
  { id: 'N-4', title: 'Leave request received', message: 'Your request LR-0094 is awaiting manager review.', time: 'Yesterday', category: 'System', read: true },
]
export type AttendanceRecord = {
  id: string;
  date: string;
  checkIn: string | null;
  lunchStart: string | null;
  lunchEnd: string | null;
  checkOut: string | null;
  status: "Present" | "Absent" | "Late" | "Half Day" | "On Leave";
  workingHours: number;
};

export const initialAttendance: AttendanceRecord[] = [
  {
    id: "ATT-001",
    date: "2026-11-02",
    checkIn: "09:00 AM",
    lunchStart: "01:00 PM",
    lunchEnd: "01:30 PM",
    checkOut: "05:00 PM",
    status: "Present",
    workingHours: 7.5,
  },
  {
    id: "ATT-002",
    date: "2026-11-03",
    checkIn: "09:10 AM",
    lunchStart: "01:00 PM",
    lunchEnd: "01:30 PM",
    checkOut: "05:00 PM",
    status: "Late",
    workingHours: 7.3,
  },
  {
    id: "ATT-003",
    date: "2026-11-04",
    checkIn: "09:00 AM",
    lunchStart: "01:00 PM",
    lunchEnd: "01:30 PM",
    checkOut: "05:00 PM",
    status: "Present",
    workingHours: 7.5,
  },
  {
    id: "ATT-004",
    date: "2026-11-05",
    checkIn: null,
    lunchStart: null,
    lunchEnd: null,
    checkOut: null,
    status: "Absent",
    workingHours: 0,
  },
  {
    id: "ATT-005",
    date: "2026-11-06",
    checkIn: "09:00 AM",
    lunchStart: "01:00 PM",
    lunchEnd: "01:30 PM",
    checkOut: "05:00 PM",
    status: "Present",
    workingHours: 7.5,
  },
];
