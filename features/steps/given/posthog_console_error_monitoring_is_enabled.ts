import { Given } from '@cucumber/cucumber';
import { CustomWorld } from '../../support/world';
import { enablePostHogConsoleMonitoring } from '../../support/analytics';

Given('PostHog console error monitoring is enabled', async function (this: CustomWorld): Promise<void> {
  this.consoleErrors = [];
  await enablePostHogConsoleMonitoring(this.page!, this.consoleErrors);
});
