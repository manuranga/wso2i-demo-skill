// Shared form-fill for an HTTP POST node form (already open, waiting for 'Path').
// Switches Message field to Expression mode so body is `payload` not `[payload]`.
async function fillHttpPostForm(connectionName, resultVar) {
  await cmFill('"/"', 0);
  await guestFrame.locator('[data-testid="mode-switcher-slider-message"]')
    .getByText('Expression', {exact: true}).evaluate(el => el.click());
  await window.waitForTimeout(300);
  const closeBtn = guestFrame.getByRole('button', {name: 'Close Helper Panel'});
  if (await closeBtn.isVisible().catch(() => false)) {
    await closeBtn.evaluate(el => el.click());
    await window.waitForTimeout(300);
  }
  await cmFill('payload', 1);
  await guestFill(guestFrame.getByRole('textbox', {name: /Result/i}), resultVar);
  await guestFill(guestFrame.getByRole('textbox').last(), 'json');
  await guestFrame.evaluate(() =>
    document.querySelector('.cm-content')?.dispatchEvent(new Event('focusout', {bubbles:true}))
  );
  await window.waitForTimeout(200);
  await guestFrame.locator('vscode-button').filter({hasText: 'Save'}).evaluate(el => el.click());
  await waitForGuest();
  await waitForText(connectionName, 10000);
}

// After saving a POST node, find the link-add-button that immediately follows it.
// Zooms out first to ensure the new branch button is in the DOM (virtual canvas rendering
// omits off-screen elements), then diffs before/after button sets.
async function findAfterPostLinkButton(btnsBefore) {
  await zoomOutCanvas(3);
  await window.waitForTimeout(800);
  const btnsAfter = await linkAddButtonExplainer();
  const beforeIds = new Set(btnsBefore.map(b => b.btnId));
  const newTrunkBtns = btnsAfter.filter(b => !beforeIds.has(b.btnId) && b.label === '(trunk)');
  if (!newTrunkBtns.length) throw new Error('No new (trunk) link button found after POST save');
  return newTrunkBtns[0].btnId;
}

// Add HTTP POST call + Return in a branch.
// buttonId: the empty-node-add-button for the branch.
globalThis.addHttpPostAndReturn = async (buttonId, connectionName, resultVar) => {
  await fitCanvasToScreen();
  const btnsBefore = await linkAddButtonExplainer();
  await clickEmptyNodeButton(buttonId);
  await waitForText('Statement');
  await guestClick(guestFrame.getByText(connectionName, {exact: true}));
  await waitForGuest();
  await waitForText('Post');
  await guestClick(guestFrame.getByText('Post', {exact: true}));
  await waitForGuest();
  await waitForText('Path');

  await fillHttpPostForm(connectionName, resultVar);
  // Wait for save to fully complete before diffing buttons
  await window.waitForTimeout(500);
  await fitCanvasToScreen();

  const afterPostBtn = await findAfterPostLinkButton(btnsBefore);
  await addReturnInBranch(afterPostBtn, resultVar);
};

// Add HTTP POST only; returns the link-add-button ID that follows the POST node.
globalThis.addHttpPostCallInBranch = async (buttonId, connectionName, resultVar) => {
  await fitCanvasToScreen();
  const btnsBefore = await linkAddButtonExplainer();
  await clickEmptyNodeButton(buttonId);
  await waitForText('Statement');
  await guestClick(guestFrame.getByText(connectionName, {exact: true}));
  await waitForGuest();
  await waitForText('Post');
  await guestClick(guestFrame.getByText('Post', {exact: true}));
  await waitForGuest();
  await waitForText('Path');

  await fillHttpPostForm(connectionName, resultVar);
  // Wait for save to fully complete before diffing buttons
  await window.waitForTimeout(500);
  await fitCanvasToScreen();
  return findAfterPostLinkButton(btnsBefore);
};
