import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
    plugins: [react(), vue()],
    base: mode === 'production' ? '/ai-graph-map/' : undefined,
}));
