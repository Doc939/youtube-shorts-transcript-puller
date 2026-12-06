// Click on the toolbar icon: open/close the transcript panel on YouTube pages.
chrome.action.onClicked.addListener(async tab => {
  if (!tab.id || !/^https:\/\/(www|m)\.youtube\.com\//.test(tab.url || '')) {
    chrome.action.setBadgeText({ tabId: tab.id, text: '!' });
    chrome.action.setTitle({ tabId: tab.id, title: 'Funktioniert nur auf youtube.com – öffne ein Video oder einen Short.' });
    setTimeout(() => chrome.action.setBadgeText({ tabId: tab.id, text: '' }), 2500);
    return;
  }
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'ytsp-toggle' });
  } catch (_) {
    // Tab was open before the extension was installed: ask for a reload.
    chrome.action.setBadgeText({ tabId: tab.id, text: '↻' });
    chrome.action.setTitle({ tabId: tab.id, title: 'Bitte die YouTube-Seite einmal neu laden.' });
  }
});
