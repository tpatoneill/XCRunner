import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    fs: {
      allow: ['.', '../shared'],
    },
  },
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, '../shared'),
    },
    dedupe: ['react', 'react-dom', 'zustand', '@supabase/supabase-js', 'bcryptjs'],
  },
  optimizeDeps: {
    include: ['zustand', '@supabase/supabase-js', 'bcryptjs'],
  },
});
