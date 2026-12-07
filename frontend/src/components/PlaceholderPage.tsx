import type { IconName } from "../data/navigation";
import { Icon } from "./Icon";

type PlaceholderPageProps = {
  activePage: string;
  icon: IconName;
  onBack: () => void;
};

export function PlaceholderPage({
  activePage,
  icon,
  onBack,
}: PlaceholderPageProps) {
  return (
    <div className="placeholder-page">
      <div className="placeholder-icon">
        <Icon name={icon} size={28} />
      </div>
      <span className="placeholder-eyebrow">WORKFORGE WORKSPACE</span>
      <h1>{activePage}</h1>
      <p>
        This section is part of the planned WorkForge management application.
        Its functionality will be implemented in a later development phase.
      </p>
      <button className="primary-button" onClick={onBack}>
        <Icon name="dashboard" size={17} /> Back to dashboard
      </button>
    </div>
  );
}
