// Iconița aplicației, desenată din meserie și culorile ei. Aceeași pentru bara de activități, telefon și pagină.
export const TICK = 'M5 12.500l4.500 4.500L19 7.500';
export const iconSvg = (path, c, o = {}) => { const [bg, pan, sea, ink, , , hot, on] = c, s = o.s || 512, fg = o.fg;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 64 64">${fg ? '' : `<rect ${o.full ? 'width="64" height="64"' : `x="2" y="2" width="60" height="60" rx="${o.rx ?? 14}"`} fill="${hot}"/>`}<g transform="translate(${fg ? 19.5 : 13} ${fg ? 19.5 : 13}) scale(${fg ? 1.042 : 1.583})" fill="none" stroke="${on}" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></g></svg>` };
