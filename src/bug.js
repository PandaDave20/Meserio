// Raportarea problemelor: ține minte ultimele erori pe dispozitiv și pregătește un raport pe care omul îl vede înainte să-l trimită
import { host } from './host.js';
import { S } from './core.js';
import { t } from './i18n.js';
import { modal, toast, copy, $, E } from './ui.js';
const K = 'tb-err', all = () => { try { return JSON.parse(localStorage.getItem(K)) || [] } catch { return [] } };
const clean = s => String(s ?? '').replace(/https?:\/\/[^\s)]*\//g, '').replace(/\b(sk|sess|key|eyJ)[-_\w.]{12,}/gi, '***').replace(/\b(\w{4}-){5}\w{4}\b/g, '***').replace(/[\w.+-]+@[\w-]+\.\w+/g, '***').slice(0, 300);
export function note(where, e) { const l = all(); l.push(`${new Date().toISOString().slice(0, 16).replace('T', ' ')} ${where}: ${clean(e?.message ?? e)}${e?.stack ? ' @ ' + clean(e.stack.split('\n').slice(1, 4).map(x => x.trim()).join(' < ')) : ''}`); try { localStorage.setItem(K, JSON.stringify(l.slice(-8))) } catch {} }
let told = 0; const hit = e => { const m = String(e?.message ?? e ?? ''); if (!m || /ResizeObserver|AbortError|aborted|interrupted/i.test(m + (e?.name || ''))) return; note('app', e); if (!told && $('#toast')) { told = 1; toast(t('bug_oops'), () => bug(), t('bug')) } };
addEventListener('error', e => { if (e.error || e.message) hit(e.error || e.message) }); addEventListener('unhandledrejection', e => hit(e.reason));
const sys = () => { const u = navigator.userAgent, a = u.match(/Android [\d.]+; [^;)]+/)?.[0] || u.match(/(iPhone|CPU) OS [\d_]+/)?.[0] || u.match(/Windows NT [\d.]+|Mac OS X [\d_.]+|Linux \w+/)?.[0] || '?', c = u.match(/(Chrome|Version|Firefox)\/[\d]+/)?.[0] || ''; return `${a} · ${c}${host.android ? ' · app' : host.web ? ' · web' : ' · desktop'}` };
export async function bug(first = '') {
  const info = [`TaskBoard ${await host.version()}`, sys(), `${innerWidth}×${innerHeight} · ${S.lang || 'en'} · ${S.mode}`, `AI: ${S.ai.m[S.ai.p] ? S.ai.p : '-'} · sync: ${S.code ? 'on' : 'off'}`, ...all().map(x => '- ' + x)].join('\n'), repo = (await fetch('config.json').then(r => r.json()).catch(() => ({}))).repo;
  const d = modal(t('bug'), `<label>${t('bug_what')}<textarea name="w" rows="5" maxlength="1500">${E(first)}</textarea></label><p>${t('bug_info')}</p><pre class="n bi" tabindex="0">${E(info)}</pre><p class="qs"><button type="button" class="go" data-gh>${t('bug_gh')}</button><button type="button" data-sh>${t('bug_share')}</button></p><p>${t('bug_ghd')}</p>`, { init: d => $('textarea', d).dataset.free = '' });
  const w = () => $('textarea', d).value.trim(), text = () => `${w()}\n\n${info}`, must = () => { if (w()) return true; $('textarea', d).focus(); toast(t('bug_what')); return false };
  if (!repo) $('[data-gh]', d).hidden = true; else $('[data-gh]', d).onclick = () => { if (must()) host.open(`https://github.com/${repo}/issues/new?` + new URLSearchParams({ title: w().split('\n')[0].slice(0, 90), body: `${w()}\n\n\`\`\`\n${info}\n\`\`\``.slice(0, 4500) })) };
  $('[data-sh]', d).onclick = async () => { if (!must()) return; if (host.share) return host.share(text()); if (navigator.share && host.web) try { return await navigator.share({ title: 'TaskBoard', text: text() }) } catch (e) { if (e.name === 'AbortError') return } copy(text()) } }
