globalThis.addHttpConnectionFromPanel = async (name, url) => {
  // Must be in flow editor.
  // First connection: "Add Connection" text visible → webview navigation.
  // Subsequent: open node panel, use "+" icon (overlay, no nav).
  //   - HTTP was last used → goes straight to form (skips connector list).
  //   - Otherwise → shows Pre-built Connectors → click HTTP.
  await waitForGuest();

  const textBtn = guestFrame.getByText('Add Connection', {exact: true}).first();
  if (await textBtn.isVisible().catch(() => false)) {
    await guestClick(textBtn);
    await waitForGuest();
  } else {
    await ensureNodePanelOpen();
    // The "+" icon button next to Connections uses codicon-add
    await guestFrame.locator('.codicon-add').first().evaluate(el => el.closest('vscode-button').click());
    await window.waitForTimeout(500);
  }

  // Wait for connector list OR direct form
  const landing = await Promise.race([
    waitForText('Pre-built Connectors', 20000).then(() => 'list'),
    waitForText('Connection Name', 20000).then(() => 'form'),
  ]);
  if (landing === 'list') {
    await guestFrame.getByText('HTTP', {exact: true}).first().evaluate(el => el.click());
    await waitForText('Connection Name');
  }

  // URL field is CM editor via Pre-built Connectors path, but a plain text-field on direct form.
  const cmCount = await guestFrame.evaluate(() => document.querySelectorAll('.cm-content').length);
  if (cmCount > 0) {
    await cmFill(`"${url}"`, 0);
  } else {
    // Direct form: URL is a vscode-text-field (plain input), find it before the Connection Name field.
    const urlField = guestFrame.getByRole('textbox').first();
    await guestFill(urlField, url);
  }
  await guestFill(guestFrame.getByRole('textbox', {name: /Connection Name/i}), name);
  await window.keyboard.press('Escape');
  await window.waitForTimeout(300);
  // Use real click — evaluate(el.click()) sometimes fails on disabled→enabled buttons
  await guestClick(guestFrame.locator('vscode-button').filter({hasText: 'Save Connection'}));
  await waitForGuest();
  // Wait for the form to disappear (Save Connection no longer visible = form closed)
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    const visible = await guestFrame.locator('vscode-button').filter({hasText: 'Save Connection'}).isVisible().catch(() => false);
    if (!visible) break;
    await window.waitForTimeout(300);
  }
  await window.waitForTimeout(500);
  // Close the node side panel so add-buttons remain visible in the DOM.
  const closeBtn = guestFrame.locator('[data-testid="close-panel-btn"]');
  if (await closeBtn.isVisible().catch(() => false)) {
    await closeBtn.evaluate(el => el.click());
    await window.waitForTimeout(300);
  }
};
