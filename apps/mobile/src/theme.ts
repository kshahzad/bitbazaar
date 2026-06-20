export const theme = {
  colors: {
    brand: "#7c3aed",
    brandDark: "#5b21b6",
    brandLight: "#ede9fe",
    accent: "#f59e0b",
    bg: "#f8fafc",
    card: "#ffffff",
    ink: "#0f172a",
    sub: "#64748b",
    line: "#e2e8f0",
    green: "#059669",
    greenBg: "#ecfdf5",
    amberBg: "#fffbeb",
    amberInk: "#b45309",
  },
  radius: 16,
  space: (n: number) => n * 4,
};

export function money(n: number, currency = "PKR") {
  const symbol = currency === "PKR" ? "Rs " : currency === "USD" ? "$" : currency + " ";
  return `${symbol}${Math.round(n).toLocaleString("en-US")}`;
}
