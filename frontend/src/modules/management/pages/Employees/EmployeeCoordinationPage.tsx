import { useMemo, useState } from "react";
import { departmentEmployees, type DepartmentEmployee } from "../../data/workTasks";
import { useManagementData, type EmployeeAvailability } from "../../state/ManagementDataContext";
import type { WorkTask } from "../../types/workTask";

const availabilityStyles: Record<EmployeeAvailability, string> = {
  Available: "bg-emerald-50 text-emerald-700",
  Working: "bg-blue-50 text-blue-700",
  "On Leave": "bg-amber-50 text-amber-700",
  Unavailable: "bg-slate-100 text-slate-600",
};

const today = "2026-11-06";

function initials(name: string) {
  return name.split(" ").map((part) => part[0]).join("").slice(0, 2);
}

function flattenTasks(tasksByOrder: Record<string, WorkTask[]>) {
  return Object.values(tasksByOrder).flat();
}

function workloadPercentage(taskCount: number, maxTaskCount: number) {
  return maxTaskCount ? Math.min(100, Math.round((taskCount / maxTaskCount) * 100)) : 0;
}

function EmployeeDetails({
  employee,
  tasks,
  availability,
  onBack,
  onAvailabilityChange,
  onReassign,
  reassigning,
  onReassignEmployee,
  onCloseReassign,
  availabilityByEmployee,
  attendanceRecords,
  leaveRequests,
}: {
  employee: DepartmentEmployee;
  tasks: WorkTask[];
  availability: EmployeeAvailability;
  onBack: () => void;
  onAvailabilityChange: (value: EmployeeAvailability) => void;
  onReassign: (task: WorkTask) => void;
  reassigning?: WorkTask;
  onReassignEmployee: (task: WorkTask, employeeId: string) => void;
  onCloseReassign: () => void;
  availabilityByEmployee: Record<string, EmployeeAvailability>;
  attendanceRecords: ReturnType<typeof useManagementData>["attendanceRecords"];
  leaveRequests: ReturnType<typeof useManagementData>["leaveRequests"];
}) {
  const completed = tasks.filter((task) => task.status === "Completed");
  const overdue = tasks.filter((task) => task.dueDate < today && task.status !== "Completed" && task.status !== "Cancelled");
  const active = tasks.filter((task) => task.status === "Pending" || task.status === "In Progress" || task.status === "On Hold");
  const pending = tasks.filter((task) => task.status === "Pending");
  const employeeAttendance = attendanceRecords.filter((record) => record.employeeId === employee.id);
  const approvedLeaveDays = leaveRequests.filter((request) => request.employeeId === employee.id && request.status === "Approved").reduce((total, request) => total + request.numberOfDays, 0);
  const presentDays = employeeAttendance.filter((record) => record.status === "Present" || record.status === "Late").length;
  const attendancePercentage = employeeAttendance.length ? Math.round((presentDays / employeeAttendance.length) * 100) : 0;
  const eligibleEmployees = reassigning
    ? departmentEmployees.filter(
        (candidate) =>
          candidate.departmentId ===
          departmentEmployees.find((item) => item.id === reassigning.assignedEmployeeId)?.departmentId &&
          !leaveRequests.some((request) =>
            request.employeeId === candidate.id &&
            request.status === "Approved" &&
            reassigning.startDate <= request.endDate &&
            reassigning.dueDate >= request.startDate,
          ),
      )
    : [];
  return (
    <div>
      <button className="mb-5 text-sm font-semibold text-slate-500 hover:text-blue-700" onClick={onBack} type="button">← Back to employees</button>
      <header className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">{initials(employee.name)}</div>
          <div><p className="text-sm font-semibold text-blue-700">{employee.id}</p><h2 className="text-2xl font-bold text-slate-900">{employee.name}</h2><p className="text-sm text-slate-500">{employee.departmentName} · Production Specialist</p></div>
        </div>
        <label className="text-xs font-semibold text-slate-600">Availability
          <select className="mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm" onChange={(event) => onAvailabilityChange(event.target.value as EmployeeAvailability)} value={availability}>
            {(["Available", "Working", "On Leave", "Unavailable"] as EmployeeAvailability[]).map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["Assigned tasks", tasks.length],
          ["Pending", pending.length],
          ["In progress", active.filter((task) => task.status === "In Progress").length],
          ["Completed", completed.length],
          ["Overdue", overdue.length],
        ].map(([label, value]) => <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" key={String(label)}><p className="text-xs text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value}</p></div>)}
      </div>
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="font-bold text-slate-900">Assigned work</h3>
        {tasks.length === 0 ? <p className="mt-4 text-sm text-slate-500">No tasks assigned.</p> : <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="text-[10px] font-bold uppercase tracking-wider text-slate-400"><tr><th className="px-3 py-3">Task</th><th className="px-3 py-3">Work order</th><th className="px-3 py-3">Priority</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Due</th><th className="px-3 py-3">Progress</th><th className="px-3 py-3">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{tasks.map((task) => <tr key={task.id}><td className="px-3 py-3"><p className="font-semibold text-slate-800">{task.taskTitle}</p><p className="text-xs text-slate-400">{task.id}</p></td><td className="px-3 py-3">{task.workOrderId}</td><td className="px-3 py-3">{task.priority}</td><td className="px-3 py-3">{task.status}</td><td className="px-3 py-3">{task.dueDate}</td><td className="px-3 py-3">{task.progressPercentage}%</td><td className="px-3 py-3"><button className="font-semibold text-blue-700" onClick={() => onReassign(task)} type="button">Reassign</button></td></tr>)}</tbody></table></div>}
      </section>
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><h3 className="font-bold text-slate-900">Work history</h3><p className="mt-1 text-xs text-slate-500">Completed and previous tasks</p><p className="mt-4 text-sm text-slate-600">{completed.length} completed task(s) in mock history.</p></section>
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><h3 className="font-bold text-slate-900">Attendance summary</h3><p className="mt-1 text-xs text-slate-500">Illustrative mock records; approved leave is shown separately.</p><div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4"><span>Present: <b>{employeeAttendance.filter((record) => record.status === "Present").length}</b></span><span>Absent: <b>{employeeAttendance.filter((record) => record.status === "Absent").length}</b></span><span>Approved leave days: <b>{approvedLeaveDays}</b></span><span>Attendance: <b>{attendancePercentage}%</b></span></div></section>
      {reassigning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="font-bold text-slate-900">Reassign {reassigning.id}</h3>
            <p className="mt-1 text-sm text-slate-500">Select an eligible employee from the same department.</p>
            <div className="mt-4 grid gap-2">
              {eligibleEmployees.map((candidate) => {
                const blocked =
                  availabilityByEmployee[candidate.id] === "On Leave" ||
                  availabilityByEmployee[candidate.id] === "Unavailable" ||
                  leaveRequests.some((request) =>
                    request.employeeId === candidate.id &&
                    request.status === "Approved" &&
                    reassigning.startDate <= request.endDate &&
                    reassigning.dueDate >= request.startDate,
                  );
                return (
                  <button
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left text-sm disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={blocked}
                    key={candidate.id}
                    onClick={() => onReassignEmployee(reassigning, candidate.id)}
                    type="button"
                  >
                    <span>{candidate.name}</span>
                    <span className="text-xs">{availabilityByEmployee[candidate.id]}</span>
                  </button>
                );
              })}
            </div>
            <button className="mt-4 text-sm font-semibold text-slate-500" onClick={onCloseReassign} type="button">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function EmployeeCoordinationPage() {
  const { tasksByOrder, availabilityByEmployee, setAvailabilityByEmployee, setTasksByOrder, setTaskActivitiesByTask, setWorkOrderActivitiesByOrder, attendanceRecords, leaveRequests } = useManagementData();
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [availability, setAvailability] = useState("All");
  const [selectedId, setSelectedId] = useState<string>();
  const [reassigning, setReassigning] = useState<WorkTask>();
  const [message, setMessage] = useState("");
  const tasks = flattenTasks(tasksByOrder);
  const departments = [...new Set(departmentEmployees.map((employee) => employee.departmentName))];
  const taskMap = useMemo(() => new Map(departmentEmployees.map((employee) => [employee.id, tasks.filter((task) => task.assignedEmployeeId === employee.id)])), [tasks]);
  const maxTasks = Math.max(1, ...departmentEmployees.map((employee) => taskMap.get(employee.id)?.length ?? 0));
  const filtered = departmentEmployees.filter((employee) => `${employee.id} ${employee.name}`.toLowerCase().includes(search.toLowerCase()) && (department === "All" || employee.departmentName === department) && (availability === "All" || availabilityByEmployee[employee.id] === availability));
  const selected = departmentEmployees.find((employee) => employee.id === selectedId);
  const totalOverdue = departmentEmployees.filter((employee) => (taskMap.get(employee.id) ?? []).some((task) => task.dueDate < today && task.status !== "Completed" && task.status !== "Cancelled")).length;
  const updateAvailability = (employee: DepartmentEmployee, value: EmployeeAvailability) => {
    if (!window.confirm(`Change ${employee.name}'s availability to ${value}?`)) return;
    setAvailabilityByEmployee((current) => ({ ...current, [employee.id]: value }));
    setMessage(`${employee.name}'s availability was updated.`);
  };
  const reassign = (task: WorkTask, employeeId: string) => {
    const employee = departmentEmployees.find((item) => item.id === employeeId);
    if (!employee || availabilityByEmployee[employee.id] === "On Leave" || availabilityByEmployee[employee.id] === "Unavailable" ||
      leaveRequests.some((request) => request.employeeId === employee.id && request.status === "Approved" && task.startDate <= request.endDate && task.dueDate >= request.startDate)) return;
    setTasksByOrder((current) => Object.fromEntries(Object.entries(current).map(([orderId, orderTasks]) => [orderId, orderTasks.map((item) => item.id === task.id ? { ...item, assignedEmployeeId: employee.id, assignedEmployeeName: employee.name, updatedAt: today } : item)])));
    setTaskActivitiesByTask((current) => ({
      ...current,
      [task.id]: [
        ...(current[task.id] ?? []),
        {
          label: "Employee reassigned",
          taskId: task.id,
          workOrderId: task.workOrderId,
          departmentAssignmentId: task.departmentAssignmentId,
          description: `${task.taskTitle} reassigned from ${task.assignedEmployeeName} to ${employee.name}.`,
          actor: "Management",
          timestamp: new Date().toLocaleString(),
          previousValue: task.assignedEmployeeName,
          newValue: employee.name,
        },
      ],
    }));
    setWorkOrderActivitiesByOrder((current) => ({
      ...current,
      [task.workOrderId]: [
        ...(current[task.workOrderId] ?? []),
        {
          label: "Employee reassigned",
          description: `${task.taskTitle} was reassigned from ${task.assignedEmployeeName} to ${employee.name}.`,
          actor: "Management",
          timestamp: new Date().toLocaleString(),
          taskId: task.id,
          workOrderId: task.workOrderId,
          departmentAssignmentId: task.departmentAssignmentId,
          departmentName: employee.departmentName,
          previousValue: task.assignedEmployeeName,
          newValue: employee.name,
        },
      ],
    }));
    setReassigning(undefined);
    setMessage(`${task.id} was reassigned to ${employee.name}.`);
  };
  if (selected) return <EmployeeDetails employee={selected} tasks={taskMap.get(selected.id) ?? []} availability={availabilityByEmployee[selected.id]} availabilityByEmployee={availabilityByEmployee} attendanceRecords={attendanceRecords} leaveRequests={leaveRequests} onBack={() => setSelectedId(undefined)} onAvailabilityChange={(value) => updateAvailability(selected, value)} onReassign={setReassigning} onReassignEmployee={reassign} onCloseReassign={() => setReassigning(undefined)} reassigning={reassigning} />;
  const count = (predicate: (employee: DepartmentEmployee) => boolean) => departmentEmployees.filter(predicate).length;
  return <div><header className="mb-8"><p className="mb-2 text-sm font-semibold text-blue-700">Operations</p><h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Employee coordination</h2><p className="mt-2 text-sm text-slate-500">Coordinate availability, workload, and task distribution.</p></header>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{[["Total employees", departmentEmployees.length], ["Available employees", count((employee) => availabilityByEmployee[employee.id] === "Available")], ["Currently working", count((employee) => availabilityByEmployee[employee.id] === "Working")], ["On leave", count((employee) => availabilityByEmployee[employee.id] === "On Leave")], ["Overdue tasks", totalOverdue]].map(([label, value]) => <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" key={String(label)}><p className="text-xs text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value}</p></div>)}</div>
    {message && <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">{message}</div>}
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-col gap-3 lg:flex-row"><input className="rounded-xl border border-slate-200 px-3 py-2 text-sm" onChange={(event) => setSearch(event.target.value)} placeholder="Search employee name or ID" value={search} /><select className="rounded-xl border border-slate-200 px-3 py-2 text-sm" onChange={(event) => setDepartment(event.target.value)} value={department}><option value="All">All departments</option>{departments.map((item) => <option key={item}>{item}</option>)}</select><select className="rounded-xl border border-slate-200 px-3 py-2 text-sm" onChange={(event) => setAvailability(event.target.value)} value={availability}><option value="All">All availability</option>{(["Available", "Working", "On Leave", "Unavailable"] as EmployeeAvailability[]).map((item) => <option key={item}>{item}</option>)}</select><button className="text-sm font-semibold text-slate-500" onClick={() => { setSearch(""); setDepartment("All"); setAvailability("All"); }} type="button">Clear filters</button></div>
      {filtered.length === 0 ? <p className="py-12 text-center text-sm text-slate-500">No employees match the current filters.</p> : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="text-[10px] font-bold uppercase tracking-wider text-slate-400"><tr><th className="px-3 py-3">Employee</th><th className="px-3 py-3">Department</th><th className="px-3 py-3">Designation</th><th className="px-3 py-3">Availability</th><th className="px-3 py-3">Tasks</th><th className="px-3 py-3">Workload</th><th className="px-3 py-3">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((employee) => { const employeeTasks = taskMap.get(employee.id) ?? []; const state = availabilityByEmployee[employee.id]; return <tr key={employee.id}><td className="px-3 py-3"><button className="flex items-center gap-3 text-left" onClick={() => setSelectedId(employee.id)} type="button"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">{initials(employee.name)}</span><span><b className="block text-slate-800">{employee.name}</b><small className="text-slate-400">{employee.id}</small></span></button></td><td className="px-3 py-3">{employee.departmentName}</td><td className="px-3 py-3">Production Specialist</td><td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${availabilityStyles[state]}`}>{state}</span></td><td className="px-3 py-3">{employeeTasks.length}</td><td className="px-3 py-3">{workloadPercentage(employeeTasks.length, maxTasks)}%</td><td className="px-3 py-3"><select className="rounded-lg border border-slate-200 px-2 py-1 text-xs" onChange={(event) => updateAvailability(employee, event.target.value as EmployeeAvailability)} value={state}>{(["Available", "Working", "On Leave", "Unavailable"] as EmployeeAvailability[]).map((item) => <option key={item}>{item}</option>)}</select></td></tr>; })}</tbody></table></div>}</section>
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><h3 className="font-bold text-slate-900">Department workload</h3><div className="mt-4 grid gap-3 md:grid-cols-2">{departments.map((item) => { const members = departmentEmployees.filter((employee) => employee.departmentName === item); const memberTasks = members.flatMap((employee) => taskMap.get(employee.id) ?? []); return <div className="rounded-xl bg-slate-50 p-4" key={item}><p className="font-semibold text-slate-800">{item}</p><p className="mt-1 text-xs text-slate-500">{members.length} employees · {memberTasks.length} assigned tasks · {memberTasks.filter((task) => task.status === "Pending").length} pending · {memberTasks.filter((task) => task.dueDate < today && task.status !== "Completed" && task.status !== "Cancelled").length} overdue</p></div>; })}</div></section>
    {reassigning && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4"><div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"><h3 className="font-bold text-slate-900">Reassign {reassigning.id}</h3><p className="mt-1 text-sm text-slate-500">Select an eligible employee from the same department.</p><div className="mt-4 grid gap-2">{departmentEmployees.filter((employee) => employee.departmentId === departmentEmployees.find((item) => item.id === reassigning.assignedEmployeeId)?.departmentId).map((employee) => { const blocked = availabilityByEmployee[employee.id] === "On Leave" || availabilityByEmployee[employee.id] === "Unavailable"; return <button className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left text-sm disabled:cursor-not-allowed disabled:opacity-40" disabled={blocked} onClick={() => reassign(reassigning, employee.id)} type="button" key={employee.id}><span>{employee.name}</span><span className="text-xs">{availabilityByEmployee[employee.id]}</span></button>; })}</div><button className="mt-4 text-sm font-semibold text-slate-500" onClick={() => setReassigning(undefined)} type="button">Cancel</button></div></div>}
  </div>;
}
