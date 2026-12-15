interface SwatchProps {
  colors: [string, string, string];
  isActive: boolean;
  label: string;
  onClick: () => void;
}

/** Pill of three color dots used for palette selection. */
function Swatch({ colors, isActive, label, onClick }: SwatchProps) {
  return (
    <button
      aria-label={label}
      aria-pressed={isActive}
      className={`swatch${isActive ? " swatch--active" : ""}`}
      data-tooltip={label}
      onClick={onClick}
      type="button"
    >
      <span aria-hidden="true" className="swatch__segments">
        <span className="swatch__segment" style={{ backgroundColor: colors[0] }} />
        <span className="swatch__segment" style={{ backgroundColor: colors[1] }} />
        <span className="swatch__segment" style={{ backgroundColor: colors[2] }} />
      </span>
    </button>
  );
}

export default Swatch;
