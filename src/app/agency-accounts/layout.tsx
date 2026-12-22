import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'حسابات إعلانية أجنسي موثقة (Meta، Google، TikTok)',
  description:
    'احصل على حسابات إعلانات أجنسي غير محدودة عبر hagaaty.pro — اشتراك 40$/سنة وعمولة شحن ثابتة 5% مع حماية رصيد 100% واستبدال في نفس اليوم.',
  alternates: { canonical: '/agency-accounts' },
  openGraph: {
    title: 'حسابات إعلانية أجنسي موثقة | Hagaaty SMM',
    description: 'Meta BM، Google Premier MCC، TikTok BC — 40$/سنة وعمولة شحن ثابتة 5%.',
    url: 'https://smm.hagaaty.pro/agency-accounts',
  },
};

export default function AgencyAccountsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
