import { Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { CustomWorld } from '../../support/world';

Then('the captured event name should be {string}', function (this: CustomWorld, expectedName: string): void {
  if (!this.mockPostHog) {
    throw new Error('Mock PostHog client has not been configured');
  }
  const latestEvent = this.mockPostHog.capturedEvents.at(-1);
  assert.ok(latestEvent, 'Expected at least one captured event');
  assert.strictEqual(latestEvent.name, expectedName);
});
