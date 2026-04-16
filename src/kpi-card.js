/**
 * Looker Custom Visualization: KPI Card with Stacked Bar
 *
 * Entry point — registers the visualization with Looker's plugin API.
 * Renders a summary card with up to 4 configurable KPI metrics and a
 * stacked horizontal bar showing segment breakdown.
 */

var configModule = require('./config');
var helpers = require('./helpers');
var render = require('./render');

looker.plugins.visualizations.add({
  options: configModule.baseOptions,

  /**
   * Called once when the visualization is first loaded.
   * Set up the root DOM container.
   */
  create: function (element, config) {
    element.style.margin = '0';
    element.style.padding = '0';
    element.style.height = '100%';
    element.style.width = '100%';

    this.container = element.appendChild(document.createElement('div'));
    this.container.style.cssText = 'width:100%;height:100%;box-sizing:border-box';
  },

  /**
   * Called every time the query data or config changes.
   * Validates input, builds dynamic options, processes data, and renders.
   */
  updateAsync: function (data, element, config, queryResponse, details, done) {
    // ── Clear previous errors ──────────────────────────────────
    this.clearErrors();

    var dims = queryResponse.fields.dimension_like || [];
    var measures = queryResponse.fields.measure_like || [];

    // ── Validate query shape ───────────────────────────────────
    if (dims.length === 0) {
      this.addError({
        title: 'No Dimension',
        message: 'This visualization requires at least one dimension for segment labels.',
      });
      done();
      return;
    }

    if (measures.length === 0) {
      this.addError({
        title: 'No Measures',
        message: 'This visualization requires at least one measure for KPI values.',
      });
      done();
      return;
    }

    // ── Build dynamic options based on query fields ─────────────
    var measureChoices = measures.map(function (m) {
      var obj = {};
      obj[m.label_short || m.label || m.name] = m.name;
      return obj;
    });

    var dynamicOptions = {};

    // KPI measure selectors (one per slot, up to 4)
    for (var i = 1; i <= Math.min(measures.length, 4); i++) {
      dynamicOptions['kpi_' + i + '_measure'] = {
        type: 'string',
        display: 'select',
        label: 'KPI ' + i + ' Measure',
        section: 'KPIs',
        order: (i - 1) * 2 + 0.5,
        values: measureChoices,
        default: measures[i - 1] ? measures[i - 1].name : measures[0].name,
        display_size: 'half',
      };
    }

    // Bar measure selector
    dynamicOptions['bar_measure'] = {
      type: 'string',
      display: 'select',
      label: 'Bar Measure',
      section: 'Bar',
      order: 0.5,
      values: measureChoices,
      default: measures[0].name,
    };

    // Merge base + dynamic options
    var allOptions = {};
    var key;
    for (key in configModule.baseOptions) {
      allOptions[key] = configModule.baseOptions[key];
    }
    for (key in dynamicOptions) {
      allOptions[key] = dynamicOptions[key];
    }
    this.trigger('registerOptions', allOptions);

    // ── Process data ───────────────────────────────────────────
    // Pass Looker's totals row if the user enabled "Totals" on the query
    var totalsData = null;
    if (queryResponse.totals_data && queryResponse.totals_data[''] ) {
      totalsData = queryResponse.totals_data[''];
    } else if (queryResponse.totals_data) {
      totalsData = queryResponse.totals_data;
    }
    var processed = helpers.processQueryData(data, queryResponse, config, totalsData);

    if (!processed) {
      this.addError({
        title: 'Processing Error',
        message: 'Could not process query results. Check that your query has at least one dimension and one measure.',
      });
      done();
      return;
    }

    // ── Render ─────────────────────────────────────────────────
    render.renderCard(this.container, processed, config);

    done();
  },
});
