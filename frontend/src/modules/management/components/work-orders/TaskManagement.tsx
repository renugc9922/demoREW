import { useMemo, useState } from "react";
import { departmentEmployees } from "../../data/workTasks";
import type { DepartmentAssignment } from "../../types/departmentAssignment";
import type {
  WorkTask,
  WorkTaskActivity,
  WorkTaskStatus,
} from "../../types/workTask";
import type { WorkOrderPriority } from "../../types/workOrder";
import type { EmployeeAvailability } from "../../state/ManagementDataContext";
import type { LeaveRequest } from "../../types/leave";

type TaskInput = Omit<
  WorkTask,
  | "id"
  | "workOrderId"
  | "remainingQuantity"
  | "progressPercentage"
  | "createdAt"
  | "updatedAt"
>;

type TaskManagementProps = {
  assignments: DepartmentAssignment[];
  tasks: WorkTask[];
  activitiesByTask: Record<string, WorkTaskActivity[]>;
  onAdd: (input: TaskInput) => void;
  onUpdate: (taskId: string, changes: Partial<TaskInput>) => void;
  availabilityByEmployee: Record<string, EmployeeAvailability>;
  leaveRequests: LeaveRequest[];
};

const taskStatusStyles: Record<WorkTaskStatus, string> = {
  Pending: "bg-slate-100 text-slate-600",
  "In Progress": "bg-blue-50 text-blue-700",
  "On Hold": "bg-amber-50 text-amber-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-rose-50 text-rose-700",
};

const emptyTask = (): TaskInput => ({
  departmentAssignmentId: "",
  taskTitle: "",
  description: "",
  assignedEmployeeId: "",
  assignedEmployeeName: "",
  priority: "Medium",
  status: "Pending",
  startDate: "",
  dueDate: "",
  assignedQuantity: 1,
  completedQuantity: 0,
  instructions: "",
  remarks: "",
});

function formatDate(value: string) {
  if (!value) return "Not provided";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export function TaskManagement({
  assignments,
  tasks,
  activitiesByTask,
  onAdd,
  onUpdate,
  availabilityByEmployee,
  leaveRequests,
}: TaskManagementProps) {
  const [form, setForm] = useState<TaskInput>(emptyTask);
  const [editingId, setEditingId] = useState<string>();
  const [viewingId, setViewingId] = useState<string>();
  const [showForm, setShowForm] = useState(tasks.length === 0);
  const [error, setError] = useState("");

  const viewingTask = tasks.find((task) => task.id === viewingId);
  const selectedAssignment = assignments.find(
    (assignment) => assignment.id === form.departmentAssignmentId,
  );
  const employees = useMemo(
    () =>
      departmentEmployees.filter(
        (employee) =>
          employee.departmentId === selectedAssignment?.departmentId &&
          (availabilityByEmployee[employee.id] === "Available" ||
            availabilityByEmployee[employee.id] === "Working" ||
            employee.id === form.assignedEmployeeId),
      ),
    [availabilityByEmployee, form.assignedEmployeeId, selectedAssignment],
  );
  const groupedAssignments = assignments.map((assignment) => ({
    assignment,
    tasks: tasks.filter((task) => task.departmentAssignmentId === assignment.id),
  }));
  const overlapsApprovedLeave = (employeeId: string, startDate: string, dueDate: string) =>
    leaveRequests.some((request) =>
      request.employeeId === employeeId &&
      request.status === "Approved" &&
      startDate <= request.endDate &&
      dueDate >= request.startDate,
    );

  const updateForm = <K extends keyof TaskInput>(key: K, value: TaskInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const openAdd = () => {
    setEditingId(undefined);
    setViewingId(undefined);
    setShowForm(true);
    setForm(emptyTask());
    setError("");
  };

  const openEdit = (task: WorkTask) => {
    setEditingId(task.id);
    setViewingId(undefined);
    setShowForm(true);
    setForm({
      departmentAssignmentId: task.departmentAssignmentId,
      taskTitle: task.taskTitle,
      description: task.description,
      assignedEmployeeId: task.assignedEmployeeId,
      assignedEmployeeName: task.assignedEmployeeName,
      priority: task.priority,
      status: task.status,
      startDate: task.startDate,
      dueDate: task.dueDate,
      assignedQuantity: task.assignedQuantity,
      completedQuantity: task.completedQuantity,
      instructions: task.instructions,
      remarks: task.remarks,
    });
    setError("");
  };

  const submit = () => {
    const existing = editingId ? tasks.find((task) => task.id === editingId) : undefined;
    if (
      !form.departmentAssignmentId ||
      !form.taskTitle.trim() ||
      !form.assignedEmployeeId ||
      !form.startDate ||
      !form.dueDate
    ) {
      setError("Task title, department, employee, dates, and quantity are required.");
      return;
    }
    if (!selectedAssignment) {
      setError("Select an existing department assignment.");
      return;
    }
    if (
      availabilityByEmployee[form.assignedEmployeeId] === "On Leave" ||
      availabilityByEmployee[form.assignedEmployeeId] === "Unavailable"
    ) {
      setError("Employees on leave or unavailable cannot receive tasks.");
      return;
    }
    if (overlapsApprovedLeave(form.assignedEmployeeId, form.startDate, form.dueDate) &&
      (!existing || existing.assignedEmployeeId !== form.assignedEmployeeId || existing.startDate !== form.startDate || existing.dueDate !== form.dueDate)) {
      setError("Employees cannot receive tasks scheduled during approved leave.");
      return;
    }
    if (form.assignedQuantity <= 0) {
      setError("Assigned quantity must be greater than zero.");
      return;
    }
    if (form.completedQuantity < 0 || form.completedQuantity > form.assignedQuantity) {
      setError("Completed quantity must be between zero and the assigned quantity.");
      return;
    }
    if (form.dueDate < form.startDate) {
      setError("Due date cannot be earlier than the start date.");
      return;
    }
    if (
      existing?.status === "Completed" || existing?.status === "Cancelled"
    ) {
      setError("Completed and Cancelled tasks are terminal and cannot be edited.");
      return;
    }
    if (form.status === "Completed" && form.completedQuantity !== form.assignedQuantity) {
      setError("A task can be completed only when all assigned quantity is complete.");
      return;
    }
    if (editingId) onUpdate(editingId, form);
    else onAdd(form);
    setEditingId(undefined);
    setShowForm(false);
    setForm(emptyTask());
    setError("");
  };

  return (
    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/30 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-bold text-slate-900">Task management</h3>
          <p className="mt-1 text-xs text-slate-500">
            Tasks are grouped by department assignment and tracked independently.
          </p>
        </div>
        <button
          className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={assignments.length === 0}
          onClick={openAdd}
          type="button"
        >
          + Add task
        </button>
      </div>

      {assignments.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center">
          <p className="text-sm font-semibold text-slate-600">Add a department assignment first</p>
          <p className="mt-1 text-xs text-slate-400">Tasks must belong to an existing department assignment.</p>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {groupedAssignments.map(({ assignment, tasks: assignmentTasks }) => (
            <div className="rounded-xl border border-slate-100" key={assignment.id}>
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-slate-800">{assignment.departmentName}</p>
                  <p className="text-xs text-slate-500">{assignment.responsibleManager} · {assignmentTasks.length} tasks</p>
                </div>
                <div className="text-right text-xs font-semibold text-slate-500">
                  <p>Assignment {assignment.id}</p>
                  {assignmentTasks.length > 0 && (
                    <p className="mt-1 text-blue-700">
                      Task progress:{" "}
                      {Math.round(
                        (assignmentTasks.reduce((sum, task) => sum + task.completedQuantity, 0) /
                          assignmentTasks.reduce((sum, task) => sum + task.assignedQuantity, 0)) *
                          100,
                      )}%
                    </p>
                  )}
                </div>
              </div>
              {assignmentTasks.length === 0 ? (
                <p className="px-4 py-5 text-sm text-slate-500">No tasks assigned to this department yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1060px] text-left text-sm">
                    <thead className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-3 py-3">Task</th>
                        <th className="px-3 py-3">Department</th>
                        <th className="px-3 py-3">Employee</th>
                        <th className="px-3 py-3">Priority</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Quantity</th>
                        <th className="px-3 py-3">Progress</th>
                        <th className="px-3 py-3">Schedule</th>
                        <th className="px-3 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {assignmentTasks.map((task) => {
                        const overdue = task.dueDate < "2026-11-06" && task.status !== "Completed" && task.status !== "Cancelled";
                        return (
                          <tr className="text-slate-600" key={task.id}>
                            <td className="px-3 py-3">
                              <p className="font-semibold text-slate-800">{task.taskTitle}</p>
                              <p className="text-xs">{task.id}{overdue && <span className="ml-2 font-semibold text-rose-600">Overdue</span>}</p>
                              <p className="mt-1 max-w-48 truncate text-xs text-slate-400">{task.description || "No description"}</p>
                            </td>
                            <td className="px-3 py-3">{assignment.departmentName}</td>
                            <td className="px-3 py-3">{task.assignedEmployeeName}</td>
                            <td className="px-3 py-3">{task.priority}</td>
                            <td className="px-3 py-3"><span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${taskStatusStyles[task.status]}`}>{task.status}</span></td>
                            <td className="whitespace-nowrap px-3 py-3">{task.assignedQuantity} / {task.completedQuantity} / {task.remainingQuantity}</td>
                            <td className="px-3 py-3">{task.progressPercentage}%</td>
                            <td className="whitespace-nowrap px-3 py-3 text-xs">{formatDate(task.startDate)} – {formatDate(task.dueDate)}</td>
                            <td className="whitespace-nowrap px-3 py-3">
                              <button className="mr-3 font-semibold text-blue-700" onClick={() => setViewingId(task.id)} type="button">View</button>
                              <button className="font-semibold text-slate-600" onClick={() => openEdit(task)} type="button">Edit</button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {viewingTask && (
        <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-blue-700">{viewingTask.id}</p>
              <h4 className="mt-1 font-bold text-blue-950">{viewingTask.taskTitle}</h4>
            </div>
            <button className="text-xs font-semibold text-blue-700" onClick={() => setViewingId(undefined)} type="button">Close</button>
          </div>
          <p className="mt-3 text-sm text-slate-700">{viewingTask.description || "No description provided."}</p>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <div><dt className="text-xs text-slate-500">Department</dt><dd className="font-semibold">{assignments.find((item) => item.id === viewingTask.departmentAssignmentId)?.departmentName}</dd></div>
            <div><dt className="text-xs text-slate-500">Employee</dt><dd className="font-semibold">{viewingTask.assignedEmployeeName}</dd></div>
            <div><dt className="text-xs text-slate-500">Progress</dt><dd className="font-semibold">{viewingTask.completedQuantity} / {viewingTask.assignedQuantity} ({viewingTask.progressPercentage}%)</dd></div>
          </dl>
          <p className="mt-3 text-xs text-slate-600">Instructions: {viewingTask.instructions || "None"}</p>
          <p className="mt-1 text-xs text-slate-600">Remarks: {viewingTask.remarks || "None"}</p>
          <div className="mt-4 border-t border-blue-100 pt-3">
            <p className="text-xs font-semibold text-blue-900">Task activity history</p>
            {(activitiesByTask[viewingTask.id] ?? []).length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">No task changes recorded yet.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {(activitiesByTask[viewingTask.id] ?? []).map((activity, index) => (
                  <li className="text-xs text-slate-600" key={`${activity.label}-${index}`}>
                    <span className="font-semibold">{activity.label}</span> — {activity.description} · {activity.actor} · {activity.timestamp}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {showForm && assignments.length > 0 && (
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800">{editingId ? "Edit task" : "New task"}</h4>
            {editingId && <button className="text-xs font-semibold text-slate-500" onClick={() => { setEditingId(undefined); setShowForm(false); }} type="button">Cancel</button>}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-semibold text-slate-600 lg:col-span-2">Task title *
              <input className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal" onChange={(event) => updateForm("taskTitle", event.target.value)} value={form.taskTitle} />
            </label>
            <label className="text-xs font-semibold text-slate-600">Department assignment *
              <select className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal" onChange={(event) => { const assignment = assignments.find((item) => item.id === event.target.value); updateForm("departmentAssignmentId", event.target.value); if (assignment) { updateForm("assignedEmployeeId", ""); updateForm("assignedEmployeeName", ""); } }} value={form.departmentAssignmentId}>
                <option value="">Select assignment</option>
                {assignments.map((assignment) => <option key={assignment.id} value={assignment.id}>{assignment.departmentName} ({assignment.id})</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-600">Employee *
              <select className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal" onChange={(event) => { const employee = employees.find((item) => item.id === event.target.value); updateForm("assignedEmployeeId", event.target.value); updateForm("assignedEmployeeName", employee?.name ?? ""); }} value={form.assignedEmployeeId}>
                <option value="">Select employee</option>
                {employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.name}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Description
              <textarea className="mt-1 min-h-16 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal" onChange={(event) => updateForm("description", event.target.value)} value={form.description} />
            </label>
            <label className="text-xs font-semibold text-slate-600">Priority
              <select className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal" onChange={(event) => updateForm("priority", event.target.value as WorkOrderPriority)} value={form.priority}>{(["Low", "Medium", "High", "Urgent"] as WorkOrderPriority[]).map((priority) => <option key={priority}>{priority}</option>)}</select>
            </label>
            <label className="text-xs font-semibold text-slate-600">Status
              <select className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal" onChange={(event) => updateForm("status", event.target.value as WorkTaskStatus)} value={form.status}>{(["Pending", "In Progress", "On Hold", "Completed", "Cancelled"] as WorkTaskStatus[]).map((status) => <option key={status}>{status}</option>)}</select>
            </label>
            <label className="text-xs font-semibold text-slate-600">Start date *
              <input className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal" onChange={(event) => updateForm("startDate", event.target.value)} type="date" value={form.startDate} />
            </label>
            <label className="text-xs font-semibold text-slate-600">Due date *
              <input className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal" onChange={(event) => updateForm("dueDate", event.target.value)} type="date" value={form.dueDate} />
            </label>
            <label className="text-xs font-semibold text-slate-600">Assigned quantity *
              <input className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal" min="1" onChange={(event) => updateForm("assignedQuantity", Number(event.target.value))} type="number" value={form.assignedQuantity} />
            </label>
            <label className="text-xs font-semibold text-slate-600">Completed quantity
              <input className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal" min="0" onChange={(event) => updateForm("completedQuantity", Number(event.target.value))} type="number" value={form.completedQuantity} />
            </label>
            <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Instructions
              <textarea className="mt-1 min-h-16 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal" onChange={(event) => updateForm("instructions", event.target.value)} value={form.instructions} />
            </label>
            <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Remarks
              <textarea className="mt-1 min-h-16 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal" onChange={(event) => updateForm("remarks", event.target.value)} value={form.remarks} />
            </label>
          </div>
          {error && <p className="mt-3 text-sm font-medium text-rose-600">{error}</p>}
          <button className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800" onClick={submit} type="button">
            {editingId ? "Save task" : "Create task"}
          </button>
        </div>
      )}
    </section>
  );
}
