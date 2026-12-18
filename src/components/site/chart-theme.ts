/** Shared ECharts styling so every chart matches the page. */
export const chartColors = {
  signal: "#a6f28b",
  blue: "#8ab4ff",
  amber: "#f5c76b",
  coral: "#ff9e8a",
  violet: "#c9a7ff",
  teal: "#6fdccf",
  grid: "#24242b",
  axis: "#6b6b76",
  text: "#9b9ba6",
  surface: "#111114",
};

export const categorical = [
  chartColors.signal,
  chartColors.blue,
  chartColors.amber,
  chartColors.violet,
  chartColors.coral,
  chartColors.teal,
];

export const tooltipBase = {
  backgroundColor: "#16161b",
  borderColor: "#2e2e36",
  borderWidth: 1,
  padding: [8, 12],
  textStyle: {
    color: "#ececef",
    fontFamily: "var(--font-jetbrains), ui-monospace, monospace",
    fontSize: 12,
  },
  extraCssText: "border-radius:8px;box-shadow:0 12px 30px -12px rgba(0,0,0,.8);",
};
