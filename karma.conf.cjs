module.exports = function (config) {
  config.set({
    frameworks: ['jasmine', 'webpack'],
    files: [
      { pattern: 'tests/**/*.spec.jsx', watched: false },
      { pattern: 'public/img/**', included: false, watched: false }
    ],
    proxies: { '/img/': '/base/public/img/' },
    preprocessors: { 'tests/**/*.spec.jsx': ['webpack'] },
    webpack: {
      mode: 'development',
      module: { rules: [{ test: /\.jsx?$/, exclude: /node_modules/, use: { loader: 'babel-loader', options: { envName: 'test' } } }] },
      resolve: { extensions: ['.js', '.jsx'] }
    },
    reporters: ['progress', 'coverage'],
    coverageReporter: { dir: 'coverage', reporters: [{ type: 'text-summary' }, { type: 'html' }] },
    browsers: ['ChromeHeadlessNoSandbox'],
    customLaunchers: { ChromeHeadlessNoSandbox: { base: 'ChromeHeadless', flags: ['--no-sandbox', '--disable-dev-shm-usage'] } },
    singleRun: false,
    restartOnFileChange: false
  });
};
