const appConfig = require('../metro.config.js');

module.exports = {
  ...appConfig,
  transformer: {
    minifierPath: 'metro-minify-esbuild',
  },
};
