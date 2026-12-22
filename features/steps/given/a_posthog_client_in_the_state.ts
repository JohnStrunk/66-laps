import { Given } from '@cucumber/cucumber';
import { CustomWorld } from '../../support/world';
import { createMockPostHogClient } from '../../support/analytics';

Given('a PostHog client in the {string} state', function (this: CustomWorld, state: string): void {
  if (state !== 'initialized' && state !== 'uninitialized') {
    throw new Error(`Unsupported PostHog client state: ${state}`);
  }
  this.mockPostHog = createMockPostHogClient(state === 'initialized');
});
