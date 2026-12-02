// Content script for Facebook / Messenger / VK / Telegram Web / LinkedIn / WhatsApp Web (manifest.json): while no
// password is saved for the site, a half-transparent warning stays in the top right corner of the page, right under
// the browser toolbar. Messages without a password are encrypted with a public constant (js/lib/secret-message.js), so
// anyone with the extension can read them. A click on it opens the widget on Settings → Encryption
// (through background.js, which injects the widget); the close button hides it until the page is reloaded.
window.SecretMessagePasswordWarning = (function () {
    'use strict';
    const WARNING_TEXT = 'Secret Message: no password is set for this site – anyone with the extension can read ' +
        'your secret messages. Click to set a password.';

    let host = null;
    let closed = false;
    // Only the latest check shows or hides the warning; settings may be saved again while one is loading.
    let checks = 0;

    // Built from DOM nodes in a closed shadow root, so neither page CSS nor its CSP affects it.
    function show() {
        if (closed || host?.isConnected) return;
        host = document.createElement('secret-message-password-warning');
        host.style.cssText = 'all: initial; position: fixed; z-index: 2147483647; top: 8px; right: 8px;';
        const warning = document.createElement('div');
        warning.setAttribute('role', 'button');
        warning.tabIndex = 0;
        warning.title = 'Open Secret Message settings';
        warning.style.cssText = 'display: flex; align-items: flex-start; gap: 8px; max-width: 340px; ' +
            'padding: 8px 8px 8px 12px; border: 1px solid rgba(245, 183, 0, .7); border-radius: 10px; ' +
            'background: rgba(13, 20, 32, .62); color: #fff3cd; opacity: .85; cursor: pointer; ' +
            'box-shadow: 0 6px 18px rgba(3, 8, 18, .25); backdrop-filter: blur(2px); ' +
            'font: 12px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;';
        const sign = document.createElement('span');
        sign.setAttribute('aria-hidden', 'true');
        sign.style.cssText = 'flex-shrink: 0; color: #f5b700; font-size: 14px; line-height: 1.2;';
        sign.textContent = '⚠';
        const close = document.createElement('button');
        close.type = 'button';
        close.title = 'Close';
        close.setAttribute('aria-label', 'Close');
        close.style.cssText = 'all: unset; flex-shrink: 0; width: 18px; height: 18px; margin-top: -1px; ' +
            'border-radius: 4px; color: #fff3cd; font-size: 16px; line-height: 18px; text-align: center; ' +
            'cursor: pointer;';
        close.textContent = '×';
        close.addEventListener('click', (event) => {
            event.stopPropagation();
            closed = true;
            hide();
        });
        warning.append(sign, WARNING_TEXT, close);
        warning.addEventListener('click', openSettings);
        warning.addEventListener('keydown', (event) => {
            if (event.target === warning && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                openSettings();
            }
        });
        host.attachShadow({mode: 'closed'}).append(warning);
        document.documentElement.append(host);
    }

    // The warning closes first, as with its close button; then background.js injects the widget, which opens on
    // Settings → Encryption with the password field focused.
    function openSettings() {
        closed = true;
        hide();
        chrome.runtime.sendMessage({type: 'openPasswordSettings'}).catch(() => undefined);
    }

    function hide() {
        host?.remove();
        host = null;
    }

    async function refresh() {
        const check = ++checks;
        let saved;
        try {
            saved = await SecretMessageSettingsStore.load(SECRET_MESSAGE_SETTINGS_KEY);
        } catch (_) {
            saved = null;
        }
        if (check !== checks) return;
        if (saved?.password) hide();
        else show();
    }

    // Settings may have been saved in another tab in the meantime.
    window.addEventListener('focus', refresh);
    refresh();

    return Object.freeze({
        // Called by the widget after it saves the settings.
        refresh
    });
})();
