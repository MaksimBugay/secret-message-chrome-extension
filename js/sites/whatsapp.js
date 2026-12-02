// WhatsApp Web: chats (js/sites/sites.js). The chat list beside the open chat shows each chat's last message too, hence
// only messages inside the open chat (#main). A message's text box also holds a hidden copy of its time.
SecretMessageSites.register({
    host: /^web\.whatsapp\.com$/i,
    topic: 'Web chat',
    message: '#main [data-pre-plain-text]',
    meta: '[aria-hidden="true"], [data-testid="msg-meta"], [data-testid="quoted-message"]'
});
