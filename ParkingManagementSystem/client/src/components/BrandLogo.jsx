import { APP_NAME } from "../brand";

/**
 * Brand mark (SVG in public/logo.svg). Pair with visible text for accessibility.
 */
const BrandLogo = ({ className = "h-8 w-8", decorative = false }) => (
  <img
    src="/logo.svg"
    alt={decorative ? "" : APP_NAME}
    className={`shrink-0 ${className}`}
    {...(decorative ? { "aria-hidden": true } : {})}
  />
);

export default BrandLogo;
