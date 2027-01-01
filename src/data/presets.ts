import type { InputChannel, LanguageOption } from '../types/security';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'th', label: 'Thai', nativeLabel: 'ภาษาไทย' },
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'zh', label: 'Chinese (Simplified)', nativeLabel: '简体中文' },
  { code: 'zh-TW', label: 'Chinese (Traditional)', nativeLabel: '繁體中文' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語' },
  { code: 'ko', label: 'Korean', nativeLabel: '한국어' },
  { code: 'vi', label: 'Vietnamese', nativeLabel: 'Tiếng Việt' },
  { code: 'id', label: 'Indonesian', nativeLabel: 'Bahasa Indonesia' },
  { code: 'ms', label: 'Malay', nativeLabel: 'Bahasa Melayu' },
  { code: 'my', label: 'Burmese', nativeLabel: 'မြန်မာဘာသာ' },
  { code: 'km', label: 'Khmer', nativeLabel: 'ភាសាខ្មែរ' },
  { code: 'lo', label: 'Lao', nativeLabel: 'ພາສາລາວ' },
  { code: 'tl', label: 'Tagalog', nativeLabel: 'Tagalog' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية' },
  { code: 'fr', label: 'French', nativeLabel: 'Français' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português' },
  { code: 'ru', label: 'Russian', nativeLabel: 'Русский' },
];

export interface ThreatPreset {
  id: string;
  channel: InputChannel;
  titleEn: string;
  titleTh: string;
  summaryEn: string;
  summaryTh: string;
  payload: string;
}

export const THREAT_PRESETS: ThreatPreset[] = [
  {
    id: 'generic-prize-url',
    channel: 'url',
    titleEn: 'Suspicious Unencrypted Prize URL',
    titleTh: 'ลิงก์ต้องสงสัยแอบอ้างแจกรางวัล',
    summaryEn: 'Generic http:// link on a high-risk domain asking for urgent confirmation.',
    summaryTh: 'ลิงก์ http:// ทั่วไปที่เร่งให้กดยืนยันรับรางวัลภายในเวลาที่กำหนด',
    payload:
      'http://free-prize-claim-example.xyz/claim?code=88421 — Notice: You have been selected for an urgent cash reward. Open this link within 60 minutes and enter your account password and one-time verification code to claim.',
  },
  {
    id: 'generic-accessibility-apk',
    channel: 'app',
    titleEn: 'Unknown Installer + Screen-Control Prompt',
    titleTh: 'ไฟล์ติดตั้งไม่รู้จัก + ขอเปิดควบคุมหน้าจอ',
    summaryEn: 'Generic script asking to sideload an .apk and enable Accessibility / Switch Control.',
    summaryTh: 'ข้อความหลอกให้ติดตั้งไฟล์ .apk และเปิดสิทธิ์การช่วยเหลือการเข้าถึง',
    payload:
      'Unknown sender instructs installing "helper-update-example.apk" directly from a web link outside the official marketplace, then opening Settings > Accessibility > Universal Switch / Switch Control and granting full-screen overlay permission while keeping the screen unlocked.',
  },
  {
    id: 'generic-urgent-message',
    channel: 'message',
    titleEn: 'Urgent Account Warning Message',
    titleTh: 'ข้อความเร่งด่วนข่มขู่ให้ยืนยันตัวตน',
    summaryEn: 'Generic high-pressure SMS requesting a one-time code or personal details.',
    summaryTh: 'ข้อความสร้างความเร่งด่วนและขอรหัสยืนยันแบบใช้ครั้งเดียว',
    payload:
      'แจ้งเตือนด่วน: บัญชีทั่วไปของคุณจะถูกระงับชั่วคราวภายใน 2 ชั่วโมง กรุณาส่งรหัสยืนยัน OTP และกดยืนยันข้อมูลส่วนตัวผ่านลิงก์ http://verify-account-example.top/login ทันที',
  },
  {
    id: 'safe-generic-text',
    channel: 'message',
    titleEn: 'Safe Generic Personal Message',
    titleTh: 'ข้อความทั่วไปที่ปลอดภัย',
    summaryEn: 'Plain everyday message with no links, downloads, or credential requests.',
    summaryTh: 'ข้อความนัดหมายธรรมดา ไม่มีลิงก์ ไม่มีไฟล์ติดตั้ง และไม่ขอรหัสใด ๆ',
    payload:
      'สวัสดีครับ พรุ่งนี้ช่วงบ่ายสองโมงเจอกันที่ห้องประชุมชั้น 2 เพื่อสรุปรายละเอียดเอกสารประจำสัปดาห์นะครับ หากต้องการปรับเวลาสามารถแจ้งกลับได้เลยครับ',
  },
];

export interface PortfolioLinkItem {
  id: string;
  titleEn: string;
  titleTh: string;
  descriptionEn: string;
  descriptionTh: string;
  url: string;
  fileSlug: string;
}

export const PORTFOLIO_LINKS: PortfolioLinkItem[] = [
  {
    id: 'mangmee-ai-web',
    titleEn: 'Mangmee AI Web System',
    titleTh: 'ระบบเว็บ Mangmee AI',
    descriptionEn: 'Independent AI-powered web platform designed and maintained by the developer.',
    descriptionTh: 'เว็บแพลตฟอร์มอัจฉริยะที่พัฒนาและออกแบบโดยผู้พัฒนาอิสระ',
    url: 'https://mangmee-a-partner-samsung-life-chai.vercel.app',
    fileSlug: 'mangmee-ai-web-system',
  },
  {
    id: 'github-profile',
    titleEn: 'GitHub Developer Profile',
    titleTh: 'โปรไฟล์นักพัฒนา GitHub',
    descriptionEn: 'Source code repositories, experiments, and independent engineering projects.',
    descriptionTh: 'คลังซอร์สโค้ดและผลงานการพัฒนาซอฟต์แวร์อิสระ',
    url: 'https://github.com/nukangkanokon-arch',
    fileSlug: 'github-developer-profile',
  },
  {
    id: 'youtube-channel',
    titleEn: 'Official YouTube Channel',
    titleTh: 'ช่อง YouTube อย่างเป็นทางการ',
    descriptionEn: 'Video demonstrations, technology walkthroughs, and project updates.',
    descriptionTh: 'วิดีโอสาธิตการใช้งาน นวัตกรรม และอัปเดตผลงานล่าสุด',
    url: 'https://www.youtube.com/@nukang.kanokon',
    fileSlug: 'official-youtube-channel',
  },
  {
    id: 'tiktok-channel',
    titleEn: 'Official TikTok Channel',
    titleTh: 'ช่อง TikTok อย่างเป็นทางการ',
    descriptionEn: 'Short-form educational clips and practical digital safety tips.',
    descriptionTh: 'คลิปสั้นให้ความรู้ด้านเทคโนโลยีและความปลอดภัยดิจิทัล',
    url: 'https://www.tiktok.com/@nukang.kanokon',
    fileSlug: 'official-tiktok-channel',
  },
  {
    id: 'x-profile',
    titleEn: 'Official X Profile',
    titleTh: 'โปรไฟล์ X อย่างเป็นทางการ',
    descriptionEn: 'Public announcements, notes, and independent project releases.',
    descriptionTh: 'ประกาศ ข่าวสาร และการเปิดตัวโปรเจกต์ใหม่ของผู้พัฒนา',
    url: 'https://x.com/Kanokon261987',
    fileSlug: 'official-x-profile',
  },
];

export interface UiCopy {
  navAnalyzer: string;
  navHistory: string;
  navDefenseLayers: string;
  navPortfolio: string;
  newScan: string;
  recentScans: string;
  noRecentScans: string;
  privacyBadgeTitle: string;
  privacyBadgeDesc: string;
  heroTitle: string;
  heroSubtitle: string;
  inputLabel: string;
  inputPlaceholder: string;
  channelAuto: string;
  channelMessage: string;
  channelUrl: string;
  channelApp: string;
  outputLanguageLabel: string;
  attachScreenshot: string;
  removeScreenshot: string;
  screenshotHint: string;
  testScenariosLabel: string;
  analyzeButton: string;
  analyzingButton: string;
  clearButton: string;
  verdictTitle: string;
  immediateActionLabel: string;
  layerMatrixTitle: string;
  indicatorsTitle: string;
  noIndicators: string;
  remediationTitle: string;
  safeTipTitle: string;
  copyReport: string;
  copiedReport: string;
  exportJson: string;
  emptyReportTitle: string;
  emptyReportDesc: string;
  historyTitle: string;
  historySubtitle: string;
  searchHistoryPlaceholder: string;
  filterAll: string;
  clearHistory: string;
  emptyHistoryTitle: string;
  emptyHistoryDesc: string;
  openReport: string;
  deleteEntry: string;
  layersGuideTitle: string;
  layersGuideSubtitle: string;
  testInAnalyzer: string;
  portfolioTitle: string;
  portfolioSubtitle: string;
  portfolioAttribution: string;
  portfolioBio: string;
  portfolioLinksHeading: string;
  portfolioPrivacyNote: string;
  copyLink: string;
  copiedLink: string;
  downloadQr: string;
  openLink: string;
  uiLanguageLabel: string;
  themeLabel: string;
  lightMode: string;
  darkMode: string;
}

export const UI_COPY: Record<'en' | 'th', UiCopy> = {
  en: {
    navAnalyzer: 'Threat Analyzer',
    navHistory: 'Scan History',
    navDefenseLayers: 'Defense Layers',
    navPortfolio: 'Official Portfolio',
    newScan: 'New Scan',
    recentScans: 'Recent Scans',
    noRecentScans: 'No scans recorded yet.',
    privacyBadgeTitle: 'Privacy-First',
    privacyBadgeDesc:
      'Your inputs are analyzed privately and never stored on external servers. Scan history stays only inside your own browser.',
    heroTitle: 'Multi-Layered Threat Inspection',
    heroSubtitle:
      'Check suspicious messages, links, unknown app descriptions, or screenshots across four independent defense layers before taking action.',
    inputLabel: 'Target Content (Text, URL, or App Behavior)',
    inputPlaceholder:
      'Paste a suspicious message, URL, unknown installer prompt, or describe what an unverified sender asked you to enable...',
    channelAuto: 'Auto Detect',
    channelMessage: 'Message',
    channelUrl: 'URL / Link',
    channelApp: 'App / File',
    outputLanguageLabel: 'Report Language (180+ Supported)',
    attachScreenshot: 'Attach Screenshot',
    removeScreenshot: 'Remove',
    screenshotHint: 'PNG, JPG, or WEBP up to 8 MB',
    testScenariosLabel: 'Sample Test Scenarios (Generic Examples)',
    analyzeButton: 'Scan & Protect',
    analyzingButton: 'Analyzing with Multi-Layered AI...',
    clearButton: 'Reset',
    verdictTitle: 'Security Assessment',
    immediateActionLabel: 'Recommended Immediate Action',
    layerMatrixTitle: 'Four-Layer Defense Breakdown',
    indicatorsTitle: 'Observed Indicators & Signals',
    noIndicators: 'No malicious indicators or suspicious artifacts flagged.',
    remediationTitle: 'Actionable Containment Checklist',
    safeTipTitle: 'Safe Verification Guidance',
    copyReport: 'Copy Summary',
    copiedReport: 'Copied',
    exportJson: 'Export JSON',
    emptyReportTitle: 'Ready for Threat Inspection',
    emptyReportDesc:
      'Paste any message, URL, app permission prompt, or screenshot—or select a generic sample test—to receive a clear four-layer security verdict.',
    historyTitle: 'Scan History Log',
    historySubtitle: 'Previously analyzed items stored privately inside your local browser session.',
    searchHistoryPlaceholder: 'Search messages, categories, or summaries...',
    filterAll: 'All',
    clearHistory: 'Clear History',
    emptyHistoryTitle: 'No Scan Records Found',
    emptyHistoryDesc: 'Run your first check in Threat Analyzer to build your local audit log.',
    openReport: 'View Report',
    deleteEntry: 'Delete',
    layersGuideTitle: 'Four-Layer Defense Architecture',
    layersGuideSubtitle:
      'How Smart Shield AI v2026 evaluates social engineering, deceptive links, unverified installers, and remote screen-control risks.',
    testInAnalyzer: 'Test Generic Sample',
    portfolioTitle: 'Official Portfolio',
    portfolioSubtitle: 'Independent software engineering, digital safety tools, and official developer channels.',
    portfolioAttribution:
      'พัฒนาและออกแบบระบบโดย นางสาวกนกอร เพื่อธงสา (Kanokon Phuethongsa) — ผู้ก่อตั้ง มั่งมีไลฟ์ (Mangmee Life)',
    portfolioBio:
      'Independent creator focused on practical AI applications, privacy-first web utilities, and accessible digital safety education. All channels listed below are direct, developer-managed links.',
    portfolioLinksHeading: 'Direct Verifiable Developer Links',
    portfolioPrivacyNote:
      'Independent portfolio with zero third-party endorsements and no published personal contact details (no phone numbers, addresses, or ID numbers).',
    copyLink: 'Copy Link',
    copiedLink: 'Copied',
    downloadQr: 'Download QR (PNG)',
    openLink: 'Open Link',
    uiLanguageLabel: 'Interface',
    themeLabel: 'Appearance',
    lightMode: 'Light',
    darkMode: 'Dark',
  },
  th: {
    navAnalyzer: 'วิเคราะห์ภัยคุกคาม',
    navHistory: 'ประวัติการตรวจสอบ',
    navDefenseLayers: 'การป้องกัน 4 ชั้น',
    navPortfolio: 'ผลงานผู้พัฒนา',
    newScan: 'สแกนใหม่',
    recentScans: 'รายการล่าสุด',
    noRecentScans: 'ยังไม่มีประวัติการสแกน',
    privacyBadgeTitle: 'Privacy-First',
    privacyBadgeDesc:
      'ข้อมูลของคุณถูกวิเคราะห์แบบส่วนตัวและไม่ถูกจัดเก็บบนเซิร์ฟเวอร์ภายนอก ประวัติการสแกนจะถูกเก็บไว้เฉพาะในเบราว์เซอร์ของคุณเท่านั้น',
    heroTitle: 'ระบบวิเคราะห์ภัยไซเบอร์หลายชั้น',
    heroSubtitle:
      'ตรวจสอบข้อความ ลิงก์ URL รายละเอียดไฟล์ติดตั้ง หรือภาพหน้าจอต้องสงสัยผ่านการประเมิน 4 ชั้นก่อนกดลิงก์หรือติดตั้งแอป',
    inputLabel: 'ข้อมูลที่ต้องการตรวจสอบ (ข้อความ ลิงก์ URL หรือพฤติกรรมแอป)',
    inputPlaceholder:
      'วางข้อความต้องสงสัย ลิงก์ URL ชื่อไฟล์ .apk หรืออธิบายสิทธิ์ที่ผู้ส่งไม่ทราบตัวตนขอให้คุณเปิดบนอุปกรณ์...',
    channelAuto: 'ตรวจจับอัตโนมัติ',
    channelMessage: 'ข้อความ',
    channelUrl: 'ลิงก์ URL',
    channelApp: 'แอป / ไฟล์',
    outputLanguageLabel: 'ภาษาของรายงานผล (รองรับ 180+ ภาษา)',
    attachScreenshot: 'แนบภาพหน้าจอ',
    removeScreenshot: 'ลบภาพ',
    screenshotHint: 'รองรับ PNG, JPG, WEBP ขนาดไม่เกิน 8 MB',
    testScenariosLabel: 'ตัวอย่างกรณีทดสอบทั่วไป (ไม่พาดพิงองค์กรใด)',
    analyzeButton: 'สแกนและป้องกัน',
    analyzingButton: 'กำลังวิเคราะห์ด้วย AI หลายชั้น...',
    clearButton: 'ล้างข้อมูล',
    verdictTitle: 'ผลการประเมินความปลอดภัย',
    immediateActionLabel: 'สิ่งที่ควรทำทันที',
    layerMatrixTitle: 'การตรวจสอบแยกตามชั้นการป้องกันทั้ง 4 ชั้น',
    indicatorsTitle: 'สัญญาณและจุดสังเกตที่ตรวจพบ',
    noIndicators: 'ไม่พบสิ่งบ่งชี้ที่เป็นอันตรายในข้อมูลเป้าหมาย',
    remediationTitle: 'ขั้นตอนการรับมือและป้องกัน',
    safeTipTitle: 'คำแนะนำในการตรวจสอบอย่างปลอดภัย',
    copyReport: 'คัดลอกสรุป',
    copiedReport: 'คัดลอกแล้ว',
    exportJson: 'ส่งออก JSON',
    emptyReportTitle: 'พร้อมตรวจสอบภัยคุกคาม',
    emptyReportDesc:
      'วางข้อความ ลิงก์ URL รายละเอียดแอป หรือแนบภาพหน้าจอ หรือกดเลือกตัวอย่างทดสอบทั่วไปเพื่อเริ่มการประเมิน 4 ชั้น',
    historyTitle: 'ประวัติการตรวจสอบทั้งหมด',
    historySubtitle: 'บันทึกผลการวิเคราะห์ที่ผ่านมาจัดเก็บแบบส่วนตัวเฉพาะบนเบราว์เซอร์ของคุณ',
    searchHistoryPlaceholder: 'ค้นหาข้อความ ประเภทภัย หรือผลสรุป...',
    filterAll: 'ทั้งหมด',
    clearHistory: 'ล้างประวัติ',
    emptyHistoryTitle: 'ไม่พบประวัติการตรวจสอบ',
    emptyHistoryDesc: 'เริ่มต้นตรวจสอบรายการแรกในหน้าวิเคราะห์เพื่อสร้างบันทึกประวัติส่วนตัว',
    openReport: 'เปิดดูรายงาน',
    deleteEntry: 'ลบ',
    layersGuideTitle: 'สถาปัตยกรรมการป้องกัน 4 ชั้นของ Smart Shield AI v2026',
    layersGuideSubtitle:
      'เจาะลึกวิธีตรวจจับกลลวงจิตวิทยา ลิงก์ปลอม ไฟล์ติดตั้งไม่รู้จัก และการหลอกเปิด Accessibility / Universal Switch',
    testInAnalyzer: 'ทดสอบตัวอย่างทั่วไปนี้',
    portfolioTitle: 'ผลงานผู้พัฒนา (Official Portfolio)',
    portfolioSubtitle: 'ผลงานนวัตกรรมอิสระ เครื่องมือเพื่อความปลอดภัยดิจิทัล และช่องทางอย่างเป็นทางการของผู้พัฒนา',
    portfolioAttribution:
      'พัฒนาและออกแบบระบบโดย นางสาวกนกอร เพื่อธงสา (Kanokon Phuethongsa) — ผู้ก่อตั้ง มั่งมีไลฟ์ (Mangmee Life)',
    portfolioBio:
      'นักพัฒนาอิสระที่มุ่งเน้นการสร้างแอปพลิเคชัน AI ที่ใช้งานได้จริง เครื่องมือที่ให้ความสำคัญกับความเป็นส่วนตัว และสื่อให้ความรู้ด้านความปลอดภัยดิจิทัล ลิงก์ทั้งหมดด้านล่างเป็นช่องทางตรงที่ดูแลโดยผู้พัฒนาเอง',
    portfolioLinksHeading: 'ลิงก์ช่องทางตรงของผู้พัฒนา (ตรวจสอบได้)',
    portfolioPrivacyNote:
      'หน้าผลงานนี้จัดแสดงเฉพาะผลงานอิสระของผู้พัฒนา ไม่พาดพิงองค์กรภายนอก และไม่มีการเปิดเผยข้อมูลติดต่อส่วนตัว (เบอร์โทร ที่อยู่ หรือเลขบัตรประชาชน)',
    copyLink: 'คัดลอกลิงก์',
    copiedLink: 'คัดลอกแล้ว',
    downloadQr: 'ดาวน์โหลด QR (PNG)',
    openLink: 'เปิดลิงก์',
    uiLanguageLabel: 'ภาษาอินเทอร์เฟซ',
    themeLabel: 'โหมดสี',
    lightMode: 'สว่าง',
    darkMode: 'มืด',
  },
};
