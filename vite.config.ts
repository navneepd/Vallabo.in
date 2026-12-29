import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const rawBase = env.VITE_BASE_PATH || '/Vallabo.in/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  return {
    plugins: [react()],
    base,
  };
});
