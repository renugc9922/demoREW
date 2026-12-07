import { useState } from "react";
import {
  departmentAssignmentDepartments,
  departmentManagers,
} from "../../data/departmentAssignments";
import type {
  DepartmentAssignment,
  DepartmentAssignmentStatus,
} from "../../types/departmentAssignment";

type AssignmentInput = Omit<
  DepartmentAssignment,
  "id" | "workOrderId" | "remainingQuantity" | "progressPercentage" | "createdAt" | "updatedAt"
>;

type DepartmentAssignmentsProps = {
  workOrderId: string;
  workOrderQuantity: number;
  assignments: DepartmentAssignment[];
  onAdd: (input: AssignmentInput) => void;
  onUpdate: (assignmentId: string, changes: Partial<AssignmentInput>) => void;
};

const statusStyles: Record<DepartmentAssignmentStatus, string> = {
  Pending: "bg-slate-100 text-slate-600",
  "In Progress": "bg-blue-50 text-blue-700",
  "On Hold": "bg-amber-50 text-amber-700",
  Completed: "bg-emerald-50 text-emerald-700",
};

const emptyForm = (workOrderQuantity: number): AssignmentInput => ({
  departmentId: "",
  departmentName: "",
  responsibleManager: "",
  startDate: "",
  dueDate: "",
  status: "Pending",
  assignedQuantity: workOrderQuantity,
  completedQuantity: 0,
  instructions: "",
});

export function DepartmentAssignments({
  workOrderQuantity,
  assignments,
  onAdd,
  onUpdate,
}: DepartmentAssignmentsProps) {
  const [form, setForm] = useState<AssignmentInput>(() => emptyForm(workOrderQuantity));
  const [editingId, setEditingId] = useState<string>();
  const [error, setError] = useState("");

  const openAdd = () => {
    setEditingId(undefined);
    setForm(emptyForm(workOrderQuantity));
    setError("");
  };

  const openEdit = (assignment: DepartmentAssignment) => {
    setEditingId(assignment.id);
    setForm({
      departmentId: assignment.departmentId,
      departmentName: assignment.departmentName,
      responsibleManager: assignment.responsibleManager,
      startDate: assignment.startDate,
      dueDate: assignment.dueDate,
      status: assignment.status,
      assignedQuantity: assignment.assignedQuantity,
      completedQuantity: assignment.completedQuantity,
      instructions: assignment.instructions,
    });
    setError("");
  };

  const updateForm = <K extends keyof AssignmentInput>(key: K, value: AssignmentInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = () => {
    const existingAssignment = editingId
      ? assignments.find((assignment) => assignment.id === editingId)
      : undefined;
    const duplicate = assignments.some(
      (assignment) =>
        assignment.departmentId === form.departmentId && assignment.id !== editingId,
    );
    if (
      !form.departmentId ||
      !form.departmentName ||
      !form.responsibleManager ||
      !form.startDate ||
      !form.dueDate
    ) {
      setError("Department, manager, dates, and quantity are required.");
      return;
    }
    if (duplicate) {
      setError("This department already has an assignment for this work order.");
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
      existingAssignment?.status === "Completed" &&
      (form.status !== existingAssignment.status ||
        form.completedQuantity !== existingAssignment.completedQuantity)
    ) {
      setError("Completed assignments cannot change status or progress without a reopening workflow.");
      return;
    }
    if (form.status === "Completed" && form.completedQuantity !== form.assignedQuantity) {
      setError("A department can be completed only when all assigned quantity is complete.");
      return;
    }
    if (editingId) {
      onUpdate(editingId, form);
    } else {
      onAdd(form);
    }
    setEditingId(undefined);
    setForm(emptyForm(workOrderQuantity));
    setError("");
  };

  return (
    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/30 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-bold text-slate-900">Department assignments</h3>
          <p className="mt-1 text-xs text-slate-500">
            Track department-level ownership and quantity progress separately from the work order.
          </p>
        </div>
        <button
          className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          onClick={openAdd}
          type="button"
        >
          + Add assignment
        </button>
      </div>

      {assignments.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center">
          <p className="text-sm font-semibold text-slate-600">No department assignments</p>
          <p className="mt-1 text-xs text-slate-400">
            Add a department to start tracking workflow progress.
          </p>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-3 py-3">Department</th>
                <th className="px-3 py-3">Manager</th>
                <th className="px-3 py-3">Quantity</th>
                <th className="px-3 py-3">Progress</th>
                <th className="px-3 py-3">Schedule</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignments.map((assignment) => (
                <tr className="text-slate-600" key={assignment.id}>
                  <td className="px-3 py-3 font-semibold text-slate-800">{assignment.departmentName}</td>
                  <td className="px-3 py-3">{assignment.responsibleManager}</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {assignment.assignedQuantity} assigned / {assignment.completedQuantity} complete / {assignment.remainingQuantity} remaining
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-20 rounded-full bg-slate-100">
                        <div className="h-2 rounded-full bg-blue-600" style={{ width: `${assignment.progressPercentage}%` }} />
                      </div>
                      <span className="text-xs font-semibold">{assignment.progressPercentage}%</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-xs">
                    {assignment.startDate} – {assignment.dueDate}
                  </td>
                  <td className="px-3 py-3">
                    <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[assignment.status]}`}>
                      {assignment.status}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <button className="font-semibold text-blue-700 hover:text-blue-900" onClick={() => openEdit(assignment)} type="button">
                      Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(!editingId || assignments.some((assignment) => assignment.id === editingId)) && (
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800">
              {editingId ? "Update department assignment" : "New department assignment"}
            </h4>
            {editingId && (
              <button className="text-xs font-semibold text-slate-500" onClick={() => setEditingId(undefined)} type="button">
                Cancel
              </button>
            )}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-semibold text-slate-600">
              Department *
              <select
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-700"
                onChange={(event) => {
                  const selected = departmentAssignmentDepartments.find((item) => item.id === event.target.value);
                  updateForm("departmentId", event.target.value);
                  updateForm("departmentName", selected?.name ?? "");
                }}
                value={form.departmentId}
              >
                <option value="">Select department</option>
                {departmentAssignmentDepartments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Responsible manager *
              <select className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-700" onChange={(event) => updateForm("responsibleManager", event.target.value)} value={form.responsibleManager}>
                <option value="">Select manager</option>
                {departmentManagers.map((manager) => <option key={manager}>{manager}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Assigned quantity *
              <input className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-700" min="1" onChange={(event) => updateForm("assignedQuantity", Number(event.target.value))} type="number" value={form.assignedQuantity} />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Completed quantity
              <input className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-700" min="0" onChange={(event) => updateForm("completedQuantity", Number(event.target.value))} type="number" value={form.completedQuantity} />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Start date *
              <input className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-700" onChange={(event) => updateForm("startDate", event.target.value)} type="date" value={form.startDate} />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Due date *
              <input className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-700" onChange={(event) => updateForm("dueDate", event.target.value)} type="date" value={form.dueDate} />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Status
              <select className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-700" onChange={(event) => updateForm("status", event.target.value as DepartmentAssignmentStatus)} value={form.status}>
                {(["Pending", "In Progress", "On Hold", "Completed"] as DepartmentAssignmentStatus[]).map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-600 sm:col-span-2 lg:col-span-2">
              Instructions
              <textarea className="mt-1 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-700" onChange={(event) => updateForm("instructions", event.target.value)} value={form.instructions} />
            </label>
          </div>
          {error && <p className="mt-3 text-sm font-medium text-rose-600">{error}</p>}
          <button className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800" onClick={submit} type="button">
            {editingId ? "Save assignment" : "Add assignment"}
          </button>
        </div>
      )}
    </section>
  );
}
