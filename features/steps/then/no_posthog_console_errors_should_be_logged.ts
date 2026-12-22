import { Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { CustomWorld } from '../../support/world';
import { getPostHogConsoleErrors } from '../../support/analytics';

Then('no PostHog console errors should be logged', function (this: CustomWorld): void {
  const postHogErrors = getPostHogConsoleErrors(this.consoleErrors ?? []);
  assert.deepStrictEqual(
    postHogErrors,
    [],
    `Expected no PostHog console errors, but got: ${postHogErrors.join('; ')}`,
  );
});
