import path from 'node:path';
import {fileURLToPath} from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig, loadEnv, type Plugin} from 'vite';
import {handleNeonApiRequest} from './server/neonApi.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function neonApiDevPlugin(): Plugin {
  return {
    name: 'neon-api-dev-middleware',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          next();
          return;
        }
        handleNeonApiRequest(req, res)
          .then((handled) => {
            if (!handled) next();
          })
          .catch(next);
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          next();
          return;
        }
        handleNeonApiRequest(req, res)
          .then((handled) => {
            if (!handled) next();
          })
          .catch(next);
      });
    },
  };
}

export default defineConfig(({mode}) => {
  // Load server-only env vars (DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, etc.)
  // into process.env without ever exposing them to client bundles
  const env = loadEnv(mode, __dirname, '');
  for (const key of ['DATABASE_URL', 'ADMIN_EMAIL', 'ADMIN_PASSWORD', 'ADMIN_SESSION_SECRET']) {
    if (env[key] && !process.env[key]) {
      process.env[key] = env[key];
    }
  }

  return {
    plugins: [react(), tailwindcss(), neonApiDevPlugin()],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: 'localhost',
    },
  };
});
