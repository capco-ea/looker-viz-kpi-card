/**
 * Looker visualization options (config panel).
 *
 * Dynamic options (measure dropdowns) are built at runtime in kpi-card.js
 * based on the query's actual measures. This file defines the static options.
 */

var DEFAULT_COLORS = [
  '#10b981', // emerald-500
  '#3b82f6', // blue-500
  '#f59e0b', // amber-500
  '#94a3b8', // slate-400
  '#f87171', // red-400
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
  '#06b6d4', // cyan-500
];

// Named palettes — includes Looker built-ins + popular options
var PALETTES = {
  custom:       null, // use individual color pickers
  default:      ['#10b981', '#3b82f6', '#f59e0b', '#94a3b8', '#f87171', '#8b5cf6', '#ec4899', '#06b6d4'],
  looker:       ['#3EB0D5', '#B1399E', '#C2DD67', '#592EC2', '#4276BE', '#72D16D', '#FFB900', '#B32F37'],
  google:       ['#4285F4', '#EA4335', '#FBBC04', '#34A853', '#FF6D01', '#46BDC6', '#7BAAF7', '#F07B72'],
  pastel:       ['#7FCDBB', '#C994C7', '#FDB863', '#80B1D3', '#FB8072', '#BEBADA', '#B3DE69', '#FCCDE5'],
  bold:         ['#E31A1C', '#1F78B4', '#33A02C', '#FF7F00', '#6A3D9A', '#B15928', '#A6CEE3', '#FB9A99'],
  earth:        ['#8C564B', '#E377C2', '#7F7F7F', '#BCBD22', '#17BECF', '#D62728', '#9467BD', '#2CA02C'],
  ocean:        ['#023858', '#045A8D', '#0570B0', '#3690C0', '#74A9CF', '#A6BDDB', '#D0D1E6', '#F1EEF6'],
  sunset:       ['#B10026', '#E31A1C', '#FC4E2A', '#FD8D3C', '#FEB24C', '#FED976', '#FFEDA0', '#FFFFCC'],
  forest:       ['#00441B', '#006D2C', '#238B45', '#41AB5D', '#74C476', '#A1D99B', '#C7E9C0', '#E5F5E0'],
  corporate:    ['#2C3E50', '#2980B9', '#27AE60', '#F39C12', '#E74C3C', '#9B59B6', '#1ABC9C', '#95A5A6'],
  tableau10:    ['#4E79A7', '#F28E2B', '#E15759', '#76B7B2', '#59A14F', '#EDC948', '#B07AA1', '#FF9DA7'],
  colorblind:   ['#0072B2', '#E69F00', '#009E73', '#CC79A7', '#56B4E9', '#D55E00', '#F0E442', '#000000'],
};

var baseOptions = {
  // ── Labels ──────────────────────────────────────────────────
  card_title: {
    type: 'string',
    display: 'text',
    label: 'Card Title',
    placeholder: 'Auto from query',
    section: 'Labels',
    order: 1,
  },
  card_subtitle: {
    type: 'string',
    display: 'text',
    label: 'Subtitle',
    placeholder: 'e.g. Jan 1 – Apr 8, 2026',
    section: 'Labels',
    order: 2,
  },

  // ── Font Sizes ──────────────────────────────────────────────
  font_title: {
    type: 'number',
    display: 'range',
    label: 'Title Size (px)',
    section: 'Font Sizes',
    order: 1,
    default: 16,
    min: 10,
    max: 32,
  },
  font_subtitle: {
    type: 'number',
    display: 'range',
    label: 'Subtitle Size (px)',
    section: 'Font Sizes',
    order: 2,
    default: 12,
    min: 8,
    max: 24,
  },
  font_kpi_label: {
    type: 'number',
    display: 'range',
    label: 'KPI Label Size (px)',
    section: 'Font Sizes',
    order: 3,
    default: 12,
    min: 8,
    max: 20,
  },
  font_kpi_value: {
    type: 'number',
    display: 'range',
    label: 'KPI Value Size (px)',
    section: 'Font Sizes',
    order: 4,
    default: 18,
    min: 12,
    max: 40,
  },
  font_footer: {
    type: 'number',
    display: 'range',
    label: 'Footer Text Size (px)',
    section: 'Font Sizes',
    order: 5,
    default: 12,
    min: 8,
    max: 20,
  },

  // ── KPI Slots ───────────────────────────────────────────────
  // KPI measure assignments are built dynamically in kpi-card.js

  kpi_1_label: { type: 'string', display: 'text', label: 'KPI 1 Label', section: 'KPIs', order: 1, placeholder: 'Auto' },
  kpi_1_format: { type: 'string', display: 'select', label: 'KPI 1 Format', section: 'KPIs', order: 2, values: [{ 'Auto': 'auto' }, { 'Number': 'number' }, { 'Number (no decimals)': 'number_0' }, { 'Currency': 'currency' }, { 'Currency (no decimals)': 'currency_0' }, { 'Percent': 'percent' }], default: 'auto', display_size: 'half' },
  kpi_1_agg: { type: 'string', display: 'select', label: 'KPI 1 Aggregation', section: 'KPIs', order: 2.5, values: [{ 'Sum': 'sum' }, { 'Average': 'average' }, { 'From Totals Row': 'totals' }], default: 'sum', display_size: 'half' },
  kpi_2_label: { type: 'string', display: 'text', label: 'KPI 2 Label', section: 'KPIs', order: 3, placeholder: 'Auto' },
  kpi_2_format: { type: 'string', display: 'select', label: 'KPI 2 Format', section: 'KPIs', order: 4, values: [{ 'Auto': 'auto' }, { 'Number': 'number' }, { 'Number (no decimals)': 'number_0' }, { 'Currency': 'currency' }, { 'Currency (no decimals)': 'currency_0' }, { 'Percent': 'percent' }], default: 'auto', display_size: 'half' },
  kpi_2_agg: { type: 'string', display: 'select', label: 'KPI 2 Aggregation', section: 'KPIs', order: 4.5, values: [{ 'Sum': 'sum' }, { 'Average': 'average' }, { 'From Totals Row': 'totals' }], default: 'sum', display_size: 'half' },
  kpi_3_label: { type: 'string', display: 'text', label: 'KPI 3 Label', section: 'KPIs', order: 5, placeholder: 'Auto' },
  kpi_3_format: { type: 'string', display: 'select', label: 'KPI 3 Format', section: 'KPIs', order: 6, values: [{ 'Auto': 'auto' }, { 'Number': 'number' }, { 'Number (no decimals)': 'number_0' }, { 'Currency': 'currency' }, { 'Currency (no decimals)': 'currency_0' }, { 'Percent': 'percent' }], default: 'auto', display_size: 'half' },
  kpi_3_agg: { type: 'string', display: 'select', label: 'KPI 3 Aggregation', section: 'KPIs', order: 6.5, values: [{ 'Sum': 'sum' }, { 'Average': 'average' }, { 'From Totals Row': 'totals' }], default: 'sum', display_size: 'half' },
  kpi_4_label: { type: 'string', display: 'text', label: 'KPI 4 Label', section: 'KPIs', order: 7, placeholder: 'Auto' },
  kpi_4_format: { type: 'string', display: 'select', label: 'KPI 4 Format', section: 'KPIs', order: 8, values: [{ 'Auto': 'auto' }, { 'Number': 'number' }, { 'Number (no decimals)': 'number_0' }, { 'Currency': 'currency' }, { 'Currency (no decimals)': 'currency_0' }, { 'Percent': 'percent' }], default: 'auto', display_size: 'half' },
  kpi_4_agg: { type: 'string', display: 'select', label: 'KPI 4 Aggregation', section: 'KPIs', order: 8.5, values: [{ 'Sum': 'sum' }, { 'Average': 'average' }, { 'From Totals Row': 'totals' }], default: 'sum', display_size: 'half' },

  // ── Bar ─────────────────────────────────────────────────────
  show_bar: {
    type: 'boolean',
    label: 'Show Stacked Bar',
    section: 'Bar',
    order: 1,
    default: true,
  },
  bar_footer_text: {
    type: 'string',
    display: 'text',
    label: 'Footer Text',
    placeholder: 'Auto (shows top segment) or leave blank to hide',
    section: 'Bar',
    order: 2,
    default: true,
  },
  bar_label_min_pct: {
    type: 'number',
    display: 'range',
    label: 'Min % to Show Label',
    section: 'Bar',
    order: 3,
    default: 15,
    min: 0,
    max: 50,
  },

  // ── Colors ──────────────────────────────────────────────────
  color_palette: {
    type: 'string',
    display: 'select',
    label: 'Color Palette',
    section: 'Colors',
    order: 0,
    values: [
      { 'Default': 'default' },
      { 'Looker Classic': 'looker' },
      { 'Google': 'google' },
      { 'Tableau 10': 'tableau10' },
      { 'Bold': 'bold' },
      { 'Pastel': 'pastel' },
      { 'Corporate': 'corporate' },
      { 'Earth Tones': 'earth' },
      { 'Ocean': 'ocean' },
      { 'Sunset': 'sunset' },
      { 'Forest': 'forest' },
      { 'Colorblind Safe': 'colorblind' },
      { 'Custom': 'custom' },
    ],
    default: 'default',
  },
  color_1: { type: 'string', display: 'color', label: 'Custom 1', section: 'Colors', order: 1, default: DEFAULT_COLORS[0] },
  color_2: { type: 'string', display: 'color', label: 'Custom 2', section: 'Colors', order: 2, default: DEFAULT_COLORS[1] },
  color_3: { type: 'string', display: 'color', label: 'Custom 3', section: 'Colors', order: 3, default: DEFAULT_COLORS[2] },
  color_4: { type: 'string', display: 'color', label: 'Custom 4', section: 'Colors', order: 4, default: DEFAULT_COLORS[3] },
  color_5: { type: 'string', display: 'color', label: 'Custom 5', section: 'Colors', order: 5, default: DEFAULT_COLORS[4] },
};

module.exports = {
  baseOptions: baseOptions,
  DEFAULT_COLORS: DEFAULT_COLORS,
  PALETTES: PALETTES,
};
