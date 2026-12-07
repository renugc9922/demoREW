import { useMemo, useState } from "react";
import { departmentEmployees } from "../../data/workTasks";
import { useManagementData } from "../../state/ManagementDataContext";
import type { AttendanceStatus } from "../../types/attendance";
import type { LeaveStatus, LeaveType } from "../../types/leave";

const statuses: AttendanceStatus[] = ["Present", "Absent", "Late", "Half Day"];
const leaveStatuses: LeaveStatus[] = ["Pending", "Approved", "Rejected"];
const leaveTypes: LeaveType[] = ["Annual", "Sick", "Personal", "Emergency"];
const today = "2026-11-06";

export function AttendancePage() {
  const {
    attendanceRecords,
    setAttendanceRecords,
    leaveRequests,
    setLeaveRequests,
  } = useManagementData();
  const [date, setDate] = useState(today);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [attendanceFilter, setAttendanceFilter] = useState("All");
  const [leaveFilter, setLeaveFilter] = useState<LeaveStatus | "All">("All");
  const [leaveDepartment, setLeaveDepartment] = useState("All");
  const [remarks, setRemarks] = useState<Record<string, string>>({});
  const [leaveForm, setLeaveForm] = useState({ employeeId: "", leaveType: "" as LeaveType | "", startDate: "", endDate: "", reason: "" });
  const [leaveError, setLeaveError] = useState("");
  const departments = [...new Set(departmentEmployees.map((employee) => employee.departmentName))];
  const records = useMemo(() => departmentEmployees.map((employee) => ({
    employee,
    record: attendanceRecords.find((item) => item.employeeId === employee.id && item.date === date),
  })).filter(({ employee, record }) =>
    `${employee.id} ${employee.name}`.toLowerCase().includes(search.toLowerCase()) &&
    (department === "All" || employee.departmentName === department) &&
    (attendanceFilter === "All" || record?.status === attendanceFilter),
  ), [attendanceRecords, attendanceFilter, date, department, search]);
  const leaveRows = leaveRequests.filter((request) => {
    const employee = departmentEmployees.find((item) => item.id === request.employeeId);
    return (leaveFilter === "All" || request.status === leaveFilter) &&
      (leaveDepartment === "All" || employee?.departmentName === leaveDepartment);
  });
  const updateAttendance = (employeeId: string, status: AttendanceStatus) => {
    setAttendanceRecords((current) => {
      const existing = current.find((item) => item.employeeId === employeeId && item.date === date);
      if (existing) return current.map((item) => item.id === existing.id ? { ...item, status, remarks: remarks[employeeId] ?? item.remarks } : item);
      return [...current, { id: `ATT-${Date.now()}`, employeeId, date, status, remarks: remarks[employeeId] }];
    });
  };
  const handleLeaveDecision = (id: string, status: "Approved" | "Rejected") => {
    if (!window.confirm(`${status} this leave request?`)) return;
    const target = leaveRequests.find((request) => request.id === id);
    if (status === "Approved" && target && leaveRequests.some((request) =>
      request.id !== id &&
      request.employeeId === target.employeeId &&
      (request.status === "Pending" || request.status === "Approved") &&
      target.startDate <= request.endDate &&
      target.endDate >= request.startDate,
    )) {
      setLeaveError("This request overlaps another pending or approved leave request.");
      return;
    }
    setLeaveRequests((current) => current.map((request) => request.id === id ? { ...request, status, managementRemarks: remarks[id] ?? request.managementRemarks } : request));
    setLeaveError("");
  };
  const createLeaveRequest = () => {
    const { employeeId, leaveType, startDate, endDate, reason } = leaveForm;
    if (!employeeId || !leaveType || !startDate || !endDate || !reason.trim()) {
      setLeaveError("Employee, leave type, dates, and reason are required.");
      return;
    }
    if (endDate < startDate) {
      setLeaveError("End date cannot be earlier than the start date.");
      return;
    }
    const overlaps = leaveRequests.some((request) =>
      request.employeeId === employeeId &&
      (request.status === "Pending" || request.status === "Approved") &&
      startDate <= request.endDate &&
      endDate >= request.startDate,
    );
    if (overlaps) {
      setLeaveError("This employee already has a pending or approved leave request for an overlapping date.");
      return;
    }
    setLeaveRequests((current) => [...current, {
      id: `LV-${Date.now()}`,
      employeeId,
      leaveType,
      startDate,
      endDate,
      numberOfDays: Math.floor((new Date(`${endDate}T00:00:00`).getTime() - new Date(`${startDate}T00:00:00`).getTime()) / 86400000) + 1,
      reason: reason.trim(),
      status: "Pending",
      managementRemarks: "",
      requestDate: today,
    }]);
    setLeaveForm({ employeeId: "", leaveType: "", startDate: "", endDate: "", reason: "" });
    setLeaveError("");
  };
  const summaries = statuses.map((status) => [status, records.filter(({ record }) => record?.status === status).length]);

  return <div>
    <header className="mb-8"><p className="mb-2 text-sm font-semibold text-blue-700">Operations</p><h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Attendance & leave management</h2><p className="mt-2 text-sm text-slate-500">Manage daily attendance and review employee leave requests.</p></header>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{summaries.map(([label, value]) => <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" key={String(label)}><p className="text-xs text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value}</p></div>)}</div>
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end"><label className="text-xs font-semibold text-slate-600">Date<input className="mt-1 block rounded-xl border border-slate-200 px-3 py-2 text-sm" onChange={(event) => setDate(event.target.value)} type="date" value={date} /></label><input className="rounded-xl border border-slate-200 px-3 py-2 text-sm" onChange={(event) => setSearch(event.target.value)} placeholder="Search employee name or ID" value={search} /><select className="rounded-xl border border-slate-200 px-3 py-2 text-sm" onChange={(event) => setDepartment(event.target.value)} value={department}><option value="All">All departments</option>{departments.map((item) => <option key={item}>{item}</option>)}</select><select className="rounded-xl border border-slate-200 px-3 py-2 text-sm" onChange={(event) => setAttendanceFilter(event.target.value)} value={attendanceFilter}><option value="All">All attendance statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select><button className="text-sm font-semibold text-slate-500" onClick={() => { setDate(today); setSearch(""); setDepartment("All"); setAttendanceFilter("All"); }} type="button">Clear filters</button></div>
      {records.length === 0 ? <p className="py-12 text-center text-sm text-slate-500">No employees match the current filters.</p> : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[800px] text-left text-sm"><thead className="text-[10px] font-bold uppercase tracking-wider text-slate-400"><tr><th className="px-3 py-3">Employee</th><th className="px-3 py-3">Department</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Check in/out</th><th className="px-3 py-3">Remarks</th><th className="px-3 py-3">Update</th></tr></thead><tbody className="divide-y divide-slate-100">{records.map(({ employee, record }) => <tr key={employee.id}><td className="px-3 py-3"><b>{employee.name}</b><small className="ml-2 text-slate-400">{employee.id}</small></td><td className="px-3 py-3">{employee.departmentName}</td><td className="px-3 py-3">{record?.status ?? "Not recorded"}</td><td className="px-3 py-3">{record?.checkIn ?? "—"} / {record?.checkOut ?? "—"}</td><td className="px-3 py-3"><input className="w-40 rounded-lg border border-slate-200 px-2 py-1 text-xs" onChange={(event) => setRemarks((current) => ({ ...current, [employee.id]: event.target.value }))} placeholder={record?.remarks ?? "Optional"} value={remarks[employee.id] ?? record?.remarks ?? ""} /></td><td className="px-3 py-3"><select className="rounded-lg border border-slate-200 px-2 py-1 text-xs" onChange={(event) => updateAttendance(employee.id, event.target.value as AttendanceStatus)} value={record?.status ?? ""}><option value="">Select status</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></td></tr>)}</tbody></table></div>}
    </section>
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-col gap-3 lg:flex-row"><div><h3 className="font-bold text-slate-900">Leave requests</h3><p className="mt-1 text-xs text-slate-500">Approved leave is tracked separately from attendance and availability.</p></div><select className="rounded-xl border border-slate-200 px-3 py-2 text-sm lg:ml-auto" onChange={(event) => setLeaveDepartment(event.target.value)} value={leaveDepartment}><option value="All">All departments</option>{departments.map((item) => <option key={item}>{item}</option>)}</select><select className="rounded-xl border border-slate-200 px-3 py-2 text-sm" onChange={(event) => setLeaveFilter(event.target.value as LeaveStatus | "All")} value={leaveFilter}><option value="All">All leave statuses</option>{leaveStatuses.map((status) => <option key={status}>{status}</option>)}</select></div>
      <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4"><h4 className="text-sm font-bold text-slate-800">Create leave request</h4><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" onChange={(event) => setLeaveForm((current) => ({ ...current, employeeId: event.target.value }))} value={leaveForm.employeeId}><option value="">Select employee</option>{departmentEmployees.map((employee) => <option key={employee.id} value={employee.id}>{employee.name} ({employee.id})</option>)}</select><select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" onChange={(event) => setLeaveForm((current) => ({ ...current, leaveType: event.target.value as LeaveType }))} value={leaveForm.leaveType}><option value="">Leave type</option>{leaveTypes.map((type) => <option key={type}>{type}</option>)}</select><input className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" onChange={(event) => setLeaveForm((current) => ({ ...current, startDate: event.target.value }))} type="date" value={leaveForm.startDate} /><input className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" onChange={(event) => setLeaveForm((current) => ({ ...current, endDate: event.target.value }))} type="date" value={leaveForm.endDate} /><input className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" onChange={(event) => setLeaveForm((current) => ({ ...current, reason: event.target.value }))} placeholder="Reason" value={leaveForm.reason} /></div><button className="mt-3 rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white" onClick={createLeaveRequest} type="button">Create request</button>{leaveError && <p className="mt-2 text-sm text-rose-600">{leaveError}</p>}</div>
      <div className="mt-5 space-y-3">{leaveRows.map((request) => { const employee = departmentEmployees.find((item) => item.id === request.employeeId); return <div className="rounded-xl border border-slate-100 p-4" key={request.id}><div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><div><p className="font-semibold text-slate-800">{employee?.name} <span className="text-xs text-slate-400">{request.id}</span></p><p className="text-sm text-slate-600">{request.leaveType} · {request.startDate} to {request.endDate} · {request.numberOfDays} day(s)</p><p className="mt-1 text-xs text-slate-500">{request.reason}</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold">{request.status}</span></div><div className="mt-3 flex flex-wrap items-center gap-2"><input className="rounded-lg border border-slate-200 px-2 py-1 text-xs" onChange={(event) => setRemarks((current) => ({ ...current, [request.id]: event.target.value }))} placeholder="Management remarks" value={remarks[request.id] ?? request.managementRemarks} /><button className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40" disabled={request.status !== "Pending"} onClick={() => handleLeaveDecision(request.id, "Approved")} type="button">Approve</button><button className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40" disabled={request.status !== "Pending"} onClick={() => handleLeaveDecision(request.id, "Rejected")} type="button">Reject</button></div></div>; })}</div>
    </section>
  </div>;
}
