/* Maskot Rimau (SVG). HARIMAU.svg(mood): senang, gembira, oops, fikir. HARIMAU.ikon(nama, saiz): ikon garis. */
(function () {
  'use strict';
  var O = '#f59332', OG = '#b8570f', K = '#ffe6c7', T = '#2b1a12';
  function mata(m) {
    return [45, 75].map(function (x) {
      if (m === 'gembira') return '<path d="M' + (x - 6) + ' 47 Q' + x + ' 38 ' + (x + 6) + ' 47" fill="none" stroke="' + T + '" stroke-width="3.6" stroke-linecap="round"/>';
      if (m === 'oops') return '<path d="M' + (x - 5) + ' 41 l10 8 M' + (x + 5) + ' 41 l-10 8" stroke="' + T + '" stroke-width="3.4" stroke-linecap="round"/>';
      var g = m === 'fikir' ? 2 : 0;
      return '<g class="mata"><ellipse cx="' + (x + g) + '" cy="' + (45 - g) + '" rx="5" ry="6.4" fill="' + T + '"/><circle cx="' + (x + 1.8 + g) + '" cy="' + (42.6 - g) + '" r="1.9" fill="#fff"/></g>';
    }).join('');
  }
  function mulut(m) {
    var h = '<path d="M55.5 55 h9 l-4.5 5 z" fill="' + T + '" stroke="' + T + '" stroke-width="1.5" stroke-linejoin="round"/>';
    if (m === 'gembira') return h + '<path d="M50 62 Q60 78 70 62 Q60 66 50 62 Z" fill="#8c2f1b" stroke="' + T + '" stroke-width="2.4" stroke-linejoin="round"/>';
    if (m === 'oops') return h + '<path d="M52 69 Q60 62 68 69" fill="none" stroke="' + T + '" stroke-width="2.8" stroke-linecap="round"/>';
    return h + '<path d="M50 62 Q55 68 60 62 Q65 68 70 62" fill="none" stroke="' + T + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function badan(m) {
    var a = m === 'gembira' ? '<path d="M35 82 Q20 78 17 64" /><path d="M85 82 Q100 78 103 64"/>' : '<path d="M36 84 Q27 90 30 97"/><path d="M84 84 Q93 90 90 97"/>';
    return '<g fill="none" stroke="' + OG + '" stroke-width="13" stroke-linecap="round">' + a + '</g><g fill="none" stroke="' + O + '" stroke-width="8.5" stroke-linecap="round">' + a + '</g>' +
      '<path d="M36 100 Q34 76 60 74 Q86 76 84 100 Z" fill="' + O + '" stroke="' + OG + '" stroke-width="2.6"/><path d="M47 100 Q46 84 60 83 Q74 84 73 100 Z" fill="' + K + '"/>' +
      [32, 88].map(function (x) { return '<circle cx="' + x + '" cy="18" r="11" fill="' + O + '" stroke="' + OG + '" stroke-width="2.6"/><circle cx="' + x + '" cy="19" r="5.6" fill="#ffb9a1"/>'; }).join('') +
      '<rect x="20" y="13" width="80" height="66" rx="32" fill="' + O + '" stroke="' + OG + '" stroke-width="2.6"/>' +
      '<ellipse cx="60" cy="63" rx="21" ry="14.5" fill="' + K + '"/>' +
      '<g fill="' + T + '"><path d="M56.5 14.5 h7 L60 30 Z"/><path d="M43 16 l6-1 1.4 11 Z"/><path d="M77 16 l-6-1 -1.4 11 Z"/><path d="M21.4 39 v7.5 L33 42.5 Z"/><path d="M21.6 53 v7.5 L32 56.5 Z"/><path d="M98.6 39 v7.5 L87 42.5 Z"/><path d="M98.4 53 v7.5 L88 56.5 Z"/></g>' +
      '<ellipse cx="35" cy="58" rx="5" ry="3.2" fill="#ff8d6b" opacity=".65"/><ellipse cx="85" cy="58" rx="5" ry="3.2" fill="#ff8d6b" opacity=".65"/>' + mata(m) + mulut(m);
  }
  var I = {
    kembali: '<path d="M15 5l-7 7 7 7"/>', bunyi: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', senyap: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
    petunjuk: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.6 1 1.3 1 2.1h5c0-.8.3-1.5 1-2.1A6 6 0 0 0 12 3z"/>', padam: '<path d="M21 5H9l-6 7 6 7h12z"/><path d="M12 9l5 6M17 9l-5 6"/>',
    semak: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', main: '<path d="M7 5l12 7-12 7z"/>', seterusnya: '<path d="M5 12h14M13 6l6 6-6 6"/>', ulang: '<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5"/>', silang: '<path d="M6 6l12 12M18 6L6 18"/>',
    bintang: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.300l-5.500 2.900 1-6.200L3 9.600l6.200-.9z"/>'
  };
  window.HARIMAU = {
    badan: badan,
    svg: function (m) { return '<svg viewBox="0 0 120 102" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Rimau">' + badan(m || 'senang') + '</svg>'; },
    ikon: function (n, s) { return '<svg class="ik" width="' + (s || 22) + '" height="' + (s || 22) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>'; }
  };
})();
