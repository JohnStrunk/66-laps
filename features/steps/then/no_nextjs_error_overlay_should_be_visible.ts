import { Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../support/world';

Then('no Next.js error overlay should be visible', async function (this: CustomWorld): Promise<void> {
  const errorOverlay = this.page!.locator('[data-nextjs-dialog="true"]');
  await expect(errorOverlay).toHaveCount(0);
});
