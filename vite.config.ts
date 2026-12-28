import { defineConfig } from 'vite';
import pyodideAssets from 'crypto-lab-hidden-bit/vite-pyodide';
import pythonKit from 'crypto-lab-hidden-bit/vite-python-kit';

export default defineConfig({
  base: '/crypto-lab-bike-vault/',
  worker: { format: 'es' as const },
  plugins: [
    pyodideAssets(),
    pythonKit({ directory: 'python', fileName: 'bike-vault-python-kit.zip', prefix: 'bike-vault-python-kit' }),
  ],
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
