import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative paths, so dist/ works at a domain root or in an XAMPP subfolder.
  base: './',
  plugins: [react()],
});
