import { defineConfig } from 'vitest/config'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig(async () => {
  const reactPlugin = await import('@vitejs/plugin-react')

  return {
    plugins: [reactPlugin.default()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './'),
        '@/app': path.resolve(__dirname, './app'),
        '@/components': path.resolve(__dirname, './components'),
        '@/lib': path.resolve(__dirname, './lib'),
        '@/types': path.resolve(__dirname, './types'),
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./test/setup.ts'],
      include: ['**/*.{test,spec}.{ts,tsx}'],
      exclude: ['**/node_modules/**', '**/e2e/**', '**/playwright/**', '**/src/**/*.test.*', '**/src/**/*.spec.*'],
      coverage: {
        provider: 'v8',
        reporter: ['text', 'json', 'html', 'lcov', 'clover'],
        reportsDirectory: './coverage',
        exclude: [
          'node_modules/',
          'test/',
          '**/*.d.ts',
          '**/*.config.{ts,js}',
          '**/mock/**',
          '**/fixtures/**',
          '.next/',
          'coverage/',
          '**/*.stories.tsx',
          '**/*.test.tsx',
          '**/*.spec.tsx',
          'app/**/layout.tsx',
          'app/**/page.tsx',
          'app/**/loading.tsx',
          'app/**/error.tsx',
          'app/**/not-found.tsx',
          'app/(auth)/**',
          'app/api/**',
          'middleware.ts',
          'next.config.ts',
        ],
        thresholds: {
          lines: 80,
          branches: 70,
          functions: 80,
          statements: 80,
        },
      },
      globals: true,
      testTimeout: 10000,
      hookTimeout: 10000,
      teardownTimeout: 5000,
      isolate: true,
      pool: 'threads',
      poolOptions: {
        threads: {
          singleThread: false,
          maxThreads: 4,
          minThreads: 1,
        },
      },
      sequence: {
        shuffle: true,
      },
      retry: 1,
      bail: 0,
    },
  }
})