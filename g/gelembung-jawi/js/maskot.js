/* Hiasan menu: Rimau dengan gelembung huruf Jawi */
(function (root) {
  'use strict';
  const COL = ['#8fd3ff', '#ffd27a', '#b6f0a0', '#ffb3c7', '#d3b8ff', '#9ff0e0'];
  function hero(m) {
    const b = (x, y, r, v, i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${COL[i]}" fill-opacity=".9" stroke="#fff" stroke-opacity=".9" stroke-width="2"/><ellipse cx="${x - r * .35}" cy="${y - r * .5}" rx="${r * .28}" ry="${r * .15}" fill="#fff" opacity=".8" transform="rotate(-30 ${x - r * .35} ${y - r * .5})"/><text x="${x}" y="${y + r * .32}" text-anchor="middle" font-family="Jawi" font-size="${r * 1.05}" font-weight="700" fill="#14304a">${v}</text>`;
    return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Rimau">${b(38, 36, 24, 'ب', 0)}${b(98, 22, 20, 'ج', 1)}${b(172, 32, 25, 'ڠ', 2)}${b(212, 84, 20, 'س', 3)}${b(24, 90, 19, 'و', 4)}<g transform="translate(60 52)">${root.HARIMAU.badan(m || 'gembira')}</g></svg>`;
  }
  root.Rimau = { svg: root.HARIMAU.svg, hero, COL };
})(window);
