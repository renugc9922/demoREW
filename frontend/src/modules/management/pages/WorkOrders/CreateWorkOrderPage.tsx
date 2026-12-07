import { useState, type FormEvent, type ReactNode } from "react";
import { workOrderDepartments } from "../../data/workOrders";
import type {
  WorkOrder,
  WorkOrderPriority,
  WorkOrderStatus,
} from "../../types/workOrder";
import { ManagementIcon } from "../../components/layout/ManagementSidebar";
import type { Customer } from "../../types/customer";

type CreateWorkOrderPageProps = {
  onCancel: () => void;
  onCreated: (order: WorkOrder) => void;
  existingOrder?: WorkOrder;
  onSaved?: (order: WorkOrder) => void;
  mode?: "create" | "edit";
  customers: Customer[];
};

type WorkOrderForm = {
  title: string;
  customer: string;
  contactPerson: string;
  description: string;
  productName: string;
  specifications: string;
  quantity: string;
  unit: string;
  attachmentName: string;
  startDate: string;
  dueDate: string;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  department: string;
  responsibleManager: string;
  instructions: string;
  internalNotes: string;
};

type FormErrors = Partial<Record<keyof WorkOrderForm, string>>;

const initialForm: WorkOrderForm = {
  title: "",
  customer: "",
  contactPerson: "",
  description: "",
  productName: "",
  specifications: "",
  quantity: "",
  unit: "Pieces",
  attachmentName: "",
  startDate: "",
  dueDate: "",
  priority: "Medium",
  status: "Pending",
  department: "",
  responsibleManager: "",
  instructions: "",
  internalNotes: "",
};

function formFromOrder(order: WorkOrder): WorkOrderForm {
  return {
    title: order.jobTitle,
    customer: order.customer,
    contactPerson: order.contactPerson ?? "Jordan Lee",
    description: order.description ?? "",
    productName: order.jobTitle,
    specifications: order.specifications ?? "",
    quantity: String(order.quantity),
    unit: order.unit,
    attachmentName: order.attachmentName ?? "",
    startDate: order.startDate,
    dueDate: order.dueDate,
    priority: order.priority,
    status: order.status,
    department: order.department,
    responsibleManager: order.responsibleManager ?? "Alex Richardson",
    instructions: order.instructions ?? "",
    internalNotes: order.internalNotes ?? "",
  };
}

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100";

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/30 sm:p-6">
      <div className="mb-5 border-b border-slate-100 pb-4">
        <h3 className="font-bold text-slate-900">{title}</h3>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  required = false,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm font-semibold text-slate-700">
      {label} {required && <span className="text-rose-500">*</span>}
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-rose-600">{error}</span>}
    </label>
  );
}

function nextWorkOrderId() {
  const suffix = 2482 + Math.floor(Math.random() * 18);
  return `WO-${suffix}`;
}

export function CreateWorkOrderPage({
  onCancel,
  onCreated,
  existingOrder,
  onSaved,
  mode = "create",
  customers,
}: CreateWorkOrderPageProps) {
  const [form, setForm] = useState(() => existingOrder ? formFromOrder(existingOrder) : initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [workOrderId] = useState(existingOrder?.id ?? nextWorkOrderId);

  const update = <K extends keyof WorkOrderForm>(
    key: K,
    value: WorkOrderForm[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = () => {
    const nextErrors: FormErrors = {};
    if (!form.title.trim()) nextErrors.title = "Work Order Title is required.";
    if (!form.customer) nextErrors.customer = "Select a customer.";
    if (!form.productName.trim()) nextErrors.productName = "Product / Job Name is required.";
    if (!form.quantity || Number(form.quantity) <= 0) {
      nextErrors.quantity = "Enter a quantity greater than zero.";
    }
    if (!form.startDate) nextErrors.startDate = "Start Date is required.";
    if (!form.dueDate) nextErrors.dueDate = "Expected Delivery Date is required.";
    if (form.startDate && form.dueDate && form.dueDate < form.startDate) {
      nextErrors.dueDate = "Expected delivery cannot be earlier than the start date.";
    }
    if (!form.department) nextErrors.department = "Select a department.";
    if (!form.responsibleManager.trim()) {
      nextErrors.responsibleManager = "Responsible Manager is required.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;
    const submitter = (event.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;
    const submissionStatus =
      mode === "edit"
        ? form.status
        : submitter?.value === "Draft" || submitter?.value === "Pending"
          ? submitter.value
          : form.status;

    const order: WorkOrder = {
      id: workOrderId,
      jobTitle: form.title.trim(),
      customer: form.customer,
      department: form.department,
      quantity: Number(form.quantity),
      unit: form.unit,
      startDate: form.startDate,
      dueDate: form.dueDate,
      priority: form.priority,
      status: submissionStatus as WorkOrderStatus,
      createdAt: new Date().toISOString().slice(0, 10),
      contactPerson: form.contactPerson.trim(),
      description: form.description.trim(),
      specifications: form.specifications.trim(),
      responsibleManager: form.responsibleManager.trim(),
      instructions: form.instructions.trim(),
      internalNotes: form.internalNotes.trim(),
      attachmentName: form.attachmentName,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    if (mode === "edit" && onSaved) {
      onSaved({
        ...order,
        createdAt: existingOrder?.createdAt ?? order.createdAt,
      });
    } else {
      onCreated(order);
    }
  };

  return (
    <div>
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-700"
            onClick={onCancel}
            type="button"
          >
            <ManagementIcon name="collapse" size={16} />
            {mode === "edit" ? "Cancel and return to details" : "Back to work orders"}
          </button>
          <p className="mb-2 text-sm font-semibold text-blue-700">Work management</p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {mode === "edit" ? "Edit work order" : "Create work order"}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {mode === "edit"
              ? "Update production details while keeping the work order identity intact."
              : "Add a new production commitment and allocate it to the right team."}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
          Work Order ID <span className="font-bold text-slate-800">{workOrderId}</span>
        </div>
      </header>

      <form className="space-y-6" onSubmit={handleSubmit} noValidate>
        <SectionCard description="Identify the customer request and work order purpose." title="Basic information">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Work Order ID">
              <input className={`${inputClass} bg-slate-50 font-semibold text-slate-500`} readOnly value={workOrderId} />
            </Field>
            <Field error={errors.title} label="Work Order Title" required>
              <input className={inputClass} onChange={(event) => update("title", event.target.value)} placeholder="e.g. Hydraulic valve assembly" value={form.title} />
            </Field>
            <Field error={errors.customer} label="Customer Name" required>
              <select className={inputClass} onChange={(event) => update("customer", event.target.value)} value={form.customer}>
                <option value="">Select customer</option>
                {customers
                  .filter((customer) => customer.status === "Active" || customer.name === existingOrder?.customer)
                  .map((customer) => <option key={customer.id}>{customer.name}</option>)}
              </select>
            </Field>
            <Field label="Contact Person">
              <input className={inputClass} onChange={(event) => update("contactPerson", event.target.value)} placeholder="e.g. Jordan Lee" value={form.contactPerson} />
            </Field>
            <Field label="Description">
              <textarea className={`${inputClass} min-h-24 resize-y`} onChange={(event) => update("description", event.target.value)} placeholder="Brief overview of the customer requirement" value={form.description} />
            </Field>
          </div>
        </SectionCard>

        <SectionCard description="Capture the product, quantity, and supporting documentation." title="Job specifications">
          <div className="grid gap-5 md:grid-cols-2">
            <Field error={errors.productName} label="Product / Job Name" required>
              <input className={inputClass} onChange={(event) => update("productName", event.target.value)} placeholder="e.g. Valve body, model A" value={form.productName} />
            </Field>
            <Field error={errors.quantity} label="Ordered Quantity" required>
              <input className={inputClass} min="1" onChange={(event) => update("quantity", event.target.value)} placeholder="0" type="number" value={form.quantity} />
            </Field>
            <Field label="Unit">
              <select className={inputClass} onChange={(event) => update("unit", event.target.value)} value={form.unit}>
                {["Pieces", "Sets", "Kg", "Meters", "Panels", "Units"].map((unit) => <option key={unit}>{unit}</option>)}
              </select>
            </Field>
            <Field label="Drawing / Document attachment">
              <input
                className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700`}
                onChange={(event) => update("attachmentName", event.target.files?.[0]?.name ?? "")}
                type="file"
              />
              {form.attachmentName && <span className="mt-1 block text-xs text-slate-500">{form.attachmentName}</span>}
            </Field>
            <Field label="Job Specifications">
              <textarea className={`${inputClass} min-h-28 resize-y md:col-span-2`} onChange={(event) => update("specifications", event.target.value)} placeholder="Dimensions, materials, tolerances, or process requirements" value={form.specifications} />
            </Field>
          </div>
        </SectionCard>

        <SectionCard description="Set the production window and initial workflow state." title="Scheduling">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <Field error={errors.startDate} label="Start Date" required>
              <input className={inputClass} onChange={(event) => update("startDate", event.target.value)} type="date" value={form.startDate} />
            </Field>
            <Field error={errors.dueDate} label="Expected Delivery Date" required>
              <input className={inputClass} onChange={(event) => update("dueDate", event.target.value)} type="date" value={form.dueDate} />
            </Field>
            <Field label="Priority">
              <select className={inputClass} onChange={(event) => update("priority", event.target.value as WorkOrderPriority)} value={form.priority}>
                {["Low", "Medium", "High", "Urgent"].map((priority) => <option key={priority}>{priority}</option>)}
              </select>
            </Field>
            <Field label="Initial Status">
              <select className={inputClass} onChange={(event) => update("status", event.target.value as "Draft" | "Pending")} value={form.status}>
                <option>Draft</option>
                <option>Pending</option>
                {mode === "edit" && (
                  <>
                    <option>In Progress</option>
                    <option>On Hold</option>
                    <option>Completed</option>
                  </>
                )}
              </select>
            </Field>
          </div>
        </SectionCard>

        <SectionCard description="Assign ownership and communicate important production context." title="Department allocation">
          <div className="grid gap-5 md:grid-cols-2">
            <Field error={errors.department} label="Department" required>
              <select className={inputClass} onChange={(event) => update("department", event.target.value)} value={form.department}>
                <option value="">Select department</option>
                {workOrderDepartments.map((department) => <option key={department}>{department}</option>)}
              </select>
            </Field>
            <Field error={errors.responsibleManager} label="Responsible Manager" required>
              <input className={inputClass} onChange={(event) => update("responsibleManager", event.target.value)} placeholder="e.g. Alex Richardson" value={form.responsibleManager} />
            </Field>
            <Field label="Additional Instructions">
              <textarea className={`${inputClass} min-h-24 resize-y md:col-span-2`} onChange={(event) => update("instructions", event.target.value)} placeholder="Notes for the assigned production team" value={form.instructions} />
            </Field>
          </div>
        </SectionCard>

        <SectionCard description="Keep private context for internal management use." title="Additional details">
          <Field label="Internal Notes">
            <textarea className={`${inputClass} min-h-28 resize-y`} onChange={(event) => update("internalNotes", event.target.value)} placeholder="Internal notes, risks, or follow-up reminders" value={form.internalNotes} />
          </Field>
        </SectionCard>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
          <button className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100" onClick={onCancel} type="button">
            Cancel
          </button>
          <button className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" name="submissionStatus" type="submit" value="Draft">
            Save as Draft
          </button>
          <button className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800" name="submissionStatus" type="submit" value="Pending">
            {mode === "edit" ? "Save Changes" : "Create Work Order"}
          </button>
        </div>
      </form>
    </div>
  );
}
