
import { useMemo, useState } from "react";
import type { Customer, CustomerStatus } from "../../types/customer";
import { useManagementData } from "../../state/ManagementDataContext";

const CustomersPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<string>();
  const [viewingCustomerId, setViewingCustomerId] = useState<string>();
  const [form, setForm] = useState<CustomerForm>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerForm, string>>>({});
  const [feedback, setFeedback] = useState("");
  const [pendingAction, setPendingAction] = useState<{ type: "delete" | "deactivate"; customer: Customer }>();
  const { workOrders, customers, setCustomers } = useManagementData();

  const updateForm = <K extends keyof CustomerForm>(field: K, value: CustomerForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFeedback("");
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCustomerId(undefined);
    setForm(emptyForm);
    setErrors({});
  };

  const confirmCustomerAction = () => {
    if (!pendingAction) return;
    const { type, customer } = pendingAction;
    if (type === "delete") {
      setCustomers((current) => current.filter((item) => item.id !== customer.id));
      if (viewingCustomerId === customer.id) setViewingCustomerId(undefined);
      if (editingCustomerId === customer.id) closeModal();
      setFeedback(`${customer.name} was deleted successfully.`);
    } else {
      const now = new Date().toISOString().slice(0, 10);
      setCustomers((current) => current.map((item) => item.id === customer.id ? { ...item, status: "Inactive", updatedAt: now } : item));
      setFeedback(`${customer.name} was deactivated successfully.`);
    }
    setPendingAction(undefined);
  };

  const requestCustomerAction = (customer: Customer) => {
    const isReferenced = workOrders.some((order) => order.customer.trim().toLowerCase() === customer.name.trim().toLowerCase());
    if (customer.status === "Inactive") {
      setFeedback(`${customer.name} is already inactive.`);
      return;
    }
    setPendingAction({ type: isReferenced ? "deactivate" : "delete", customer });
  };

  const openEdit = (customer: Customer) => {
    setViewingCustomerId(undefined);
    setEditingCustomerId(customer.id);
    setForm({
      name: customer.name,
      contactPerson: customer.contactPerson,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      state: customer.state,
      pincode: customer.pincode,
      gstNumber: customer.gstNumber ?? "",
      status: customer.status,
    });
    setErrors({});
    setFeedback("");
    setIsModalOpen(true);
  };

  const submitCustomer = () => {
    const nextErrors: Partial<Record<keyof CustomerForm, string>> = {};
    (Object.keys(form) as (keyof CustomerForm)[]).forEach((field) => {
      if (field !== "gstNumber" && !form[field].trim()) nextErrors[field] = "Required";
    });
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = "Enter a valid email.";
    if (form.phone && !/^[+]?[\d\s()-]{7,20}$/.test(form.phone)) nextErrors.phone = "Enter a valid phone number.";
    if (customers.some((customer) => customer.id !== editingCustomerId && customer.name.trim().toLowerCase() === form.name.trim().toLowerCase())) {
      nextErrors.name = "A customer with this name already exists.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFeedback("");
      return;
    }
    const now = new Date().toISOString().slice(0, 10);
    if (editingCustomerId) {
      setCustomers((current) => current.map((customer) => customer.id === editingCustomerId
        ? { ...customer, ...form, updatedAt: now }
        : customer));
    } else {
      const nextId = `CUS-${String(Math.max(0, ...customers.map((customer) => Number(customer.id.replace("CUS-", "")))) + 1).padStart(3, "0")}`;
      setCustomers((current) => [...current, { ...form, id: nextId, createdAt: now, updatedAt: now }]);
    }
    setFeedback(editingCustomerId ? "Customer updated successfully." : "Customer added successfully.");
    setIsModalOpen(false);
    setEditingCustomerId(undefined);
    setForm(emptyForm);
    setErrors({});
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const matchesSearch =
        customer.name.toLowerCase().includes(search.toLowerCase()) ||
        customer.id.toLowerCase().includes(search.toLowerCase()) ||
        customer.contactPerson.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || customer.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [customers, search, statusFilter]);

  const activeCount = customers.filter(
    (customer) => customer.status === "Active"
  ).length;

  const inactiveCount = customers.filter(
    (customer) => customer.status === "Inactive"
  ).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Customer Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage customer profiles and business relationships.
          </p>
        </div>

        <button
          type="button"
          className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          onClick={() => { setFeedback(""); setEditingCustomerId(undefined); setForm(emptyForm); setErrors({}); setIsModalOpen(true); }}
        >
          + Add Customer
        </button>
      </div>
      {feedback && (
        <p className="rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {feedback}
        </p>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard label="Total Customers" value={customers.length} />
        <SummaryCard label="Active Customers" value={activeCount} />
        <SummaryCard label="Inactive Customers" value={inactiveCount} />
      </div>

      {/* Customer Directory */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Customer Directory
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredCustomers.length} customers found
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="search"
              placeholder="Search customers..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Contact Person</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-900">
                      {customer.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {customer.id}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-slate-700">
                    {customer.contactPerson}
                  </td>

                  <td className="px-5 py-4 text-slate-700">
                    {customer.phone}
                  </td>

                  <td className="px-5 py-4 text-slate-700">
                    {customer.city}, {customer.state}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={customer.status} />
                  </td>

                  <td className="px-5 py-4">
                    <button
                      className="font-medium text-blue-700 hover:text-blue-900"
                      onClick={() => {
                        openEdit(customer);
                      }}
                      type="button"
                    >
                      Edit
                    </button>
                    <button
                      className="ml-4 font-medium text-slate-600 hover:text-slate-900"
                      onClick={() => setViewingCustomerId(customer.id)}
                      type="button"
                    >
                      View
                    </button>
                    <button
                      className="ml-4 font-medium text-rose-700 hover:text-rose-900"
                      onClick={() => requestCustomerAction(customer)}
                      type="button"
                    >
                      {customer.status === "Inactive" ? "Inactive" : workOrders.some((order) => order.customer.trim().toLowerCase() === customer.name.trim().toLowerCase()) ? "Deactivate" : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}

              {filteredCustomers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    No customers found. Try changing your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="dialog" aria-modal="true" aria-labelledby="add-customer-title">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div><h2 id="add-customer-title" className="text-xl font-bold text-slate-900">{editingCustomerId ? "Edit Customer" : "Add Customer"}</h2><p className="mt-1 text-sm text-slate-500">{editingCustomerId ? "Update this customer profile." : "Create a customer profile for future work orders."}</p></div>
              <button className="text-2xl leading-none text-slate-400 hover:text-slate-700" onClick={closeModal} type="button" aria-label="Close">×</button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {([
                ["name", "Company Name", true], ["contactPerson", "Contact Person", true], ["email", "Email", true],
                ["phone", "Phone", true], ["address", "Address", true], ["city", "City", true],
                ["state", "State", true], ["pincode", "Pincode", true], ["gstNumber", "GST Number", false],
              ] as [keyof CustomerForm, string, boolean][]).map(([field, label, required]) => (
                <label className={field === "address" ? "sm:col-span-2 text-sm font-medium text-slate-700" : "text-sm font-medium text-slate-700"} key={field}>
                  {label}{required && " *"}
                  <input className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-slate-500 ${errors[field] ? "border-rose-400" : "border-slate-300"}`} onChange={(event) => updateForm(field, event.target.value)} value={form[field]} />
                  {errors[field] && <span className="mt-1 block text-xs text-rose-600">{errors[field]}</span>}
                </label>
              ))}
              <label className="text-sm font-medium text-slate-700">Status
                <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" onChange={(event) => updateForm("status", event.target.value as CustomerForm["status"])} value={form.status}><option>Active</option><option>Inactive</option></select>
              </label>
            </div>
            {feedback && <p className="mt-4 text-sm text-emerald-700">{feedback}</p>}
            <div className="mt-6 flex justify-end gap-3"><button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700" onClick={closeModal} type="button">Cancel</button><button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white" onClick={submitCustomer} type="button">{editingCustomerId ? "Save Changes" : "Save Customer"}</button></div>
          </div>
        </div>
      )}
      {viewingCustomerId && (() => {
        const customer = customers.find((item) => item.id === viewingCustomerId);
        if (!customer) return null;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="dialog" aria-modal="true" aria-labelledby="customer-details-title">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-blue-700">{customer.id}</p>
                  <h2 id="customer-details-title" className="mt-1 text-xl font-bold text-slate-900">{customer.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">Customer details</p>
                </div>
                <button className="text-2xl leading-none text-slate-400 hover:text-slate-700" onClick={() => setViewingCustomerId(undefined)} type="button" aria-label="Close">×</button>
              </div>
              <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                <DetailItem label="Company Name" value={customer.name} />
                <DetailItem label="Customer ID" value={customer.id} />
                <DetailItem label="Contact Person" value={customer.contactPerson} />
                <DetailItem label="Email" value={customer.email} />
                <DetailItem label="Phone" value={customer.phone} />
                <DetailItem label="Status" value={customer.status} />
                <DetailItem label="Full Address" value={`${customer.address}, ${customer.city}, ${customer.state} - ${customer.pincode}`} />
                <DetailItem label="GST Number" value={customer.gstNumber || "Not provided"} />
                <DetailItem label="Created Date" value={customer.createdAt} />
                <DetailItem label="Last Updated Date" value={customer.updatedAt} />
              </dl>
              <div className="mt-6 flex justify-end gap-3">
                <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700" onClick={() => setViewingCustomerId(undefined)} type="button">Close</button>
                <button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white" onClick={() => openEdit(customer)} type="button">Edit Customer</button>
              </div>
            </div>
          </div>
        );
      })()}
      {pendingAction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4" role="dialog" aria-modal="true" aria-labelledby="customer-action-title">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="customer-action-title" className="text-xl font-bold text-slate-900">
              {pendingAction.type === "delete" ? "Delete customer?" : "Deactivate customer?"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {pendingAction.type === "delete"
                ? `This permanently deletes ${pendingAction.customer.name}. This action cannot be undone.`
                : `${pendingAction.customer.name} is linked to existing Work Orders. It will be deactivated to preserve historical records.`}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700" onClick={() => setPendingAction(undefined)} type="button">Cancel</button>
              <button className="rounded-lg bg-rose-700 px-4 py-2 text-sm font-medium text-white" onClick={confirmCustomerAction} type="button">{pendingAction.type === "delete" ? "Delete" : "Deactivate"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

type CustomerForm = Omit<Customer, "id" | "createdAt" | "updatedAt"> & { gstNumber: string };

const emptyForm: CustomerForm = {
  name: "", contactPerson: "", email: "", phone: "", address: "", city: "", state: "", pincode: "", gstNumber: "", status: "Active",
};

const DetailItem = ({ label, value }: { label: string; value: string }) => (
  <div>
    <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
    <dd className="mt-1 break-words text-sm font-semibold text-slate-800">{value}</dd>
  </div>
);

const SummaryCard = ({
  label,
  value,
}: {
  label: string;
  value: number;
}) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5">
    <p className="text-sm text-slate-500">{label}</p>
    <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
  </div>
);

const StatusBadge = ({ status }: { status: CustomerStatus }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
      status === "Active"
        ? "bg-emerald-50 text-emerald-700"
        : "bg-slate-100 text-slate-600"
    }`}
  >
    {status}
  </span>
);

export default CustomersPage;
