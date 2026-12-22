'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, ShieldCheck, Zap, ExternalLink, RefreshCw, HelpCircle, Globe } from 'lucide-react';
import { PLATFORM_ICONS } from '@/lib/icon-data';
import PublicLayout from '../public-layout';

const agencyPlatforms = [
  {
    platform: 'Facebook',
    title: 'Meta BM (فيسبوك وإنستغرام)',
    description: 'حسابات Business Manager موثقة للميزانيات الكبيرة والاستحواذ المباشر وإعادة الاستهداف.',
    tags: ['Meta BM', 'موثق', 'إنفاق مفتوح'],
  },
  {
    platform: 'Google',
    title: 'Google Premier MCC',
    description: 'حسابات وكالة معتمدة لإعلانات بحث جوجل ويوتيوب وShopping بأعلى استقرار ومعدل قبول.',
    tags: ['Premier MCC', 'بحث ويوتيوب', 'مستقر'],
  },
  {
    platform: 'TikTok',
    title: 'TikTok BC (أجنسي)',
    description: 'حسابات Business Center رسمية تدعم الاستهداف العالمي وSpark Ads وحدود الإنفاق العالية.',
    tags: ['TikTok BC', 'استهداف عالمي', 'Spark Ads'],
  },
  {
    platform: 'Default',
    title: 'Snapchat Agency',
    description: 'حسابات إعلانية موثقة للوصول السريع إلى الجمهور الخليجي والعربي بأقل تكلفة ظهور.',
    tags: ['Snapchat', 'الخليج', 'إنفاق عالي'],
  },
  {
    platform: 'Default',
    title: 'Microsoft Bing Ads',
    description: 'حسابات موثقة للاستحواذ على حركة بحث عالية الجودة بتكلفة نقرة أقل من المنافسين.',
    tags: ['Bing', 'CPC أقل', 'موثق'],
  },
  {
    platform: 'X (Twitter)',
    title: 'LinkedIn & X Agency',
    description: 'حسابات مخصصة لحملات B2B، SaaS، والبراندات العالمية مع ثبات عالٍ ومراقبة مستمرة.',
    tags: ['LinkedIn', 'X', 'B2B'],
  },
];

const features = [
  {
    Icon: ShieldCheck,
    title: 'حماية رصيد 100%',
    description: 'رصيدك الإعلاني محمي بالكامل، مع نقل سريع للرصيد واستبدال في نفس اليوم عند الحاجة.',
  },
  {
    Icon: Zap,
    title: 'عمولة شحن ثابتة 5%',
    description: 'رسوم شحن شفافة وثابتة 5% فقط بدون أي رسوم مخفية، مع حسابات أجنسي غير محدودة.',
  },
  {
    Icon: RefreshCw,
    title: 'استبدال فوري في نفس اليوم',
    description: 'لو واجهت أي مشكلة تقنية، فريق حاجاتي يوفّر لك حساباً بديلاً في نفس اليوم لضمان استمرار حملاتك.',
  },
];

const comparisonRows = [
  { aspect: 'حد الإنفاق اليومي', personal: 'محدود جداً (يحتاج تسخين أسابيع)', agency: 'حدود عالية ومفتوحة من اليوم الأول' },
  { aspect: 'عدد الحسابات', personal: 'حساب واحد معرض للتقييد', agency: 'حسابات أجنسي غير محدودة' },
  { aspect: 'حماية الرصيد الإعلاني', personal: 'خطر التجميد عند الإغلاق', agency: 'حماية رصيد 100% ونقل سريع' },
  { aspect: 'الاستبدال عند الطوارئ', personal: 'تعطّل قد يمتد لأسابيع', agency: 'استبدال في نفس اليوم' },
  { aspect: 'التكلفة والعمولة', personal: 'خسائر وقت وإيقاف حملات', agency: '40$/سنة + عمولة شحن ثابتة 5%' },
];

const faqs = [
  {
    q: 'هل يشمل الاشتراك السنوي (40$) حسابات غير محدودة؟',
    a: 'نعم، اشتراك hagaaty.pro السنوي بقيمة 40$ يتيح لك فتح حسابات إعلانات أجنسي غير محدودة لعزل كل متجر أو منتج.',
  },
  {
    q: 'ما هي عمولة الشحن الإعلاني؟',
    a: 'عمولة الشحن ثابتة 5% فقط بدون أي رسوم إضافية أو مخفية.',
  },
  {
    q: 'هل الحسابات متاحة لعلاج مشاكل التقييد؟',
    a: 'نعم، الخدمة متخصصة في فتح وتشغيل حسابات وكالات معتمدة بدلاً من الحسابات الشخصية المقيدة، مع استبدال في نفس اليوم وحماية رصيد 100%.',
  },
];

export default function AgencyAccountsPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl space-y-10 pb-14 pt-4">
        <div className="apple-card p-8 sm:p-10 text-center space-y-5 bg-gradient-to-b from-white to-violet-50/40">
          <Badge variant="secondary" className="rounded-full px-4 py-1 text-xs font-semibold text-primary bg-primary/10">
            <Globe className="w-3.5 h-3.5 ml-1.5 inline" />
            بالشراكة المباشرة مع hagaaty.pro
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            حسابات إعلانية أجنسي موثقة لجميع المنصات
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            افتح وشغّل حملاتك على حسابات وكالات معتمدة (Meta BM، Google Premier MCC، TikTok BC، Snapchat، Bing، LinkedIn/X) بدون قيود الحسابات الشخصية.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 pt-2">
            <div>
              <p className="text-3xl font-bold text-primary tabular-nums">$40<span className="text-sm font-medium text-muted-foreground">/سنة</span></p>
              <p className="text-xs text-muted-foreground mt-0.5">حسابات أجنسي غير محدودة</p>
            </div>
            <div className="h-10 w-px bg-border hidden sm:block" />
            <div>
              <p className="text-3xl font-bold text-foreground tabular-nums">5%</p>
              <p className="text-xs text-muted-foreground mt-0.5">عمولة شحن ثابتة</p>
            </div>
            <div className="h-10 w-px bg-border hidden sm:block" />
            <div>
              <p className="text-3xl font-bold text-emerald-600 tabular-nums">100%</p>
              <p className="text-xs text-muted-foreground mt-0.5">حماية الرصيد واستبدال نفس اليوم</p>
            </div>
          </div>
          <div className="pt-3">
            <Button asChild size="lg" className="rounded-full px-8 h-12 text-base font-bold shadow-[0_6px_18px_rgba(124,58,237,0.28)]">
              <a href="https://hagaaty.pro" target="_blank" rel="noopener">
                اطلب حسابك الأجنسي عبر hagaaty.pro
                <ExternalLink className="w-4 h-4 mr-2" />
              </a>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {features.map((feature) => (
            <div key={feature.title} className="apple-card p-6 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <feature.Icon className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-foreground">{feature.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agencyPlatforms.map((account) => {
            const Icon = PLATFORM_ICONS[account.platform as keyof typeof PLATFORM_ICONS] || PLATFORM_ICONS.Default;
            return (
              <div key={account.title} className="apple-card-hover p-6 flex flex-col justify-between gap-6">
                <div className="space-y-3.5 text-center flex flex-col items-center">
                  <div className="w-14 h-14 rounded-2xl bg-muted/70 flex items-center justify-center">
                    <Icon className="w-7 h-7 text-foreground" />
                  </div>
                  <h3 className="text-base font-bold text-foreground">{account.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {account.description}
                  </p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {account.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="rounded-full text-[11px] font-medium">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Button asChild className="w-full rounded-xl h-10 font-semibold">
                  <a href="https://hagaaty.pro" target="_blank" rel="noopener">
                    <CheckCircle2 className="w-4 h-4 ml-2" />
                    تفعيل عبر hagaaty.pro
                  </a>
                </Button>
              </div>
            );
          })}
        </div>

        <section className="apple-card p-6 sm:p-8 space-y-5 overflow-x-auto">
          <h2 className="text-xl font-bold text-foreground text-center">مقارنة الحساب الشخصي مع الحساب الأجنسي</h2>
          <table className="w-full text-sm border-collapse min-w-[540px]">
            <thead>
              <tr className="border-b border-black/[0.08] text-right">
                <th className="py-3 px-4 font-bold text-foreground">وجه المقارنة</th>
                <th className="py-3 px-4 font-semibold text-muted-foreground">الحساب الشخصي</th>
                <th className="py-3 px-4 font-bold text-primary">حساب أجنسي (hagaaty.pro)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {comparisonRows.map((row) => (
                <tr key={row.aspect}>
                  <td className="py-3.5 px-4 font-semibold text-foreground">{row.aspect}</td>
                  <td className="py-3.5 px-4 text-muted-foreground">{row.personal}</td>
                  <td className="py-3.5 px-4 font-medium text-foreground">{row.agency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="apple-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <HelpCircle className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold text-foreground">الأسئلة الشائعة</h2>
          </div>
          <div className="divide-y divide-black/[0.06]">
            {faqs.map((f) => (
              <div key={f.q} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                <h3 className="text-sm font-bold text-foreground">{f.q}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
