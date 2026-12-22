import { Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { CustomWorld } from '../../support/world';

Then('the PostHog client should record {int} captured events', function (this: CustomWorld, expectedCount: number): void {
  if (!this.mockPostHog) {
    throw new Error('Mock PostHog client has not been configured');
  }
  assert.strictEqual(
    this.mockPostHog.capturedEvents.length,
    expectedCount,
    `Expected ${expectedCount} captured PostHog events, but got ${this.mockPostHog.capturedEvents.length}`,
  );
});
