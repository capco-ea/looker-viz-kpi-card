/**
 * DOM rendering for the KPI Card visualization.
 * Vanilla JS — no framework dependencies. Inline styles match the
 * Offer Wall Analyzer card design (white card, 2x2 KPI grid, stacked bar).
 */

var helpers = require('./helpers');
var configModule = require('./config');

// ─── Style Constants ────────────────────────────────────────────────────────

var FONT_FAMILY = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
var MONO_FONT = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace';

var COLORS = {
  card_bg: '#ffffff',
  card_border: '#e5e7eb',
  card_shadow: '0 1px 3px 0 rgba(0,0,0,0.04), 0 1px 2px -1px rgba(0,0,0,0.04)',
  text_primary: '#0a0a0a',
  text_muted: '#737373',
  bar_radius: '6px',
};

// ─── Render Functions ───────────────────────────────────────────────────────

/**
 * Render the full KPI card into the given container element.
 */
function renderCard(container, processed, config) {
  container.innerHTML = '';

  var card = document.createElement('div');
  card.style.cssText = [
    'font-family:' + FONT_FAMILY,
    'background:' + COLORS.card_bg,
    'border:none',
    'border-radius:0',
    'box-shadow:none',
    'padding:16px 24px',
    'box-sizing:border-box',
    'width:100%',
    'height:100%',
    'display:flex',
    'flex-direction:column',
    'gap:16px',
    'overflow:hidden',
    'margin:0',
  ].join(';');

  // Title + Subtitle
  if (processed.title || processed.subtitle) {
    var header = document.createElement('div');
    if (processed.title) {
      var title = document.createElement('div');
      title.textContent = processed.title;
      var titleSize = (config.font_title || 16) + 'px';
      title.style.cssText = 'font-size:' + titleSize + ';font-weight:600;color:' + COLORS.text_primary + ';line-height:1.2';
      header.appendChild(title);
    }
    if (processed.subtitle) {
      var subtitle = document.createElement('div');
      var subtitleSize = (config.font_subtitle || 12) + 'px';
      subtitle.innerHTML = helpers.inlineMarkdown(processed.subtitle);
      subtitle.style.cssText = 'font-size:' + subtitleSize + ';color:' + COLORS.text_muted + ';margin-top:2px;line-height:1.4';
      header.appendChild(subtitle);
    }
    card.appendChild(header);
  }

  // KPI Grid (2x2)
  var kpiGrid = renderKpiGrid(processed, config);
  card.appendChild(kpiGrid);

  // Stacked Bar
  if (config.show_bar !== false && processed.segments.length > 0 && processed.barTotal > 0) {
    var barSection = renderBarSection(processed, config);
    card.appendChild(barSection);
  }

  container.appendChild(card);
}

/**
 * Render 2x2 grid of KPI values.
 */
function renderKpiGrid(processed, config) {
  var grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:12px';

  var measures = processed.measures || [];
  var maxSlots = Math.min(measures.length, 4);

  for (var i = 0; i < maxSlots; i++) {
    var slotNum = i + 1;
    var measureName = config['kpi_' + slotNum + '_measure'];
    var kpiData = null;

    // Find the matching KPI data
    if (measureName) {
      kpiData = processed.kpis.find(function (k) { return k.fieldName === measureName; });
    }
    // Fallback: use the i-th measure
    if (!kpiData && i < processed.kpis.length) {
      kpiData = processed.kpis[i];
    }
    if (!kpiData) continue;

    var label = config['kpi_' + slotNum + '_label'] || kpiData.fieldLabel;
    var formatType = config['kpi_' + slotNum + '_format'] || 'auto';

    // Use Looker's totals-row rendered value when available (from "From Totals Row" agg mode)
    var renderedTotal = kpiData.totalsRendered || null;

    var formattedValue = helpers.formatValue(kpiData.total, formatType, renderedTotal);

    var cell = document.createElement('div');

    var kpiLabelSize = (config.font_kpi_label || 12) + 'px';
    var kpiValueSize = (config.font_kpi_value || 18) + 'px';

    var labelEl = document.createElement('div');
    labelEl.textContent = label;
    labelEl.style.cssText = 'font-size:' + kpiLabelSize + ';color:' + COLORS.text_muted + ';margin-bottom:2px';
    cell.appendChild(labelEl);

    var valueEl = document.createElement('div');
    valueEl.textContent = formattedValue;
    valueEl.style.cssText = 'font-size:' + kpiValueSize + ';font-weight:600;color:' + COLORS.text_primary + ';font-family:' + FONT_FAMILY;
    cell.appendChild(valueEl);

    grid.appendChild(cell);
  }

  return grid;
}

/**
 * Render stacked horizontal bar + top segment label.
 */
function renderBarSection(processed, config) {
  var section = document.createElement('div');
  var minPct = config.bar_label_min_pct != null ? config.bar_label_min_pct : 15;

  // Resolve colors: palette selection wins, unless "custom" is chosen
  var paletteName = config.color_palette || 'default';
  var palette = configModule.PALETTES[paletteName];
  var segColors = [];
  if (palette) {
    segColors = palette.slice();
  } else {
    // Custom mode — use individual color pickers
    for (var c = 1; c <= 8; c++) {
      segColors.push(config['color_' + c] || configModule.DEFAULT_COLORS[c - 1] || '#94a3b8');
    }
  }

  // Bar container
  var bar = document.createElement('div');
  bar.style.cssText = [
    'display:flex',
    'border-radius:' + COLORS.bar_radius,
    'overflow:hidden',
    'height:20px',
  ].join(';');

  processed.segments.forEach(function (seg, i) {
    if (seg.barPct < 0.5) return;

    var segEl = document.createElement('div');
    segEl.style.cssText = [
      'width:' + seg.barPct + '%',
      'background:' + (segColors[i] || '#94a3b8'),
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'color:#fff',
      'font-size:10px',
      'font-weight:500',
      'white-space:nowrap',
      'overflow:hidden',
      'transition:width 0.3s ease',
    ].join(';');
    segEl.title = seg.label + ': ' + helpers.formatPercent(seg.barPct);

    if (seg.barPct >= minPct) {
      segEl.textContent = seg.label;
    }

    bar.appendChild(segEl);
  });

  section.appendChild(bar);

  // Footer text below bar
  // If bar_footer_text is set, use that exact string. If unset, auto-generate from top segment.
  // If explicitly empty string (user cleared it), hide entirely.
  var footerText = config.bar_footer_text;
  if (footerText === undefined || footerText === null) {
    // Auto mode: show top segment
    if (processed.segments.length > 0) {
      var top = processed.segments[0];
      footerText = 'Top: ' + top.label + ' \u2014 ' + helpers.formatPercent(top.barPct) + ' of total';
    }
  }
  if (footerText) {
    var footerEl = document.createElement('div');
    footerEl.innerHTML = helpers.inlineMarkdown(footerText);
    var footerSize = (config.font_footer || 12) + 'px';
    footerEl.style.cssText = 'font-size:' + footerSize + ';color:' + COLORS.text_muted + ';margin-top:6px;line-height:1.4';
    section.appendChild(footerEl);
  }

  return section;
}

module.exports = {
  renderCard: renderCard,
};
