/**
 * Formatting utilities and data processing for Looker KPI Card visualization.
 */

// ─── Number Formatting ─────────────────────────────────────────────────────

function formatNumber(n) {
  if (n == null || isNaN(n)) return '—';
  return n.toLocaleString('en-US');
}

function formatCurrency(n) {
  if (n == null || isNaN(n)) return '—';
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

function formatPercent(n) {
  if (n == null || isNaN(n)) return '—';
  return n.toFixed(1) + '%';
}

function formatNumberNoDecimals(n) {
  if (n == null || isNaN(n)) return '—';
  return Math.round(n).toLocaleString('en-US');
}

function formatCurrencyNoDecimals(n) {
  if (n == null || isNaN(n)) return '—';
  return Math.round(n).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

/**
 * Format a value based on the user-selected format type.
 * Falls back to Looker's rendered value if available.
 */
function formatValue(value, formatType, renderedValue) {
  if (renderedValue && formatType === 'auto') return renderedValue;
  var n = Number(value);
  switch (formatType) {
    case 'currency':   return formatCurrency(n);
    case 'currency_0': return formatCurrencyNoDecimals(n);
    case 'percent':    return formatPercent(n);
    case 'number':     return formatNumber(n);
    case 'number_0':   return formatNumberNoDecimals(n);
    case 'auto':
    default:           return renderedValue || formatNumber(n);
  }
}

// ─── Data Processing ────────────────────────────────────────────────────────

/**
 * Process Looker query data into a structure the renderer can use.
 *
 * @param {Array} data - Row array from Looker
 * @param {Object} queryResponse - Query metadata
 * @param {Object} config - Current viz config
 * @param {Object} [totalsData] - Looker totals row (from queryResponse.totals_data)
 * @returns {Object} { title, subtitle, kpis[], segments[], barMeasureIndex }
 */
function processQueryData(data, queryResponse, config, totalsData) {
  var dims = queryResponse.fields.dimension_like || [];
  var measures = queryResponse.fields.measure_like || [];

  if (dims.length === 0 || measures.length === 0) {
    return null;
  }

  var dimField = dims[0];

  // Build segment list from rows
  var segments = data.map(function (row) {
    var dimCell = row[dimField.name];
    var seg = {
      label: dimCell.rendered || dimCell.value || '(empty)',
      values: [],
      rendered: [],
    };
    measures.forEach(function (m) {
      var cell = row[m.name];
      seg.values.push(cell ? Number(cell.value) : 0);
      seg.rendered.push(cell ? (cell.rendered || String(cell.value)) : '—');
    });
    return seg;
  });

  // Compute KPI values with per-slot aggregation (sum, average, or from totals)
  var kpis = measures.map(function (m, i) {
    var slotNum = i + 1;
    var aggMode = config['kpi_' + slotNum + '_agg'] || 'sum';

    var value;
    var totalsRendered = null;

    if (aggMode === 'totals' && totalsData && totalsData[m.name]) {
      // Use Looker's pre-computed totals row (respects the measure's native aggregation)
      var totalsCell = totalsData[m.name];
      value = Number(totalsCell.value) || 0;
      totalsRendered = totalsCell.rendered || null;
    } else if (aggMode === 'average') {
      var sum = 0;
      segments.forEach(function (seg) { sum += seg.values[i] || 0; });
      value = segments.length > 0 ? sum / segments.length : 0;
    } else {
      // Default: sum
      var sum = 0;
      segments.forEach(function (seg) { sum += seg.values[i] || 0; });
      value = sum;
    }

    return {
      fieldName: m.name,
      fieldLabel: m.label_short || m.label || m.name,
      total: value,
      totalsRendered: totalsRendered,
      valueFormat: m.value_format || null,
    };
  });

  // Determine which measure drives the bar widths
  var barMeasureIdx = 0;
  if (config.bar_measure) {
    var idx = measures.findIndex(function (m) { return m.name === config.bar_measure; });
    if (idx >= 0) barMeasureIdx = idx;
  }

  // Compute bar percentages
  var barTotal = 0;
  segments.forEach(function (seg) { barTotal += seg.values[barMeasureIdx] || 0; });
  segments.forEach(function (seg) {
    seg.barValue = seg.values[barMeasureIdx] || 0;
    seg.barPct = barTotal > 0 ? (seg.barValue / barTotal) * 100 : 0;
  });

  // Sort segments by bar value descending
  segments.sort(function (a, b) { return b.barValue - a.barValue; });

  return {
    title: config.card_title || '',
    subtitle: config.card_subtitle || '',
    kpis: kpis,
    segments: segments,
    measures: measures,
    barTotal: barTotal,
  };
}

// ─── Inline Markdown ────────────────────────────────────────────────────────

/**
 * Convert a subset of inline markdown to HTML.
 * Supports: **bold**, *italic*, [links](url), `code`, ~~strikethrough~~
 * Escapes HTML entities first to prevent injection.
 */
function inlineMarkdown(text) {
  if (!text) return '';
  // Escape HTML
  var s = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  // Bold: **text** or __text__
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/__(.+?)__/g, '<strong>$1</strong>');
  // Italic: *text* or _text_
  s = s.replace(/\*(.+?)\*/g, '<em>$1</em>');
  s = s.replace(/(?<!\w)_(.+?)_(?!\w)/g, '<em>$1</em>');
  // Strikethrough: ~~text~~
  s = s.replace(/~~(.+?)~~/g, '<s>$1</s>');
  // Code: `text`
  s = s.replace(/`(.+?)`/g, '<code style="background:#f1f5f9;padding:1px 4px;border-radius:3px;font-size:11px">$1</code>');
  // Links: [text](url)
  s = s.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" style="color:#3b82f6;text-decoration:underline">$1</a>');
  // Line breaks: \n or literal \n in config string
  s = s.replace(/\\n/g, '<br>');
  s = s.replace(/\n/g, '<br>');
  return s;
}

module.exports = {
  formatNumber: formatNumber,
  formatCurrency: formatCurrency,
  formatPercent: formatPercent,
  formatValue: formatValue,
  processQueryData: processQueryData,
  inlineMarkdown: inlineMarkdown,
};
