import { find, call, page } from './link.js';
const T = k => chrome.i18n.getMessage(k);
chrome.runtime.onInstalled.addListener(() => chrome.contextMenus.removeAll(() => { chrome.contextMenus.create({ id: 'sel', title: T('addsel'), contexts: ['selection'] }); chrome.contextMenus.create({ id: 'page', title: T('add'), contexts: ['page', 'link', 'image'] }) }));
const badge = (t, c, id, ms) => { chrome.action.setBadgeBackgroundColor({ color: c }); chrome.action.setBadgeText({ text: t, tabId: id }); if (ms) setTimeout(() => chrome.action.setBadgeText({ text: '', tabId: id }).catch(() => {}), ms) };
// click dreapta: AI-ul scurtează și adaugă direct, fără altă fereastră
chrome.contextMenus.onClicked.addListener(async (i, tab) => { badge('…', '#667', tab.id); try {
  const h = await find(); if (!h?.paired) { badge('!', '#c33', tab.id, 6000); return chrome.action.openPopup?.().catch(() => {}) }
  const d = i.linkUrl && !i.selectionText ? { url: i.linkUrl, title: '', sel: i.linkUrl, text: '' } : await page(tab, i.selectionText || ''), r = await call('read', d), a = await call('add', { url: d.url, items: r.items }); badge(a.n ? '✓' : '!', a.n ? '#287a3c' : '#c33', tab.id, 5000) } catch { badge('!', '#c33', tab.id, 6000) } });
