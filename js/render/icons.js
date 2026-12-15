/* ==========================================================================
   icons.js — Iconografia Heráldica SVG (Substitui Emojis na Interface)
   ========================================================================== */
(function (global) {
  'use strict';

  const TD = (global.TD = global.TD || {});

  const SVG_PATHS = {
    swords:
      '<path d="M4.5 19.5l5.2-5.2M19.5 19.5l-5.2-5.2M6 4l11.5 11.5M18 4L6.5 15.5M4 6l2-2 2 2M20 6l-2-2-2 2M9 17l-2-2M15 17l2-2"/>',
    codex:
      '<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v18H7.5A2.5 2.5 0 0 0 5 22V4.5z"/><path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H19"/><path d="M12 6.5v5M9.8 9h4.4"/>',
    scroll:
      '<path d="M8 4h10a2 2 0 0 1 2 2v2h-3V6a2 2 0 0 0-2-2"/><path d="M6 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6"/><path d="M8.5 9.5h6M8.5 13h6M8.5 16h3.5"/>',
    flame:
      '<path d="M12 2.5c2.2 3.2 4.8 5.8 4.8 9.7a4.8 4.8 0 1 1-9.6 0c0-1.9.9-3.9 2.1-5.5.2 1.4.8 2.2 1.6 2.6-.4-2.3.1-4.8 1.1-6.8z"/><path d="M12 11.5c1.1 1.4 1.8 2.5 1.8 3.9a1.8 1.8 0 1 1-3.6 0c0-1.4.7-2.5 1.8-3.9z"/>',
    rune:
      '<path d="M12 2.5L19.5 12 12 21.5 4.5 12 12 2.5z"/><path d="M12 6.5L15.8 12 12 17.5 8.2 12 12 6.5z"/>',
    skull:
      '<path d="M12 3a7 7 0 0 0-7 7c0 2.5 1.2 4.3 2.5 5.4V18a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-2.6c1.3-1.1 2.5-2.9 2.5-5.4a7 7 0 0 0-7-7z"/><circle cx="9.2" cy="10.8" r="1.4" fill="currentColor" stroke="none"/><circle cx="14.8" cy="10.8" r="1.4" fill="currentColor" stroke="none"/><path d="M10.5 19v-2.2M13.5 19v-2.2M12 14l-.9 1.5h1.8L12 14z"/>',
    wings:
      '<path d="M2 7c3.2.4 5.8 2.2 7.5 4.8-2.2-.3-4.2.2-6 1.4 2.4.7 4.4 1.6 6.2 3.1-1.6.1-3.1.6-4.4 1.5 3.2.5 5.6-.3 6.7-2.2 1.1 1.9 3.5 2.7 6.7 2.2-1.3-.9-2.8-1.4-4.4-1.5 1.8-1.5 3.8-2.4 6.2-3.1-1.8-1.2-3.8-1.7-6-1.4C16.2 9.2 18.8 7.4 22 7c-3.8-.8-7.4.6-10 3.7C9.4 7.6 5.8 6.2 2 7z"/>',
    crown:
      '<path d="M3 17.5L4.8 7.5 9.2 12 12 5.5 14.8 12 19.2 7.5 21 17.5H3z"/><path d="M4 20h16"/>',
    lock:
      '<rect x="5.5" y="10.5" width="13" height="9.5" rx="1"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/><circle cx="12" cy="15.2" r="1.1" fill="currentColor" stroke="none"/>',
    anvil:
      '<path d="M3 8h13l2 3h3l-2.5 2.5H15v3.5l2.5 2H6.5L9 17v-3.5H6L3 8z"/><path d="M7 5l4-2 2 2"/>',
    music:
      '<path d="M9 18V6.2l10-2V16"/><circle cx="6.8" cy="18" r="2.2"/><circle cx="16.8" cy="16" r="2.2"/>',
    volume:
      '<path d="M4 9.5h3.5l4.5-4v13l-4.5-4H4z"/><path d="M15.5 8.5a4.5 4.5 0 0 1 0 7M18.2 6a8 8 0 0 1 0 12"/>',
    mute:
      '<path d="M4 9.5h3.5l4.5-4v13l-4.5-4H4z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>',
    play:
      '<polygon points="7,4.5 19,12 7,19.5" fill="currentColor" stroke="none"/>',
    pause:
      '<rect x="6.5" y="5" width="3.5" height="14" fill="currentColor" stroke="none"/><rect x="14" y="5" width="3.5" height="14" fill="currentColor" stroke="none"/>',
    restart:
      '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9"/><path d="M4.5 4.5V9H9"/>',
    meteor:
      '<path d="M19.5 4.5l-6.2 6.2M15.5 3.5l-4.2 4.2M20.5 8.5l-4.2 4.2"/><circle cx="8.5" cy="15.5" r="4"/>',
    frost:
      '<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/><path d="M9.5 5l2.5 2 2.5-2M9.5 19l2.5-2 2.5 2M5 9.5l2 2.5-2 2.5M19 9.5l-2 2.5 2 2.5"/>',
    sun:
      '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
    estus:
      '<path d="M9.5 3h5M10.5 3v3.2L6.8 11a5.8 5.8 0 0 0 10.4 0l-3.7-4.8V3"/><path d="M7.8 14.2h8.4"/>',
    blood:
      '<path d="M12 3.2C9 7.8 6.5 10.8 6.5 14.3a5.5 5.5 0 1 0 11 0c0-3.5-2.5-6.5-5.5-11.1z"/>',
    rot:
      '<circle cx="12" cy="12" r="2.2"/><path d="M12 3.5c2.2 2.6 2.2 5.2 0 6.3-2.2-1.1-2.2-3.7 0-6.3zM20.5 12c-2.6 2.2-5.2 2.2-6.3 0 1.1-2.2 3.7-2.2 6.3 0zM12 20.5c-2.2-2.6-2.2-5.2 0-6.3 2.2 1.1 2.2 3.7 0 6.3zM3.5 12c2.6-2.2 5.2-2.2 6.3 0-1.1 2.2-3.7 2.2-6.3 0z"/>',
    shield:
      '<path d="M12 3l7.5 2.8v5.5c0 4.8-3.1 8.4-7.5 10.2-4.4-1.8-7.5-5.4-7.5-10.2V5.8L12 3z"/><path d="M12 6.5v11.5"/>',
    sigil:
      '<path d="M12 2.5l2.1 6.4L20.5 12l-6.4 3.1L12 21.5l-2.1-6.4L3.5 12l6.4-3.1L12 2.5z"/>',
    keys:
      '<rect x="3" y="6" width="18" height="12" rx="1.5"/><path d="M7 10h2M11 10h2M15 10h2M7 14h10"/>',
    warning:
      '<path d="M12 3.5L21 19.5H3L12 3.5z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="16.8" r="0.9" fill="currentColor" stroke="none"/>',
    star:
      '<polygon points="12,3 14.7,8.8 21,9.6 16.4,14 17.6,20.3 12,17.2 6.4,20.3 7.6,14 3,9.6 9.3,8.8" fill="currentColor" stroke="none"/>',
    starEmpty:
      '<polygon points="12,3.4 14.5,8.8 20.5,9.6 16.1,13.8 17.2,19.7 12,16.8 6.8,19.7 7.9,13.8 3.5,9.6 9.5,8.8"/>',
    eclipse:
      '<circle cx="12" cy="12" r="7.2"/><circle cx="13.8" cy="11.2" r="5.6" fill="currentColor" stroke="none"/>',
    close:
      '<path d="M6 6l12 12M18 6L6 18"/>',
    settings:
      '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7"/>',
    altar:
      '<path d="M5 19.5h14M7 19.5l1.2-6h7.6l1.2 6M4 13.5h16M8.5 13.5c0-3 1.5-5.5 3.5-8 2 2.5 3.5 5 3.5 8"/>',
    chevLeft:
      '<path d="M15 6l-6 6 6 6"/>',
    chevRight:
      '<path d="M9 6l6 6-6 6"/>',
    chevDown:
      '<path d="M6 9l6 6 6-6"/>',
    chevUp:
      '<path d="M6 15l6-6 6 6"/>',
    auto:
      '<path d="M4.5 11.5a7.5 7.5 0 0 1 13-5.1L19.5 8.5"/><path d="M19.5 4.5v4h-4"/><path d="M19.5 12.5a7.5 7.5 0 0 1-13 5.1L4.5 15.5"/><path d="M4.5 19.5v-4h4"/>',
    eye:
      '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/>',
    copy:
      '<rect x="9" y="9" width="11" height="11" rx="1.2"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>',
    upload:
      '<path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M4 19h16"/>',
    trophy:
      '<path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4.5a1.5 1.5 0 0 0 0 3H7M17 6h2.5a1.5 1.5 0 0 1 0 3H17"/><path d="M12 14v4.5M8.5 19.5h7"/>',
    flag:
      '<path d="M6 20V4.5"/><path d="M6 5h11l-2.5 4L17 13H6"/>',
    bolt:
      '<polygon points="13,2.5 5.5,13 11.5,13 10.5,21.5 18.5,11 12.5,11"/>',
    check:
      '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    medal:
      '<circle cx="12" cy="14" r="5.5"/><path d="M8.5 3.5l3.5 5 3.5-5M6.5 3.5h11"/><circle cx="12" cy="14" r="2.2"/>',
    expand:
      '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    compress:
      '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
    tower:
      '<path d="M6 20h12M7.5 20l1-10h7l1 10M6.5 10V5.5h2.5v2h2v-2h2v2h2v-2h2.5V10z"/>',
    spark:
      '<path d="M12 2.5l1.9 6.1L20 10.5l-6.1 1.9L12 18.5l-1.9-6.1L4 10.5l6.1-1.9L12 2.5z"/><path d="M18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    hero:
      '<path d="M12 2.8l6.5 2.5v5.2c0 4.6-2.8 8.3-6.5 10.5-3.7-2.2-6.5-5.9-6.5-10.5V5.3L12 2.8z"/><path d="M12 6.8l2.6 4.2-2.6 4.2-2.6-4.2L12 6.8z"/>',
    calendar:
      '<rect x="3.5" y="5" width="17" height="15.5" rx="1.6"/><path d="M3.5 9.8h17M8 3v4M16 3v4M8.5 14h2.5M13 14h2.5M8.5 17.2h7"/>',
    mountain:
      '<path d="M2.5 19.5L9.2 7.2l4.4 6.6 2.7-3.6 5.2 9.3H2.5z"/><path d="M9.2 7.2l-1.8 3.2 2.2 1.2 1.7-1.4"/>',
    chart:
      '<path d="M4 19.5h16M6.5 19.5V12h3v7.5M10.8 19.5V7.5h3v12M15.1 19.5V10h3v9.5"/>',
    bow:
      '<path d="M6 19.5C12.5 18 17.5 13 19 6.5"/><path d="M6 19.5L19 6.5"/><path d="M4.5 15.5l4-4M14 5.5l4.8 1-1 4.8"/>',
    staff:
      '<path d="M5 19.5L15.5 9"/><circle cx="17.5" cy="7" r="2.8"/><path d="M17.5 2.5v1.2M21.8 7h-1.2M14.5 4l.9.9"/>',
    resume:
      '<polygon points="6,4.5 17,12 6,19.5" fill="currentColor" stroke="none"/><path d="M19 5v14"/>'
  };

  function icon(name, cls = '') {
    const body = SVG_PATHS[name] || SVG_PATHS.sigil;
    return `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function starsHtml(count, total = 3) {
    let out = '<span class="stars-row" aria-label="' + count + ' de ' + total + '">';
    for (let i = 0; i < total; i++) {
      out += i < count ? icon('star', 'ico-star filled') : icon('starEmpty', 'ico-star empty');
    }
    out += '</span>';
    return out;
  }

  TD.icons = {
    svg: icon,
    stars: starsHtml
  };
})(window);
