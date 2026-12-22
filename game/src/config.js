export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const LAPS = 3;
export const ROAD = 176;
export const MAX_SPEED = 370;
export const BOOST_SPEED = 509;
export const GRID = [4, 0, 1, 2, 3, 5];
export const DRIVERS = [
  // Name, chassis, shade, helmet stripe, bib and cruising speed
  ['Pip', '#ff3549', '#b20d38', '#fff6dc', '07', MAX_SPEED],
  ['Kiki', '#ff77ce', '#b32687', '#fff3fb', '21', 311],
  ['Reef', '#20b8ff', '#1352ce', '#fff35a', '86', 304],
  ['Miso', '#ffbd19', '#e47011', '#fffacd', '18', 301],
  ['Zuri', '#8ae943', '#218a53', '#fff9dc', '45', 295],
  ['Cosmo', '#a782ff', '#5a36bb', '#73fff0', '93', 307],
];
export const TURBO = 1, SLICK = 2, AEGIS = 3;
export const ITEM_NAMES = ['NO ITEM', 'TURBO CAN', 'SLICK POD', 'AEGIS ORB'];
export const INK = '#0b1b3b', SUN = '#ffde36', FOAM = '#fffdf2', AQUA = '#48f4ef';
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
export const angleDiff = a => Math.atan2(Math.sin(a), Math.cos(a));
export const ordinal = n => ['', 'ST', 'ND', 'RD', 'TH', 'TH', 'TH'][n];
export function clock(s) {
  const ticks = Math.floor(s * 1000);
  return String(Math.floor(ticks / 60000)).padStart(2, '0') + ':' +
    String(Math.floor(ticks / 1000) % 60).padStart(2, '0') + '.' +
    String(ticks % 1000).padStart(3, '0');
}
