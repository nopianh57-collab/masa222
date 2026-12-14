import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5180,
    open: false,
  },
  build: {
    rollupOptions: {
      output: {
        // Pisahkan pustaka besar dari bundel aplikasi agar unduhan awal lebih
        // ringkas dan cache vendor tetap awet antar-perubahan kode.
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
          pdf: ['jspdf', 'html-to-image', 'qrcode'],
        },
      },
    },
  },
})
