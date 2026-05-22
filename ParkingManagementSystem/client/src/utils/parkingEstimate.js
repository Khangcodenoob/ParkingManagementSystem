/**
 * Parking fee estimate before checkout (aligns with ParkingService.CalculateFee).
 * pricingTypeRaw: "PerHour" | "PerEntry" or similar from API.
 */
export function estimateParkingFee(checkInTimeIso, unitPrice, pricingTypeRaw) {
  const checkIn = new Date(checkInTimeIso);
  const now = new Date();
  const ms = Math.max(0, now.getTime() - checkIn.getTime());
  const totalHours = ms / (1000 * 60 * 60);
  const type = String(pricingTypeRaw ?? "").toLowerCase();
  const isPerEntry = type.includes("entry") || type === "2";
  const price = Number(unitPrice ?? 0);
  if (isPerEntry) return price;
  let hours = Math.ceil(totalHours);
  if (hours < 1) hours = 1;
  return price * hours;
}

/** Human-readable elapsed time from check-in to now (Vietnamese). */
export function formatParkingDurationVi(checkInTimeIso) {
  const checkIn = new Date(checkInTimeIso);
  const now = new Date();
  const ms = Math.max(0, now.getTime() - checkIn.getTime());
  const totalMins = Math.floor(ms / (1000 * 60));
  if (totalMins < 1) return "Dưới 1 phút";
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  if (h === 0) return `${m} phút`;
  if (m === 0) return `${h} giờ`;
  return `${h} giờ ${m} phút`;
}
