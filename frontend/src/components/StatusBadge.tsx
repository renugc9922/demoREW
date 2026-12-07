export function StatusBadge({ status }: { status: string }) {
  const className =
    status === "Completed"
      ? "status status-completed"
      : status === "In progress"
        ? "status status-progress"
        : "status status-pending";

  return <span className={className}>{status}</span>;
}
