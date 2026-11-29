import { defineConfig } from 'vitest/config'

/**
 * Unit and snapshot tests for the terminal front door.
 *
 * The suites run against `src/` directly (no build step): every import carries
 * an explicit `.ts` extension, which Vite resolves natively.
 */
export default defineConfig({
  test: {
    include: ['tests/**/*.spec.ts'],
    environment: 'node',
    // Worker threads instead of forked processes: the default forks pool needs
    // a spawn boundary that some sandboxed shells refuse with EPERM, and these
    // suites have no native-process requirement that forks would serve.
    pool: 'threads',
    // Snapshot and headless-terminal suites drive real timers through a
    // virtual clock; a per-test default keeps a hung TTY harness from
    // stalling CI.
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
})
