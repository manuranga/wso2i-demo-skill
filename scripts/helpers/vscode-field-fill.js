// Fill a vscode-text-field or vscode-text-area whose shadow DOM input may be readonly.
// Uses native value setter + React-compatible input/change events.
// Works for both vscode-text-field (input) and vscode-text-area (textarea).
globalThis.vscodeFill = async (selector, text) => {
  await guestFrame.evaluate(({selector, text}) => {
    const el = typeof selector === 'string'
      ? document.querySelector(selector)
      : selector;
    if (!el) throw new Error(`vscodeFill: element not found: ${selector}`);
    const inner = el.shadowRoot?.querySelector('input') ?? el.shadowRoot?.querySelector('textarea');
    if (!inner) throw new Error(`vscodeFill: no shadow input/textarea in ${el.tagName}`);
    inner.removeAttribute('readonly');
    const proto = inner.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    setter?.call(inner, text);
    inner.dispatchEvent(new Event('input', {bubbles: true}));
    inner.dispatchEvent(new Event('change', {bubbles: true}));
  }, {selector, text});
  await window.waitForTimeout(150);
};

// Fill the Name field in a Declare/Update Variable form (always the first vscode-text-field).
globalThis.fillVariableName = async (name) => {
  await vscodeFill('vscode-text-field', name);
};
