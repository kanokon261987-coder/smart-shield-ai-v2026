import {
  FileWarning,
  Link2,
  MessageSquareWarning,
  Play,
  Smartphone,
} from 'lucide-react';
import { THREAT_PRESETS, type UiCopy } from '../data/presets';
import type { InputChannel } from '../types/security';

interface DefenseLayersViewProps {
  copy: UiCopy;
  uiLang: 'en' | 'th';
  onTestPreset: (payload: string, channel: InputChannel) => void;
}

const LAYERS_GUIDE = [
  {
    id: 'scam_intent',
    icon: MessageSquareWarning,
    titleEn: '01. Scam Intent & Social Engineering',
    titleTh: '01. เจตนาหลอกลวงและวิศวกรรมสังคม',
    descEn:
      'Detects artificial urgency, fear triggers (suspended account threats, fake legal warnings), unknown authority impersonation, and unsolicited prize or loan lures.',
    descTh:
      'ตรวจจับการเร่งรัดเวลา การสร้างความกลัว (ขู่ระงับบัญชีหรือแจ้งเตือนปลอม) การแอบอ้างผู้มีอำนาจที่ไม่ทราบแหล่งที่มา และคำเชิญชวนรับรางวัลหรือข้อเสนอเกินจริง',
    signalsEn: [
      'Urgent 1–2 hour countdown pressure',
      'Requests for one-time codes (OTP), PINs, or private ID photos',
      'Pushing conversations onto unverified private messaging accounts',
    ],
    signalsTh: [
      'ขู่ให้ดำเนินการภายใน 1–2 ชั่วโมงเพื่อกดดันให้รีบตัดสินใจ',
      'ขอรหัส OTP, PIN หรือรูปถ่ายเอกสารสำคัญส่วนตัวผ่านข้อความ',
      'ชักชวนให้ย้ายไปพูดคุยผ่านบัญชีแชทส่วนตัวที่ตรวจสอบไม่ได้',
    ],
    presetIndex: 2,
  },
  {
    id: 'phishing_url',
    icon: Link2,
    titleEn: '02. Phishing & Deceptive Links',
    titleTh: '02. ลิงก์ฟิชชิงและการปลอมแปลงโดเมน',
    descEn:
      'Inspects misspelled or lookalike domains, high-risk top-level domains (.xyz, .top, .vip), unencrypted http:// links, and link shorteners hiding credential-harvesting pages.',
    descTh:
      'ตรวจสอบชื่อโดเมนที่สะกดเลียนแบบ นามสกุลโดเมนเสี่ยงสูง (.xyz, .top, .vip) ลิงก์แบบ http:// ที่ไม่เข้ารหัส และลิงก์ย่อที่ซ่อนหน้าเว็บหลอกขโมยข้อมูล',
    signalsEn: [
      'Unencrypted http:// links asking for login or payment data',
      'Generic suspicious example domains such as free-prize-claim-example.xyz',
      'Requests for small confirmation fees to lure sensitive card entries',
    ],
    signalsTh: [
      'ลิงก์ http:// ที่ไม่เข้ารหัสแต่หลอกให้กรอกรหัสผ่านหรือข้อมูลสำคัญ',
      'โดเมนต้องสงสัยเช่น free-prize-claim-example.xyz หรือชื่อยาวผิดปกติ',
      'หลอกให้ชำระค่าธรรมเนียมเล็กน้อยเพื่อเก็บข้อมูลทางการเงิน',
    ],
    presetIndex: 0,
  },
  {
    id: 'malicious_apk',
    icon: FileWarning,
    titleEn: '03. Unverified Installers & APK Risks',
    titleTh: '03. ไฟล์ติดตั้งไม่รู้จักและความเสี่ยง APK',
    descEn:
      'Flags instructions to download installer files (.apk / .ipa / executable packages) from direct links outside official system marketplaces, along with excessive permission requests.',
    descTh:
      'จับสัญญาณการส่งไฟล์ติดตั้ง (.apk / .ipa) ผ่านลิงก์ตรงนอกแหล่งดาวน์โหลดอย่างเป็นทางการ รวมถึงการขอสิทธิ์อ่านข้อความหรือแสดงหน้าจอซ้อนทับที่เกินความจำเป็น',
    signalsEn: [
      'Direct .apk download links sent inside unexpected messages',
      'Instructions to disable device safety checks or allow unknown sources',
      'Fake system helper or software update installer packages',
    ],
    signalsTh: [
      'ส่งลิงก์ดาวน์โหลดไฟล์ .apk โดยตรงผ่านข้อความที่ไม่คาดคิด',
      'สั่งให้ปิดระบบป้องกันของเครื่องหรืออนุญาตแหล่งติดตั้งที่ไม่รู้จัก',
      'ปลอมตัวเป็นแอปอัปเดตระบบหรือแอปช่วยเหลือที่ไม่มีที่มาชัดเจน',
    ],
    presetIndex: 1,
  },
  {
    id: 'accessibility_hijack',
    icon: Smartphone,
    titleEn: '04. Accessibility & Universal Switch Risks',
    titleTh: '04. ความเสี่ยงการหลอกเปิด Accessibility และ Universal Switch',
    descEn:
      'Protects against remote-control schemes that guide users into enabling device Accessibility Service or Switch Control / Universal Switch to observe PINs and perform unauthorized actions.',
    descTh:
      'ป้องกันกลลวงควบคุมหน้าจอระยะไกลที่หลอกให้ผู้ใช้เปิดสิทธิ์ การช่วยเหลือการเข้าถึง (Accessibility) หรือ สวิตช์ควบคุม (Universal Switch) เพื่อแอบดูรหัสและสั่งงานเครื่อง',
    signalsEn: [
      'Step-by-step instructions to enable Accessibility or Universal Switch',
      'Black or frozen overlay screen while background actions occur',
      'Telling the user to keep the screen unlocked and do not press power',
    ],
    signalsTh: [
      'แนะนำทีละขั้นตอนให้เปิดสิทธิ์ Accessibility หรือ Universal Switch',
      'หน้าจอดำค้างหรือขึ้นข้อความปลอมระหว่างที่มีการทำงานเบื้องหลัง',
      'สั่งห้ามกดปุ่มเปิด/ปิดเครื่อง หรือให้เปิดหน้าจอทิ้งไว้ตลอดเวลา',
    ],
    presetIndex: 1,
  },
];

export function DefenseLayersView({
  copy,
  uiLang,
  onTestPreset,
}: DefenseLayersViewProps) {
  return (
    <div className="space-y-6">
      <div className="max-w-3xl">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
          {copy.layersGuideTitle}
        </h1>
        <p className="mt-2.5 text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          {copy.layersGuideSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        {LAYERS_GUIDE.map((layer) => {
          const Icon = layer.icon;
          const preset = THREAT_PRESETS[layer.presetIndex];
          const signals = uiLang === 'th' ? layer.signalsTh : layer.signalsEn;

          return (
            <article
              key={layer.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {uiLang === 'th' ? layer.titleTh : layer.titleEn}
                  </h2>
                </div>

                <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  {uiLang === 'th' ? layer.descTh : layer.descEn}
                </p>

                <ul className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-200">
                  {signals.map((sig, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="font-mono text-slate-400 select-none mt-0.5">—</span>
                      <span>{sig}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onTestPreset(preset.payload, preset.channel)}
                  className="min-h-[46px] px-5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  <span>{copy.testInAnalyzer}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
