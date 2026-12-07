import { defineConfig } from 'vitest/config';

/**
 * Separate from `vite.config.ts` on purpose: that config exists to emit the
 * published bundle (library mode, peers externalized), which has no business
 * shaping a test pass.
 */
export default defineConfig({
	test: {
		// The fleet's CI budget (hadoku_site#774): a claw stalled under load runs a
		// 150 ms test past 5 s, so CI waits 30 s; locally the defaults still catch a hang.
		testTimeout: process.env.CI ? 30_000 : 5_000,
		hookTimeout: process.env.CI ? 30_000 : 10_000,
		include: ['src/**/*.test.ts'],
		environment: 'node',
		// CI's report-tests step reads this (see the root vitest.config.ts).
		reporters: ['default', 'json'],
		outputFile: { json: 'reports/vitest.json' },
	},
});
