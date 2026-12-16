const rentalCurrency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Rental amounts in integer paise. Zero is shown as ₹0. */
export const rupees = (minor: number | null | undefined) =>
  minor === null || minor === undefined ? "–" : rentalCurrency.format(minor / 100);
