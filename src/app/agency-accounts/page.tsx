'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, ShieldCheck, Zap, ExternalLink, RefreshCw } from 'lucide-react';
import { PLATFORM_ICONS } from '@/lib/icon-data';
import PublicLayout from '../public-layout';

const agencyPlatforms = [
  {
    platform: 'Facebook',
    title: 'حسابات Meta BM (أجنسي)',
    description: 'حسابات Business Manager موثقة ومخصصة للتعامل مع الميزانيات الكبيرة بدون تقييد مفاجئ.',
    tags: ['موثق', 'Meta BM', 'إنفاق مفتوح'],
  },
  {
    platform: 'Google',
    title: 'حسابات Google Premier MCC',
    description: 'حسابات إعلانية من وكالة معتمدة لأعلى استقرار ومعدل قبول للإعلانات على بحث جوجل ويوتيوب.',
    tags: ['Premier MCC', 'آمن', 'مستقر'],
  },
  {
    platform: 'TikTok',
    title: 'حسابات TikTok BC (أجنسي)',
    description: 'حسابات رسمية من وكالة تيك توك تدعم الاستهداف العالمي وحدود الإنفاق العالية من اليوم الأول.',
    tags: ['TikTok BC', 'استهداف عالمي', 'دعم سريع'],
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
    description: 'لو واجهت أي مشكلة تقنية، فريق حاجاتي يوفّر لك حساب بديل في نفس اليوم لضمان استمرار حملاتك.',
  },
];

export default function AgencyAccountsPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl space-y-10 pb-12 pt-4">
        <div className="apple-card p-8 sm:p-10 text-center space-y-5 bg-gradient-to-b from-white to-violet-50/40">
          <Badge variant="secondary" className="rounded-full px-4 py-1 text-xs font-semibold text-primary bg-primary/10">
            بالشراكة المباشرة مع hagaaty.pro
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            حسابات إعلانية أجنسي موثقة لجميع المنصات
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            افتح وشغّل حملاتك على حسابات وكالات معتمدة (Meta BM، Google Premier MCC، TikTok BC، Snapchat) بدون قيود الحسابات الشخصية.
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {agencyPlatforms.map((account) => {
            const Icon = PLATFORM_ICONS[account.platform as keyof typeof PLATFORM_ICONS] || PLATFORM_ICONS.Default;
            return (
              <div key={account.platform} className="apple-card-hover p-6 flex flex-col justify-between gap-6">
                <div className="space-y-4 text-center flex flex-col items-center">
                  <div className="w-16 h-16 rounded-2xl bg-muted/70 flex items-center justify-center">
                    <Icon className="w-8 h-8 text-foreground" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">{account.title}</h3>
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

                <Button asChild className="w-full rounded-xl h-11 font-semibold">
                  <a href="https://hagaaty.pro" target="_blank" rel="noopener">
                    <CheckCircle2 className="w-4 h-4 ml-2" />
                    تفعيل عبر hagaaty.pro
                  </a>
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </PublicLayout>
  );
}
