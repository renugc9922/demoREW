import { CreateWorkOrderPage } from "./CreateWorkOrderPage";
import type { WorkOrder } from "../../types/workOrder";
import type { Customer } from "../../types/customer";

type EditWorkOrderPageProps = {
  order: WorkOrder;
  onCancel: () => void;
  onSaved: (order: WorkOrder) => void;
  customers: Customer[];
};

export function EditWorkOrderPage({
  order,
  onCancel,
  onSaved,
  customers,
}: EditWorkOrderPageProps) {
  return (
    <CreateWorkOrderPage
      existingOrder={order}
      mode="edit"
      onCancel={onCancel}
      onCreated={() => undefined}
      onSaved={onSaved}
      customers={customers}
    />
  );
}
