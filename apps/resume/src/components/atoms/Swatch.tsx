import { Check } from "lucide-react";

interface SwatchProps {
  colors: [string, string, string];
  isActive: boolean;
  label: string;
  onClick: () => void;
}

/** Small rounded color chip button used for palette selection. */
function Swatch({ colors, isActive, label, onClick }: SwatchProps) {
  return (
    <button
      aria-label={label}
      aria-pressed={isActive}
      className={`swatch${isActive ? " swatch--active" : ""}`}
      onClick={onClick}
      title={label}
      type="button"
    >
      <span aria-hidden="true" className="swatch__segments">
        <span className="swatch__segment" style={{ backgroundColor: colors[0] }} />
        <span className="swatch__segment" style={{ backgroundColor: colors[1] }} />
        <span className="swatch__segment" style={{ backgroundColor: colors[2] }} />
      </span>
      {isActive ? (
        <span className="swatch__check">
          <Check aria-hidden="true" className="icon icon--xs" />
        </span>
      ) : null}
    </button>
  );
}

export default Swatch;
