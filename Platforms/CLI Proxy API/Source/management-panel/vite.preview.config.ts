// Local preview only. Proxies API calls to the live backend and swaps a
// throwaway preview token for the real management key held in the env.
import { defineConfig, mergeConfig } from 'vite';
import base from './vite.config';

const target = process.env.CPA_TARGET ?? 'http://192.168.40.35:8317';
const previewToken = process.env.CPA_PREVIEW_TOKEN ?? '';
const realKey = process.env.CPA_MGMT_KEY ?? '';

const swap = {
  target,
  changeOrigin: true,
  configure: (proxy: { on: (e: string, cb: (req: { getHeader: (n: string) => unknown; setHeader: (n: string, v: string) => void; removeHeader: (n: string) => void }) => void) => void }) => {
    proxy.on('proxyReq', (req) => {
      const auth = String(req.getHeader('authorization') ?? '');
      if (previewToken && realKey && auth === `Bearer ${previewToken}`) {
        req.setHeader('authorization', `Bearer ${realKey}`);
      } else if (auth.startsWith('Bearer preview-')) {
        req.removeHeader('authorization');
      }
    });
  },
};

export default mergeConfig(base, defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    proxy: { '/v0': swap, '/v8': swap, '/v1': swap, '/v1beta': swap },
  },
}));
