// Add a Log Info node in the flow editor.
//
// buttonId: add-button testid, or null to use the first empty-node button
// msgExpr: Ballerina expression for the log message (Expression mode)
//
// Switches Msg to Expression mode, fills the CM, saves.
globalThis.addLogInfoNode = async (buttonId, msgExpr) => {
  await waitForGuest();

  if (buttonId) {
    await clickAddButton(buttonId);
  } else {
    const btn = await firstEmptyNodeButton();
    await clickEmptyNodeButton(btn);
  }
  await waitForText('Statement', 10000);

  await clickInNodePanel('Logging');
  await window.waitForTimeout(500);
  await clickInNodePanel('Log Info');
  await window.waitForTimeout(1000);

  // Switch Msg to Expression mode and fill
  await guestClick(guestFrame.getByText('Expression', {exact: true}).first());
  await window.waitForTimeout(300);
  await cmFill(msgExpr, 0);
  await closeHelperPanel();
  await blurAllCM();
  await window.waitForTimeout(300);

  await saveNodeForm();
  await window.waitForTimeout(1000);
};
