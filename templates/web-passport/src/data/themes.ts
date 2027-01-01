export type ThemeId =
  | 'forest-passport'
  | 'warm-journal'
  | 'midnight-studio'
  | 'editorial-mono';

export interface ThemePalette {
  id: ThemeId;
  name: string;
  desc: string;
  matCenter: string;
  matMid: string;
  matEdge: string;
  matLine: string;
  matLineSoft: string;
  navyLeather: string;
  navyLeatherDark: string;
  navyLeatherEdge: string;
  leatherStart: string;
  leatherMid: string;
  leatherEnd: string;
  foilSilver: string;
  paperCream: string;
  paperCoral: string;
  paperMustard: string;
  paperRoyal: string;
  paperMint: string;
  paperCharcoal: string;
  paperWhite: string;
  inkDark: string;
  inkMuted: string;
  accentCobalt: string;
  accentGold: string;
}

export const THEMES: ThemePalette[] = [
  {
    id: 'forest-passport',
    name: '经典墨绿手帐',
    desc: '复古墨绿切割垫 + 藏青皮革 + 撞色纸页',
    matCenter: '#477256',
    matMid: '#3a6148',
    matEdge: '#294634',
    matLine: 'rgba(235, 245, 236, 0.24)',
    matLineSoft: 'rgba(235, 245, 236, 0.11)',
    navyLeather: '#27346e',
    navyLeatherDark: '#19224d',
    navyLeatherEdge: '#35458b',
    leatherStart: '#324388',
    leatherMid: '#243068',
    leatherEnd: '#1b2450',
    foilSilver: '#dbe3f0',
    paperCream: '#f4f0e6',
    paperCoral: '#e86f6f',
    paperMustard: '#f1ca54',
    paperRoyal: '#4b5ae4',
    paperMint: '#84cfaf',
    paperCharcoal: '#1a1d23',
    paperWhite: '#faf8f3',
    inkDark: '#17191e',
    inkMuted: '#5a5d66',
    accentCobalt: '#3c4be0',
    accentGold: '#e5be54',
  },
  {
    id: 'warm-journal',
    name: '暖杏纸感',
    desc: '胡桃木色桌面 + 酒红布纹封面 + 暖杏纸张',
    matCenter: '#7b624e',
    matMid: '#66503f',
    matEdge: '#49382c',
    matLine: 'rgba(246, 237, 226, 0.24)',
    matLineSoft: 'rgba(246, 237, 226, 0.11)',
    navyLeather: '#652b36',
    navyLeatherDark: '#491d26',
    navyLeatherEdge: '#8f4855',
    leatherStart: '#7e3a46',
    leatherMid: '#652b36',
    leatherEnd: '#491d26',
    foilSilver: '#f3e4d8',
    paperCream: '#fbf5ec',
    paperCoral: '#de7e59',
    paperMustard: '#ebc367',
    paperRoyal: '#506d84',
    paperMint: '#86b094',
    paperCharcoal: '#2a211c',
    paperWhite: '#fffdf9',
    inkDark: '#221b17',
    inkMuted: '#6b5e55',
    accentCobalt: '#506d84',
    accentGold: '#e3b45a',
  },
  {
    id: 'midnight-studio',
    name: '午夜靛蓝',
    desc: '深海靛蓝底垫 + 曜夜封面 + 青蓝高对比',
    matCenter: '#2b3b52',
    matMid: '#1e2b3e',
    matEdge: '#131c2b',
    matLine: 'rgba(220, 232, 248, 0.22)',
    matLineSoft: 'rgba(220, 232, 248, 0.1)',
    navyLeather: '#1d2650',
    navyLeatherDark: '#111633',
    navyLeatherEdge: '#3d4e96',
    leatherStart: '#262f5e',
    leatherMid: '#192044',
    leatherEnd: '#111633',
    foilSilver: '#dce6fa',
    paperCream: '#f2f4f9',
    paperCoral: '#ef6672',
    paperMustard: '#f4bd4f',
    paperRoyal: '#434ee6',
    paperMint: '#4fd1c5',
    paperCharcoal: '#111827',
    paperWhite: '#fafbfe',
    inkDark: '#121826',
    inkMuted: '#536075',
    accentCobalt: '#434ee6',
    accentGold: '#f2c14e',
  },
  {
    id: 'editorial-mono',
    name: '极简黑白红',
    desc: '炭灰印刷台 + 哑光黑封面 + 朱砂红点缀',
    matCenter: '#484a4d',
    matMid: '#383a3d',
    matEdge: '#252628',
    matLine: 'rgba(235, 235, 232, 0.22)',
    matLineSoft: 'rgba(235, 235, 232, 0.1)',
    navyLeather: '#1b1c1f',
    navyLeatherDark: '#101113',
    navyLeatherEdge: '#45484f',
    leatherStart: '#2a2c30',
    leatherMid: '#1a1b1e',
    leatherEnd: '#101113',
    foilSilver: '#ecece9',
    paperCream: '#f6f5f0',
    paperCoral: '#d64541',
    paperMustard: '#e2ddd0',
    paperRoyal: '#22252a',
    paperMint: '#c7cdc9',
    paperCharcoal: '#141517',
    paperWhite: '#fdfcf9',
    inkDark: '#141517',
    inkMuted: '#5b5e64',
    accentCobalt: '#22252a',
    accentGold: '#e6e2d6',
  },
];

export function resolveTheme(themeId?: string): ThemePalette {
  return THEMES.find((t) => t.id === themeId) ?? THEMES[0];
}

export function applyThemeCssVars(theme: ThemePalette): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--mat-bg-center', theme.matCenter);
  root.style.setProperty('--mat-bg-mid', theme.matMid);
  root.style.setProperty('--mat-bg-edge', theme.matEdge);
  root.style.setProperty('--mat-line', theme.matLine);
  root.style.setProperty('--mat-line-soft', theme.matLineSoft);
  root.style.setProperty('--navy-leather', theme.navyLeather);
  root.style.setProperty('--navy-leather-dark', theme.navyLeatherDark);
  root.style.setProperty('--navy-leather-edge', theme.navyLeatherEdge);
  root.style.setProperty('--leather-start', theme.leatherStart);
  root.style.setProperty('--leather-mid', theme.leatherMid);
  root.style.setProperty('--leather-end', theme.leatherEnd);
  root.style.setProperty('--foil-silver', theme.foilSilver);
  root.style.setProperty('--paper-cream', theme.paperCream);
  root.style.setProperty('--paper-coral', theme.paperCoral);
  root.style.setProperty('--paper-mustard', theme.paperMustard);
  root.style.setProperty('--paper-royal', theme.paperRoyal);
  root.style.setProperty('--paper-mint', theme.paperMint);
  root.style.setProperty('--paper-charcoal', theme.paperCharcoal);
  root.style.setProperty('--paper-white', theme.paperWhite);
  root.style.setProperty('--ink-dark', theme.inkDark);
  root.style.setProperty('--ink-muted', theme.inkMuted);
  root.style.setProperty('--accent-cobalt', theme.accentCobalt);
  root.style.setProperty('--accent-gold', theme.accentGold);
}
