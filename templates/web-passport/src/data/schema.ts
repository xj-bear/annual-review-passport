export interface IdentityCard {
  code: string;
  heading: string;
  lines: string[];
}

export interface StampItem {
  id: string;
  code: string;
  title: string;
  tag: string;
  detail: string;
  color: string;
  rotation: number;
}

export interface PivotNote {
  phase: string;
  note: string;
  tone: 'warn' | 'good';
}

export interface MakerLogStep {
  step: string;
  title: string;
  desc: string;
  level: 1 | 2 | 3 | 4;
}

export interface CompareCard {
  badge: string;
  big: string;
  sub: string;
  foot: string;
  bullets: string[];
}

export interface MarathonNode {
  meter: string;
  title: string;
  detail: string;
  descLines: string[];
  positionPct: number;
}

export interface VisaItem {
  id: string;
  stampTop: string;
  title: string;
  subtitle: string;
  subLines: string[];
  bg: string;
  accent: string;
  detail: string;
}

export interface PipelineStep {
  id: string;
  step: string;
  label: string;
  shortLabel: string;
  sub: string;
  role: 'auto' | 'human';
  heightPct: number;
  detail: string;
}

export interface AdvisorRow {
  code: string;
  en: string;
  label: string;
  text: string;
  color: string;
}

export interface AdvisorRole {
  id: string;
  name: string;
  tag: string;
  color: string;
  lines: string[];
  rows: AdvisorRow[];
}

export interface HappyGroup {
  code: string;
  title: string;
  body: string;
}

export interface SummaryMetric {
  value: string;
  sub: string;
  pill: string;
  bg: string;
  fg: string;
}

export interface ArchiveStat {
  value: string;
  label: string;
  sub: string;
  color: string;
}

export interface ArchiveTag {
  id: string;
  tag: string;
  desc: string;
  summary: string;
  samples: string[];
  color: string;
  bg: string;
  rotation: number;
}

export interface EggFortune {
  tag: string;
  color: string;
  tape: string;
  text: string;
  lines: string[];
}

export interface ArticleSection {
  heading?: string;
  paragraphs: string[];
}

export interface ReviewData {
  meta: {
    ownerName: string;
    ownerEn: string;
    year: string;
    nextYear: string;
    passportNo: string;
    title: string;
    author: string;
    digest: string;
    themeTag: string;
    subtitle: string;
    oneLineSummary: string;
    brandName: string;
    homeUrl: string;
    homeLabel: string;
    sourceUrl: string;
    theme?: string;
  };
  assets: {
    portraitPhoto: string;
    originPhoto: string;
    writingPhoto: string;
    lifePhoto: string;
    qrCode: string;
    footerBanner: string;
    isoArchive: string;
    stickers: {
      storybook: string;
      workflow: string;
      context: string;
    };
  };
  cover: {
    kicker: string;
    titleLines: string[];
    tagline: string;
    pill: string;
    subtitle: string;
    tapHint: string;
    tapSub: string;
    afterHint: string;
    peekTop: string;
    peekSide: string;
    edgeCode: string;
  };
  opening: {
    chapterLabel: string;
    title: string;
    helloTag: string;
    summaryNote: string;
    portraitCaption: string;
    portraitDate: string;
    identityCards: IdentityCard[];
    mrzLine1: string;
    mrzLine2: string;
    stampsTitle: string;
    stampsSubtitle: string;
    stamps: StampItem[];
  };
  origin: {
    chapterLabel: string;
    title: string;
    heroNumber: string;
    heroHeadlineLines: string[];
    originSummary: string;
    photoCaption: string;
    photoDate: string;
    introLines: string[];
    badges: string[];
    rightKicker: string;
    yearFrom: string;
    yearTo: string;
    rightHeading: string;
    rightBody: string;
    pivotNotes: PivotNote[];
    flapTitleLines: string[];
    flapSubtitleLines: string[];
    flapHeader: string;
    flapHeading: string;
    flapFooterTag: string;
    steps: MakerLogStep[];
    stampTop: string;
    stampMain: string;
  };
  breakthrough: {
    chapterLabel: string;
    title: string;
    heroValue: string;
    heroSub: string;
    badgeCode: string;
    badgeDescLines: string[];
    leftFootnote: string;
    trackPrefix: string;
    receiptTitle: string;
    receiptItems: [string, string][];
    receiptStamp: string;
    receiptStampSub: string;
    wechatMetrics: {
      value: string;
      label: string;
      sub: string;
      bg: string;
      fg: string;
      accent: string;
    }[];
    compare: {
      after: CompareCard;
      before: CompareCard;
    };
    trackTitle: string;
    nodes: MarathonNode[];
  };
  system: {
    chapterLabel: string;
    title: string;
    heroValue: string;
    heroSubLines: string[];
    mantra: string;
    mantraNote: string;
    rightTitle: string;
    rightSub: string;
    visas: VisaItem[];
  };
  rhythm: {
    chapterLabel: string;
    title: string;
    leftLead: string;
    leftHero: string;
    leftDesc: string;
    clockLabel: string;
    clockValue: string;
    peakHours: number[];
    secondaryHours: number[];
    sideProjects: string;
    streakLabel: string;
    streakValue: string;
    streakUnit: string;
    streakSub: string;
    postcardCaption: string;
    postcardDate: string;
    postcardTop: string;
    postcardTitle: string;
    postcardSub: string;
    wechatStats: { value: string; label: string }[];
    chartTitle: string;
    legendAuto: string;
    legendHuman: string;
    pipeline: PipelineStep[];
    note: string;
  };
  life: {
    chapterLabel: string;
    title: string;
    leftHeading: string;
    leftDesc: string;
    leftFootnote: string;
    advisors: AdvisorRole[];
    rightKicker: string;
    rightHeadingLines: string[];
    photoCaption: string;
    photoDate: string;
    happyTitle: string;
    happyGroups: HappyGroup[];
    happyItems: [string, string][];
    rightFootnote: string;
    badgeBig: string;
    badgeSub: string;
  };
  summary: {
    chapterLabel: string;
    leftHeadingLines: string[];
    metrics: SummaryMetric[];
    leftFooter: string;
    headlineLines: string[];
    closingTitle: string;
    closingQuote: string;
    closingLines: string[];
    exitStampTop: string;
    exitStampMain: string;
    exitStampSub: string;
    waxStampTop: string;
    waxStampMain: string;
  };
  archive: {
    enabled: boolean;
    chapterLabel: string;
    title: string;
    subtitle: string;
    stats: ArchiveStat[];
    tagsTitle: string;
    tags: ArchiveTag[];
    rightKicker: string;
    rightTitle: string;
    cardName: string;
    cardHint: string;
    valueNote: string;
    homeButtonText: string;
    wechatBottomHint: string;
  };
  backCover: {
    headlineLines: string[];
    yearSpan: string;
    videoUrl: string;
    videoReelLabel: string;
    eggTabLabel: string;
    eggButtonHint: string;
    eggCoverTitle: string;
    eggCoverSub: string;
    eggFortunes: EggFortune[];
    backHint: string;
    footerCtaBadge: string;
    footerCtaTitle: string;
    footerCtaSub: string;
  };
  fullArticle: {
    sections: ArticleSection[];
  };
}
