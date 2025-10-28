import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Increase chunk size warning limit to 1000kb
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        // Manual chunk splitting for better caching and loading
        manualChunks: (id: string) => {
          // Vendor chunks - separate large libraries
          if (id.indexOf('node_modules') !== -1) {
            if (id.indexOf('react') !== -1 && (id.indexOf('react-dom') !== -1 || id.indexOf('/react/') !== -1)) {
              return 'react-vendor'
            }
            if (id.indexOf('react-router') !== -1) {
              return 'router-vendor'
            }
            if (id.indexOf('react-hook-form') !== -1 || id.indexOf('@hookform') !== -1 || id.indexOf('zod') !== -1) {
              return 'form-vendor'
            }
            if (id.indexOf('recharts') !== -1) {
              return 'chart-vendor'
            }
            if (id.indexOf('clsx') !== -1 || id.indexOf('tailwind-merge') !== -1) {
              return 'ui-vendor'
            }
            // Other node_modules
            return 'vendor'
          }
          
          // App chunks - separate by feature
          if (id.indexOf('/pages/') !== -1) {
            return 'pages'
          }
          if (id.indexOf('/components/ui/') !== -1) {
            return 'ui-components'
          }
          if (id.indexOf('/contexts/') !== -1) {
            return 'contexts'
          }
          if (id.indexOf('/utils/') !== -1) {
            return 'utils'
          }
        },
        // Ensure consistent chunk naming
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
    // Optimize build
    target: 'esnext',
    minify: 'esbuild',
    sourcemap: false,
    // Optimize dependencies
    commonjsOptions: {
      include: [/node_modules/],
    },
  },
  // Optimize dependencies during development
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'react-hook-form',
      '@hookform/resolvers',
      'zod',
      'recharts',
      'clsx',
      'tailwind-merge'
    ],
  },
})