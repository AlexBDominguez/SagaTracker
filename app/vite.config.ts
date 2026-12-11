/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// On Windows the drive letter may come in lowercase (c:\) depending on the terminal,
// while Vite resolves modules with C:/. Vitest then loads itself twice and fails
// with "failed to find the runner". Normalizing the root avoids it.
const root = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase())

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    root,
  },
})
