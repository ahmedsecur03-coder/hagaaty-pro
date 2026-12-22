import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'جميع خدمات السوشيال ميديا (SMM Services)',
  description:
    'تصفح أسعار وباقات خدمات السوشيال ميديا لجميع المنصات: انستغرام، تيك توك، فيسبوك، يوتيوب، تيليجرام وإكس بأفضل سعر وجودة عبر حاجاتي SMM.',
  alternates: { canonical: '/services' },
  openGraph: {
    title: 'جميع خدمات السوشيال ميديا | Hagaaty SMM',
    description: 'أسرع خدمات زيادة المتابعين والمشاهدات والتفاعل لجميع المنصات.',
    url: 'https://smm.hagaaty.pro/services',
  },
};

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <section className="mx-auto max-w-5xl px-4 md:px-6 pb-14 space-y-6">
        <div className="apple-card p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-foreground">
            دليل خدمات السوشيال ميديا على سيرفر حاجاتي (Hagaaty SMM)
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            يوفر سيرفر حاجاتي مجموعة متكاملة من خدمات التسويق عبر مواقع التواصل الاجتماعي لجميع المنصات الكبرى بأسعار الجملة لكل 1000 عملية، مع لوحة تحكم سريعة ومناسبة للموبايل والكمبيوتر:
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="rounded-xl bg-muted/50 p-4 space-y-1">
              <h3 className="font-bold text-foreground">خدمات انستغرام</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">متابعين، إعجابات، مشاهدات ريلز، حفظ ومشاركات لتعزيز ثقة المتاجر والحسابات.</p>
            </div>
            <div className="rounded-xl bg-muted/50 p-4 space-y-1">
              <h3 className="font-bold text-foreground">خدمات تيك توك</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">مشاهدات سريعة، إعجابات، متابعين، وحفظ الفيديوهات لدعم الوصول الأولي.</p>
            </div>
            <div className="rounded-xl bg-muted/50 p-4 space-y-1">
              <h3 className="font-bold text-foreground">خدمات فيسبوك ويوتيوب</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">إعجابات صفحات ومنشورات، مشاهدات فيديو، ومشتركين لدعم الحملات الرقمية.</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground pt-2">
            هل تبحث عن حسابات إعلانية أجنسي مستقرة لمضاعفة ميزانيتك؟{' '}
            <Link href="/agency-accounts" className="text-primary font-semibold hover:underline">
              اطّلع على باقات الحسابات الأجنسي
            </Link>{' '}
            أو انتقل مباشرة إلى{' '}
            <a href="https://hagaaty.pro" className="text-primary font-semibold hover:underline">
              hagaaty.pro
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
