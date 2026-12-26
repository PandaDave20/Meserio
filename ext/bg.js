import { find, call, page, T, ready } from './link.js';
const menus = async () => { await ready(); chrome.action.setTitle({ title: T('add') }); chrome.contextMenus.removeAll(() => { chrome.contextMenus.create({ id: 'sel', title: T('addsel'), contexts: ['selection'] }); chrome.contextMenus.create({ id: 'page', title: T('add'), contexts: ['page', 'link', 'image'] }) }) };
chrome.runtime.onInstalled.addListener(menus); chrome.storage.onChanged.addListener(c => { if (c.lang) menus() });
const badge = (t, c, id, ms) => { chrome.action.setBadgeBackgroundColor({ color: c }); chrome.action.setBadgeText({ text: t, tabId: id }); if (ms) setTimeout(() => chrome.action.setBadgeText({ text: '', tabId: id }).catch(() => {}), ms) };
// right click: the AI shortens and adds directly, with no extra window
chrome.contextMenus.onClicked.addListener(async (i, tab) => { badge('…', '#667', tab.id); try {
  const h = await find(); if (!h?.paired) { badge('!', '#c33', tab.id, 6000); return chrome.action.openPopup?.().catch(() => {}) }
  const d = i.linkUrl && !i.selectionText ? { url: i.linkUrl, title: '', sel: i.linkUrl, text: '' } : await page(tab, i.selectionText || ''), r = await call('read', d), a = await call('add', { url: d.url, items: r.items }); badge(a.n ? '✓' : '!', a.n ? '#287a3c' : '#c33', tab.id, 5000) } catch { badge('!', '#c33', tab.id, 6000) } });
