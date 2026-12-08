import { defineConfig } from 'astro/config';

// Match the published .html URLs in development while Astro routes use extensionless names.
const publishedPage = /\/(?:index|directory|collections|request|backup|contribute|progress|about|privacy|404)\.html(?=\?|$)/;

export default defineConfig({
  output: 'static',
  base: process.env.MANY_DOORS_BASE || '/',
  build: { format: 'preserve' },
  server: { host: '127.0.0.1', port: 8000 },
  vite: {
    plugins: [{
      name: 'many-doors-published-urls',
      configureServer(server) {
        server.middlewares.use((request, _response, next) => {
          request.url = request.url?.replace(publishedPage, match => match === '/index.html' ? '/' : match.slice(0, -5));
          next();
        });
      },
    }],
  },
});
