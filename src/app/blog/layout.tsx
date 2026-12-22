import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'المدونة — شروحات التسويق الرقمي وخدمات SMM',
  description:
    'مقالات ودروس عملية حول التسويق عبر السوشيال ميديا، إدارة الحملات الإعلانية، وحسابات الإعلانات الأجنسي من فريق حاجاتي.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'المدونة | Hagaaty SMM',
    description: 'شروحات التسويق الرقمي وخدمات SMM والحسابات الإعلانية الأجنسي.',
    url: 'https://smm.hagaaty.pro/blog',
  },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
