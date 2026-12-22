import { When } from '@cucumber/cucumber';
import { CustomWorld } from '../../support/world';
import { waitForHidden, waitForVisible } from '../../support/utils';

When('I confirm deleting all history', async function (this: CustomWorld) {
  const confirmButton = this.page!.locator('[data-testid="confirm-delete-all-button"]');
  await waitForVisible(confirmButton);
  await confirmButton.click();

  // Wait for the modal to close
  const dialog = this.page!.locator('[data-testid="delete-all-dialog"]');
  await waitForHidden(dialog);
});
