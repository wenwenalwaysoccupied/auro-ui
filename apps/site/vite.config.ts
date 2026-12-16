import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  resolve: { dedupe: ['vue'] },
  optimizeDeps: { exclude: ['@aurorz/ui'] },
  server: { port: 5174, strictPort: true, fs: { allow: ['../..'] } },
});
