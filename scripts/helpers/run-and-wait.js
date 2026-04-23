globalThis.runAndWaitForEndpoint = async (url, timeout = 45000, opts = {}) => {
  const runBtn = guestFrame.locator('[data-testid="run-button"]');
  const runBtnAlt = guestFrame.getByText('Run', {exact: true}).first();
  const btn = await runBtn.isVisible().catch(() => false) ? runBtn : runBtnAlt;
  await guestClick(btn);
  await waitForGuest();
  return await waitForEndpoint(url, timeout, opts);
};

// Navigate from flow editor (or anywhere with breadcrumb) to integration overview.
// Clicks the integration name in the breadcrumb, retries if the navigation doesn't take.
globalThis.navigateToIntegrationOverview = async (integrationName) => {
  await waitForGuest();
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    // Already on overview?
    const s = await snapshot().catch(() => '');
    if (s.includes('Run') && s.includes('Overview')) return;

    // Click breadcrumb
    const link = guestFrame.getByText(integrationName).first();
    await link.evaluate(el => el.click()).catch(() => {});
    await window.waitForTimeout(3000);
    guestFrame = null;
    await waitForGuest(15000).catch(() => {});
  }
  throw new Error(`navigateToIntegrationOverview("${integrationName}") timed out`);
};
