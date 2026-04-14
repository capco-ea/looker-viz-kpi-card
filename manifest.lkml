project_name: "viz-kpi-card"

constant: VIS_LABEL {
  value: "KPI Card"
  export: override_optional
}

constant: VIS_ID {
  value: "kpi-card-custom"
  export: override_optional
}

visualization: {
  id: "@{VIS_ID}"
  url: "https://trulytribal.github.io/looker-viz-kpi-card/kpi-card.js"
  label: "@{VIS_LABEL}"
}
