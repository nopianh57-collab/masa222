import { defineConfig } from 'vitest/config'

// Uji asap untuk utilitas murni: cepat, tanpa DOM, tanpa jaringan.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.{js,jsx}'],
  },
})
