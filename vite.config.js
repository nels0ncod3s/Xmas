import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Phones only expose tilt sensors on HTTPS pages. This gives the dev
    // server a self-signed certificate so you can test on your phone.
    basicSsl(),
  ],
  server: {
    host: true, // listen on your LAN so your phone can reach it
  },
})
