import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  resolve: { dedupe: ['vue'] },
  optimizeDeps: { exclude: ['@aurorz/ui', '@aurorz/utils'] },
  server: { port: 5173, strictPort: true, fs: { allow: ['../..'] } },
});
