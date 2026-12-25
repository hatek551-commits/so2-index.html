const RARITIES = {
  common:    { name: 'Common',    color: '#8c96a6', chance: 38.0, rank: 0 },
  uncommon:  { name: 'Uncommon',  color: '#5e98d9', chance: 27.0, rank: 1 },
  rare:      { name: 'Rare',      color: '#4b69ff', chance: 17.5, rank: 2 },
  epic:      { name: 'Epic',      color: '#8847ff', chance: 9.5,  rank: 3 },
  legendary: { name: 'Legendary', color: '#d32ce6', chance: 5.0,  rank: 4 },
  arcane:    { name: 'Arcane',    color: '#eb4b4b', chance: 2.3,  rank: 5 },
  nameless:  { name: 'Nameless',  color: '#ff8c00', chance: 0.7,  rank: 6 }
};

function getCaseSVG(c1, c2, badge) {
  const id = 'cs_' + Math.random().toString(36).substr(2, 6);
  return `<svg viewBox="0 0 120 90">
    <defs>
      <linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <polygon points="20,14 100,14 110,28 10,28" fill="${c2}" stroke="#111" stroke-width="2"/>
    <rect x="10" y="28" width="100" height="50" rx="5" fill="url(#${id})" stroke="#111" stroke-width="2"/>
    <rect x="10" y="42" width="100" height="6" fill="rgba(0,0,0,0.35)"/>
    <rect x="24" y="24" width="10" height="14" rx="2" fill="#d4af37" stroke="#111" stroke-width="1.5"/>
    <rect x="86" y="24" width="10" height="14" rx="2" fill="#d4af37" stroke="#111" stroke-width="1.5"/>
    <polygon points="60,36 74,52 60,68 46,52" fill="#131722" stroke="#fff" stroke-width="1.5" opacity="0.9"/>
    <text x="60" y="56" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">${badge}</text>
  </svg>`;
}

function getWeaponSVG(type, c1, c2, pat) {
  const id = 'w_' + Math.random().toString(36).substr(2, 6);
  let fillDef = '';
  if (pat === 'stripes') {
    fillDef = `<pattern id="${id}" width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <rect width="10" height="10" fill="${c1}"/><line x1="0" y1="0" x2="0" y2="10" stroke="${c2}" stroke-width="5"/>
    </pattern>`;
  } else if (pat === 'cyber') {
    fillDef = `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill="${c1}"/><polygon points="7,0 14,7 7,14 0,7" fill="${c2}" opacity="0.65"/>
    </pattern>`;
  } else if (pat === 'camo') {
    fillDef = `<pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse">
      <rect width="18" height="18" fill="${c1}"/><circle cx="5" cy="5" r="5" fill="${c2}" opacity="0.7"/><circle cx="14" cy="13" r="4" fill="#111" opacity="0.35"/>
    </pattern>`;
  } else {
    fillDef = `<linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>
    </linearGradient>`;
  }

  const shapes = {
    awm: `<path d="M4,33 L24,28 L66,28 L73,24 L116,24 L116,28 L75,29 L70,36 L48,36 L44,45 L36,45 L38,36 L11,43 L4,40 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><rect x="42" y="17" width="32" height="6" rx="2" fill="#1e222b"/><circle cx="42" cy="20" r="4" fill="#333"/><circle cx="74" cy="20" r="4" fill="#333"/>`,
    akr: `<path d="M7,36 L26,28 L78,28 L82,25 L111,27 L111,31 L82,31 L75,36 L62,36 L68,48 L59,49 L53,36 L44,36 L41,45 L34,45 L36,36 L11,43 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><rect x="45" y="25" width="22" height="3" fill="#1e222b"/>`,
    m4: `<path d="M7,32 L28,28 L82,28 L85,25 L113,26 L113,30 L85,31 L76,35 L62,35 L64,46 L56,46 L54,35 L44,35 L41,44 L34,44 L36,35 L9,40 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><rect x="38" y="22" width="28" height="5" fill="#1b1f26"/>`,
    m16: `<path d="M6,33 L27,27 L80,27 L84,24 L114,25 L114,29 L84,30 L75,35 L61,35 L63,46 L55,46 L53,35 L43,35 L40,44 L33,44 L35,35 L8,41 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><path d="M36,27 L42,21 L64,21 L68,27 Z" fill="#1b1f26"/>`,
    famas: `<path d="M12,35 L25,24 L84,24 L88,27 L108,27 L108,31 L84,32 L76,37 L30,37 L26,46 L18,46 L21,37 L12,39 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><rect x="34" y="20" width="42" height="4" fill="#1b1f26"/>`,
    fnfal: `<path d="M6,34 L26,28 L84,28 L88,25 L115,26 L115,30 L86,31 L76,36 L60,36 L62,47 L54,47 L52,36 L42,36 L39,45 L32,45 L34,36 L9,42 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/>`,
    p90: `<path d="M18,26 L92,26 L98,32 L92,40 L68,40 L62,34 L48,34 L42,44 L22,44 L18,36 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><rect x="32" y="23" width="52" height="3" fill="#222"/>`,
    mp7: `<path d="M24,25 L86,25 L94,28 L94,32 L84,32 L76,36 L58,36 L60,48 L52,48 L50,36 L38,36 L36,46 L28,46 L30,36 L24,34 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/>`,
    ump: `<path d="M16,28 L34,25 L86,25 L96,28 L96,31 L84,32 L74,36 L58,36 L62,49 L54,49 L50,36 L38,36 L35,45 L28,45 L30,36 L16,35 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/>`,
    deagle: `<path d="M34,21 L86,21 L86,32 L58,32 L52,47 L40,47 L45,32 L34,32 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><rect x="38" y="23" width="44" height="3" fill="rgba(255,255,255,0.3)"/>`,
    usp: `<path d="M28,23 L78,23 L78,31 L56,31 L51,45 L41,45 L45,31 L28,31 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><rect x="78" y="23" width="22" height="7" rx="1" fill="#1a202c" stroke="#111" stroke-width="1.2"/>`,
    g22: `<path d="M36,23 L84,23 L84,31 L58,31 L53,45 L43,45 L47,31 L36,31 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/>`,
    karambit: `<path d="M30,35 C30,22 45,15 65,18 C78,20 88,28 92,38 C82,30 70,26 55,28 C48,29 44,34 42,40 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><circle cx="32" cy="38" r="7" fill="#131722" stroke="${c1}" stroke-width="3"/>`,
    butterfly: `<path d="M55,28 L102,22 L107,27 L55,33 Z" fill="url(#${id})" stroke="#111" stroke-width="1.2"/><rect x="18" y="21" width="38" height="5" rx="2" transform="rotate(-12 35 25)" fill="#1e222b" stroke="${c2}" stroke-width="1.2"/><rect x="18" y="34" width="38" height="5" rx="2" transform="rotate(12 35 35)" fill="#1e222b" stroke="${c1}" stroke-width="1.2"/>`,
    m9: `<path d="M48,23 L103,23 L109,29 L98,35 L48,35 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><rect x="17" y="25" width="29" height="8" rx="2" fill="#1e222b"/><rect x="45" y="19" width="4" height="20" fill="#4a5568"/>`,
    jkommando: `<path d="M46,24 L104,27 L104,31 L46,34 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><rect x="18" y="25" width="28" height="8" rx="3" fill="#1e222b" stroke="${c1}" stroke-width="1.5"/>`,
    kunai: `<path d="M54,29 L78,21 L108,29 L78,37 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><rect x="30" y="27" width="24" height="4" fill="#222"/><circle cx="23" cy="29" r="6" fill="none" stroke="${c1}" stroke-width="3"/>`,
    tanto: `<path d="M46,24 L106,24 L100,34 L46,34 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><rect x="16" y="25" width="28" height="8" rx="1" fill="#1a202c" stroke="${c2}" stroke-width="1.2"/><rect x="44" y="21" width="3" height="16" fill="#d4af37"/>`,
    flip: `<path d="M52,25 C72,22 92,24 106,30 C92,34 72,35 52,33 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><path d="M16,27 L52,25 L52,33 L16,35 Z" fill="#1e222b"/>`,
    fang: `<path d="M48,26 C68,20 88,22 106,32 C88,32 68,31 48,34 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><rect x="18" y="26" width="30" height="8" rx="3" fill="#1a202c"/>`,
    daggers: `<path d="M52,18 L98,21 L88,26 L52,24 Z" fill="url(#${id})" stroke="#111" stroke-width="1.3"/><path d="M52,36 L98,39 L88,44 L52,42 Z" fill="url(#${id})" stroke="#111" stroke-width="1.3"/><circle cx="38" cy="21" r="6" fill="none" stroke="${c1}" stroke-width="3"/><circle cx="38" cy="39" r="6" fill="none" stroke="${c2}" stroke-width="3"/>`,
    stiletto: `<path d="M54,27 L108,28 L108,30 L54,32 Z" fill="url(#${id})" stroke="#111" stroke-width="1.3"/><rect x="18" y="26" width="34" height="6" rx="3" fill="#1e222b" stroke="${c1}" stroke-width="1.2"/>`,
    kukri: `<path d="M48,27 C66,22 86,18 106,26 C94,36 74,35 48,33 Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><rect x="18" y="26" width="30" height="7" rx="2" fill="#1a202c"/>`
  };

  return `<svg viewBox="0 0 120 60"><defs>${fillDef}</defs>${shapes[type] || shapes.akr}</svg>`;
}

const RAW_CASES = [
  ['origin', 'Origin Case', 100, '#2c3e50', '#4ca1af', 'ORI', [
    ['G22 "Nest"', 'g22', 'common', 15, '#4a5568', '#a0aec0', 'camo'],
    ['MP7 "Offroad"', 'mp7', 'common', 22, '#744210', '#d69e2e', 'camo'],
    ['USP "Line"', 'usp', 'uncommon', 48, '#2b6cb0', '#63b3ed', 'stripes'],
    ['AKR "Carbon"', 'akr', 'uncommon', 62, '#1a202c', '#4a5568', 'cyber'],
    ['M4 "Tiger"', 'm4', 'rare', 145, '#dd6b20', '#1a202c', 'stripes'],
    ['P90 "Ghoul"', 'p90', 'rare', 175, '#2f855a', '#9ae6b4', 'cyber'],
    ['AWM "Phoenix"', 'awm', 'epic', 430, '#c53030', '#f6ad55', 'grad'],
    ['M16 "Winged"', 'm16', 'epic', 510, '#ebf8ff', '#4299e1', 'cyber'],
    ['AKR "Treasure Hunter"', 'akr', 'legendary', 1650, '#d69e2e', '#744210', 'cyber'],
    ['M9 Bayonet "Universe"', 'm9', 'arcane', 6800, '#553c9a', '#ed64a6', 'grad'],
    ['Karambit "Claw"', 'karambit', 'arcane', 7400, '#9b2c2c', '#fc8181', 'stripes']
  ]],
  ['furious', 'Furious Case', 140, '#7b241c', '#e74c3c', 'FUR', [
    ['G22 "Frost"', 'g22', 'common', 20, '#2b6cb0', '#bee3f8', 'grad'],
    ['UMP "Cyberpunk"', 'ump', 'common', 28, '#805ad5', '#ed64a6', 'cyber'],
    ['FAMAS "Fury"', 'famas', 'uncommon', 65, '#9b2c2c', '#f56565', 'stripes'],
    ['Deagle "Red Dragon"', 'deagle', 'uncommon', 82, '#c53030', '#f6e05e', 'cyber'],
    ['AKR "Sport"', 'akr', 'rare', 190, '#e53e3e', '#edf2f7', 'stripes'],
    ['M4 "Pro"', 'm4', 'rare', 230, '#2d3748', '#f6ad55', 'cyber'],
    ['AWM "Sport V2"', 'awm', 'epic', 610, '#c53030', '#ffffff', 'stripes'],
    ['FN FAL "Tactical"', 'fnfal', 'epic', 690, '#22543d', '#68d391', 'camo'],
    ['M4 "Necromancer"', 'm4', 'legendary', 2100, '#553c9a', '#48bb78', 'cyber'],
    ['Karambit "Scratch"', 'karambit', 'arcane', 8500, '#742a2a', '#feb2b2', 'stripes'],
    ['Jkommando "Ancient"', 'jkommando', 'arcane', 7900, '#b7791f', '#faf089', 'cyber']
  ]],
  ['rival', 'Rival Case', 180, '#1a5276', '#3498db', 'RIV', [
    ['USP "2 Years"', 'usp', 'common', 26, '#2b6cb0', '#f6e05e', 'grad'],
    ['MP7 "Thorn"', 'mp7', 'common', 34, '#276749', '#68d391', 'camo'],
    ['G22 "Inferno"', 'g22', 'uncommon', 85, '#c05621', '#fbd38d', 'grad'],
    ['P90 "Pilot"', 'p90', 'uncommon', 105, '#4a5568', '#90cdf4', 'stripes'],
    ['M16 "Facet"', 'm16', 'rare', 250, '#3182ce', '#ebf8ff', 'cyber'],
    ['FAMAS "Beagle"', 'famas', 'rare', 290, '#744210', '#f6ad55', 'camo'],
    ['AWM "Gear"', 'awm', 'epic', 780, '#4a5568', '#ed8936', 'cyber'],
    ['AKR "2 Years Red"', 'akr', 'epic', 890, '#c53030', '#f6e05e', 'grad'],
    ['UMP "Beast"', 'ump', 'legendary', 2600, '#9b2c2c', '#ed64a6', 'stripes'],
    ['M9 Bayonet "Blue Blood"', 'm9', 'arcane', 10500, '#1a365d', '#63b3ed', 'grad'],
    ['Butterfly "Dragon Glass"', 'butterfly', 'arcane', 11800, '#00b5d8', '#ebf8ff', 'cyber']
  ]],
  ['fable', 'Fable Case', 240, '#4a235a', '#9b59b6', 'FAB', [
    ['Deagle "Morgana"', 'deagle', 'common', 38, '#2d3748', '#667eea', 'grad'],
    ['MP7 "Lich"', 'mp7', 'common', 46, '#234e52', '#4fd1c5', 'cyber'],
    ['M4 "Lizard"', 'm4', 'uncommon', 115, '#2f855a', '#9ae6b4', 'camo'],
    ['FN FAL "Phoenix"', 'fnfal', 'uncommon', 140, '#dd6b20', '#fefcbf', 'grad'],
    ['AKR "Worm"', 'akr', 'rare', 330, '#805ad5', '#d6bcfa', 'stripes'],
    ['USP "Pisces"', 'usp', 'rare', 380, '#2b6cb0', '#90cdf4', 'cyber'],
    ['AWM "Genesis"', 'awm', 'epic', 1020, '#2b6cb0', '#63b3ed', 'cyber'],
    ['M16 "Triumphant"', 'm16', 'epic', 1180, '#b7791f', '#fefcbf', 'grad'],
    ['M4 "Samurai"', 'm4', 'legendary', 3400, '#9b2c2c', '#fbd38d', 'stripes'],
    ['Butterfly "Legacy"', 'butterfly', 'arcane', 13500, '#d53f8c', '#f6e05e', 'grad'],
    ['Butterfly "Black Widow"', 'butterfly', 'arcane', 14200, '#1a202c', '#e53e3e', 'cyber']
  ]],
  ['scorpion', 'Scorpion Case', 320, '#641e16', '#c0392b', 'SCR', [
    ['Deagle "Venom"', 'deagle', 'common', 52, '#22543d', '#48bb78', 'grad'],
    ['G22 "Starfall"', 'g22', 'common', 64, '#322659', '#b794f4', 'cyber'],
    ['AKR "Scale"', 'akr', 'uncommon', 155, '#742a2a', '#fc8181', 'cyber'],
    ['P90 "Samurai"', 'p90', 'uncommon', 185, '#9b2c2c', '#f6e05e', 'stripes'],
    ['M4 "Night Wolf"', 'm4', 'rare', 450, '#1a365d', '#4299e1', 'grad'],
    ['FAMAS "Hull"', 'famas', 'rare', 510, '#4a5568', '#cbd5e0', 'stripes'],
    ['AWM "Dragon Glass"', 'awm', 'epic', 1450, '#00b5d8', '#ebf8ff', 'cyber'],
    ['USP "Stone Cold"', 'usp', 'epic', 1620, '#2c5282', '#bee3f8', 'grad'],
    ['AKR "Necromancer"', 'akr', 'legendary', 4600, '#553c9a', '#48bb78', 'stripes'],
    ['Karambit "Gold"', 'karambit', 'arcane', 19500, '#f6e05e', '#b7791f', 'grad'],
    ['Kunai "Poison"', 'kunai', 'arcane', 16800, '#22543d', '#68d391', 'cyber']
  ]],
  ['empire', 'Empire Case', 420, '#7d6608', '#f1c40f', 'EMP', [
    ['G22 "Monster"', 'g22', 'common', 70, '#276749', '#9ae6b4', 'camo'],
    ['UMP "Winged"', 'ump', 'common', 85, '#ebf8ff', '#63b3ed', 'grad'],
    ['M16 "Ironwill"', 'm16', 'uncommon', 210, '#4a5568', '#e2e8f0', 'stripes'],
    ['Deagle "Orochi"', 'deagle', 'uncommon', 250, '#553c9a', '#f687b3', 'cyber'],
    ['FN FAL "Leather"', 'fnfal', 'rare', 600, '#744210', '#d69e2e', 'camo'],
    ['MP7 "Blizzard"', 'mp7', 'rare', 690, '#3182ce', '#ebf8ff', 'grad'],
    ['AKR "Dragon"', 'akr', 'epic', 1950, '#c53030', '#f6e05e', 'cyber'],
    ['AWM "Boom"', 'awm', 'epic', 2200, '#dd6b20', '#fefcbf', 'stripes'],
    ['M4 "Demon"', 'm4', 'legendary', 6200, '#742a2a', '#f56565', 'cyber'],
    ['Tanto "Dojo"', 'tanto', 'arcane', 22000, '#9b2c2c', '#f6e05e', 'stripes'],
    ['Tanto "Yakuza"', 'tanto', 'arcane', 24500, '#1a202c', '#ed64a6', 'cyber']
  ]],
  ['sharp', 'Sharp Case', 550, '#145a32', '#27ae60', 'SHP', [
    ['USP "Chameleon"', 'usp', 'common', 95, '#2f855a', '#d69e2e', 'grad'],
    ['P90 "Ronin"', 'p90', 'common', 115, '#742a2a', '#cbd5e0', 'stripes'],
    ['FAMAS "Autumn"', 'famas', 'uncommon', 280, '#c05621', '#f6e05e', 'camo'],
    ['G22 "Casual"', 'g22', 'uncommon', 320, '#2b6cb0', '#edf2f7', 'stripes'],
    ['M4 "Revival"', 'm4', 'rare', 790, '#2c7a7b', '#81e6d9', 'cyber'],
    ['Deagle "Yakuza"', 'deagle', 'rare', 890, '#1a202c', '#f56565', 'cyber'],
    ['AWM "Elevation"', 'awm', 'epic', 2600, '#2b6cb0', '#f6ad55', 'grad'],
    ['AKR "Night Fury"', 'akr', 'epic', 2950, '#322659', '#9f7aea', 'cyber'],
    ['M16 "Shogun"', 'm16', 'legendary', 8400, '#9b2c2c', '#fbd38d', 'stripes'],
    ['Flip Knife "Arctic"', 'flip', 'arcane', 27000, '#3182ce', '#ebf8ff', 'grad'],
    ['Dual Daggers "Harmony"', 'daggers', 'arcane', 29500, '#d53f8c', '#4fd1c5', 'cyber']
  ]],
  ['revenge', 'Revenge Case', 750, '#512e5f', '#8e44ad', 'REV', [
    ['MP7 "Revival"', 'mp7', 'common', 130, '#285e61', '#81e6d9', 'grad'],
    ['FN FAL "Acid"', 'fnfal', 'common', 155, '#276749', '#b7791f', 'camo'],
    ['USP "Geometric"', 'usp', 'uncommon', 380, '#553c9a', '#f6ad55', 'cyber'],
    ['UMP "Cerberus"', 'ump', 'uncommon', 440, '#742a2a', '#ed8936', 'stripes'],
    ['AKR "Evolution"', 'akr', 'rare', 1100, '#2b6cb0', '#f687b3', 'cyber'],
    ['P90 "Samurai V2"', 'p90', 'rare', 1250, '#9b2c2c', '#fefcbf', 'stripes'],
    ['M4 "Minotaur"', 'm4', 'epic', 3600, '#744210', '#f56565', 'grad'],
    ['AWM "Polar Night"', 'awm', 'epic', 4100, '#1a365d', '#90cdf4', 'cyber'],
    ['Deagle "Aureate"', 'deagle', 'legendary', 11500, '#b7791f', '#fefcbf', 'grad'],
    ['Fang "Flare"', 'fang', 'arcane', 36000, '#c53030', '#f6e05e', 'grad'],
    ['Stiletto "Damascus"', 'stiletto', 'arcane', 39000, '#4a5568', '#edf2f7', 'stripes']
  ]],
  ['sunstrike', 'Sunstrike Case', 1000, '#9c640c', '#f39c12', 'SUN', [
    ['G22 "Lion"', 'g22', 'common', 175, '#b7791f', '#faf089', 'grad'],
    ['FAMAS "Handcraft"', 'famas', 'common', 210, '#744210', '#fbd38d', 'camo'],
    ['M16 "Needles"', 'm16', 'uncommon', 520, '#22543d', '#9ae6b4', 'stripes'],
    ['MP7 "Palace"', 'mp7', 'uncommon', 600, '#975a16', '#fefcbf', 'cyber'],
    ['Deagle "Piranha"', 'deagle', 'rare', 1480, '#2b6cb0', '#f56565', 'cyber'],
    ['FN FAL "Basilisk"', 'fnfal', 'rare', 1690, '#276749', '#f6e05e', 'stripes'],
    ['AKR "Scylla"', 'akr', 'epic', 4900, '#553c9a', '#63b3ed', 'cyber'],
    ['M4 "Sunset"', 'm4', 'epic', 5500, '#dd6b20', '#ed64a6', 'grad'],
    ['AWM "Sunstrike"', 'awm', 'legendary', 15500, '#d69e2e', '#e53e3e', 'grad'],
    ['Kukri "Ares"', 'kukri', 'arcane', 48000, '#9b2c2c', '#f6e05e', 'stripes'],
    ['Fang "Obsidian"', 'fang', 'arcane', 52000, '#1a202c', '#805ad5', 'cyber']
  ]],
  ['nameless', 'Nameless Case', 2500, '#1c2833', '#ff8c00', 'NML', [
    ['USP "Genesis"', 'usp', 'rare', 950, '#2b6cb0', '#90cdf4', 'cyber'],
    ['M16 "Sharpshooter"', 'm16', 'rare', 1200, '#4a5568', '#f6ad55', 'stripes'],
    ['AKR "Fabric Storm"', 'akr', 'epic', 3200, '#553c9a', '#d6bcfa', 'cyber'],
    ['M4 "Grand Prix"', 'm4', 'epic', 3900, '#c53030', '#ffffff', 'stripes'],
    ['AWM "V2"', 'awm', 'legendary', 9500, '#dd6b20', '#fefcbf', 'grad'],
    ['Deagle "Dragon Glass"', 'deagle', 'legendary', 11000, '#00b5d8', '#ebf8ff', 'cyber'],
    ['Karambit "Universe"', 'karambit', 'arcane', 42000, '#553c9a', '#ed64a6', 'grad'],
    ['Butterfly "Fire Storm"', 'butterfly', 'arcane', 46000, '#c53030', '#f6e05e', 'cyber'],
    ['AWM "Treasure Hunter"', 'awm', 'nameless', 120000, '#f6e05e', '#dd6b20', 'cyber'],
    ['M9 Bayonet "Dragon Glass"', 'm9', 'nameless', 150000, '#00b5d8', '#ffffff', 'grad'],
    ['Karambit "Nameless Gold"', 'karambit', 'nameless', 200000, '#ff8c00', '#fefcbf', 'stripes']
  ]]
];

const CASES = RAW_CASES.map(c => ({
  id: c[0],
  name: c[1],
  price: c[2],
  c1: c[3],
  c2: c[4],
  badge: c[5],
  items: c[6].map(it => ({
    name: it[0],
    type: it[1],
    rarity: it[2],
    price: it[3],
    c1: it[4],
    c2: it[5],
    pat: it[6]
  }))
}));

const ALL_SKINS = [];
const seenSkinNames = new Set();
CASES.forEach(c => {
  c.items.forEach(it => {
    if (!seenSkinNames.has(it.name)) {
      seenSkinNames.add(it.name);
      ALL_SKINS.push(it);
    }
  });
});
ALL_SKINS.sort((a, b) => a.price - b.price);

const ACHIEVEMENTS = [
  { id: 'open_1',   title: 'Новичок',          desc: 'Открой свой первый кейс',         req: s => s.stats.opened >= 1,    rew: 300 },
  { id: 'open_25',  title: 'Любитель кейсов',  desc: 'Открой 25 кейсов',                req: s => s.stats.opened >= 25,   rew: 1500 },
  { id: 'open_100', title: 'Кейс-маньяк',      desc: 'Открой 100 кейсов',               req: s => s.stats.opened >= 100,  rew: 6000 },
  { id: 'upg_1',    title: 'Первый апгрейд',   desc: 'Успешно сделай 1 апгрейд',        req: s => s.stats.upgrades >= 1,  rew: 800 },
  { id: 'upg_10',   title: 'Мастер риска',     desc: 'Сделай 10 успешных апгрейдов',    req: s => s.stats.upgrades >= 10, rew: 5000 },
  { id: 'craft_1',  title: 'Контрактник',      desc: 'Скрафти 1 скин по контракту',     req: s => s.stats.crafts >= 1,    rew: 1000 },
  { id: 'arc_1',    title: 'Владелец Arcane',  desc: 'Выбей или получи Arcane скин',    req: s => s.stats.arcanes >= 1,   rew: 7500 },
  { id: 'nml_1',    title: 'Легенда Nameless', desc: 'Получи скин редкости Nameless',   req: s => s.stats.nameless >= 1,  rew: 25000 },
  { id: 'idx_25',   title: 'Коллекционер',     desc: 'Открой 25 скинов в Индексе',      req: s => s.unlocked.length >= 25, rew: 4000 },
  { id: 'idx_60',   title: 'Хранитель музея',  desc: 'Открой 60 скинов в Индексе',      req: s => s.unlocked.length >= 60, rew: 15000 }
];

const PROMO_CODES = {
  'SO2': 5000,
  'STANDOFF': 10000,
  'KNIFE': 15000,
  'NAMELESS': 35000,
  'GOLD': 3000
};
