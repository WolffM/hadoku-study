import { defineConfig } from 'vitest/config';

/**
 * Separate from `vite.config.ts` on purpose: that config exists to emit the
 * published bundle (library mode, peers externalized), which has no business
 * shaping a test pass.
 */
export default defineConfig({
	test: {
		include: ['src/**/*.test.ts'],
		environment: 'node',
		// CI's report-tests step reads this (see the root vitest.config.ts).
		reporters: ['default', 'json'],
		outputFile: { json: 'reports/vitest.json' },
	},
});
