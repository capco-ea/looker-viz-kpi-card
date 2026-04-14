const path = require('path');

module.exports = {
  entry: './src/kpi-card.js',
  output: {
    filename: 'kpi-card.js',
    path: path.resolve(__dirname),
    library: 'KpiCardViz',
    libraryTarget: 'umd',
  },
};
