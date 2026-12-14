import { useTranslation } from "react-i18next";
import SpinnerIcon from "@/assets/icons/spinner.svg?react";

interface SpinnerProps {
  size?: number;
}

/** Animated SVG loading spinner with configurable size. */
function Spinner({ size = 32 }: SpinnerProps) {
  const { t } = useTranslation();
  return (
    <SpinnerIcon
      aria-label={t("loadingLabel")}
      className="spinner"
      height={size}
      role="img"
      width={size}
    />
  );
}

export default Spinner;
