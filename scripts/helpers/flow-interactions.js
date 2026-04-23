globalThis.clickEmptyNodeButton = async (id) => {
  await guestFrame.locator(`[data-testid="${id}"]`).evaluate(
    el => el.dispatchEvent(new MouseEvent('click', {bubbles: true}))
  );
  await window.waitForTimeout(300);
};

globalThis.clickLinkButton = async (id) => {
  await guestFrame.locator(`[data-testid="${id}"]`).evaluate(
    el => el.dispatchEvent(new MouseEvent('click', {bubbles: true}))
  );
  await window.waitForTimeout(300);
};

globalThis.clickAddButton = async (id) => {
  if (id.startsWith('empty-node')) await clickEmptyNodeButton(id);
  else await clickLinkButton(id);
};

globalThis.dismissSidePanel = async () => {
  await window.keyboard.press('Escape');
  await window.waitForTimeout(300);
};

globalThis.closeHelperPanel = async () => {
  await guestFrame.evaluate(() =>
    document.querySelector('[aria-label="Close Helper Panel"]')?.click()
  );
  await window.waitForTimeout(200);
};

globalThis.blurAllCM = async () => {
  await guestFrame.evaluate(() =>
    document.querySelectorAll('.cm-content').forEach(el =>
      el.dispatchEvent(new Event('focusout', {bubbles: true}))
    )
  );
  await window.waitForTimeout(300);
};

globalThis.closeNodeForm = async () => {
  const closeButtons = guestFrame.locator('.side-panel-header button, [class*="header"] button[aria-label="Icon Button"]');
  if (await closeButtons.count() > 0) {
    await closeButtons.first().click();
    await window.waitForTimeout(500);
  }
};

globalThis.ensureNodePanelOpen = async () => {
  const hasPanel = await guestFrame.getByText('Statement', {exact: true}).isVisible().catch(() => false);
  if (hasPanel) return;
  const buttons = await listAddButtons();
  const btn = buttons.find(b => b.startsWith('empty-node')) || buttons[0];
  if (!btn) throw new Error('No add buttons found to open node panel');
  await clickEmptyNodeButton(btn);
  await waitForText('Statement');
};

globalThis.clickInNodePanel = async (text) => {
  await guestFrame.getByText(text, {exact: true}).last().evaluate(el => el.click());
  await window.waitForTimeout(300);
};

globalThis.firstEmptyNodeButton = async () => {
  const buttons = await listAddButtons();
  const btn = buttons.find(b => b.startsWith('empty-node'));
  if (!btn) throw new Error('No empty-node-add-button found');
  return btn;
};

globalThis.fitCanvasToScreen = async () => {
  await waitForGuest();
  const fitSelectors = ['[data-testid="fit-to-screen-button"]', 'button.codicon-screen-full'];
  for (const sel of fitSelectors) {
    try {
      const loc = guestFrame.locator(sel).first();
      if (await loc.count() > 0) {
        await loc.evaluate(el => el.dispatchEvent(new MouseEvent('click', {bubbles: true})));
        await window.waitForTimeout(300);
        return;
      }
    } catch {}
  }
  await zoomOutCanvas(3);
};

globalThis.zoomOutCanvas = async (clicks = 3) => {
  await waitForGuest();
  const selectors = [
    'button.codicon-zoom-out',
    '[data-testid="zoom-out-button"]',
    '.canvas-zoom-controls button:first-child',
  ];
  for (let i = 0; i < clicks; i++) {
    let clicked = false;
    for (const sel of selectors) {
      try {
        const loc = guestFrame.locator(sel).first();
        if (await loc.count() > 0) {
          await loc.evaluate(el => el.dispatchEvent(new MouseEvent('click', {bubbles: true})));
          clicked = true;
          break;
        }
      } catch {}
    }
    if (!clicked) {
      await window.keyboard.press(process.platform === 'darwin' ? 'Meta+-' : 'Control+-');
    }
    await window.waitForTimeout(200);
  }
};

// Save the currently-open node form. Waits for save to complete.
globalThis.saveNodeForm = async () => {
  await guestClick(guestFrame.locator('vscode-button').filter({hasText: 'Save'}).first());
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    const saving = await guestFrame.getByText('Saving...').isVisible().catch(() => false);
    const validating = await guestFrame.getByText('Validating...').isVisible().catch(() => false);
    if (!saving && !validating) return;
    await window.waitForTimeout(300);
  }
};
