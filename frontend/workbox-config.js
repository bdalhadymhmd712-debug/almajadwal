module.exports = {
  globDirectory: 'build/',
  globPatterns: ['**/*.{html,js,css,png,jpg,svg,json}'],
  swDest: 'build/service-worker.js',
  ignoreURLParametersMatching: [/^utm_/, /^fbclid$/],
};