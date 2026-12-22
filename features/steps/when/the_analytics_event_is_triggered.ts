import { When } from '@cucumber/cucumber';
import { CustomWorld } from '../../support/world';
import { triggerAnalyticsEvent } from '../../support/analytics';

When('the {string} analytics event is triggered', function (this: CustomWorld, helperName: string): void {
  if (!this.mockPostHog) {
    throw new Error('Mock PostHog client has not been configured');
  }
  triggerAnalyticsEvent(this.mockPostHog, helperName);
});
