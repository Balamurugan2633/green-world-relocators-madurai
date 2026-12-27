import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ isSsrBuild }) => ({
  // Relative paths, so dist/ works at a domain root or in an XAMPP subfolder.
  base: './',
  plugins: [react()],
  build: isSsrBuild
    ? {}
    : {
        rollupOptions: {
          // The website, the admin panel (/admin/) and the admin's live preview.
          input: { main: 'index.html', admin: 'admin/index.html', preview: 'admin/preview.html' },
        },
      },
}));
