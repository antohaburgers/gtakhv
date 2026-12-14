// Branch Pages uses release.js. Vite dev and production builds consume the sources.
export default {
  plugins: [{
    name: 'source-entry',
    transformIndexHtml: {
      order: 'pre',
      handler(html) { return html.replace('./release.js','./main.js') }
    }
  }]
}
