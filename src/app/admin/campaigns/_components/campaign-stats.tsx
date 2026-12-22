
'use client';
import type { Campaign } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Eye, MousePointerClick, Target, BarChart, CircleDollarSign } from "lucide-react";

const statusVariant = {
  'نشط': 'default',
  'متوقف': 'secondary',
  'مكتمل': 'outline',
  'بانتظار المراجعة': 'destructive',
} as const;

export function CampaignStats({ campaign }: { campaign: Campaign }) {
    return (
        <div className="space-y-4 py-4">
             <div className="flex items-center justify-between col-span-2">
                <span className="text-muted-foreground">الحالة:</span>
                <Badge variant={statusVariant[campaign.status] || 'secondary'}>{campaign.status}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <Eye className="w-8 h-8 text-primary" />
                    <div>
                        <p className="text-xs text-muted-foreground">مرات الظهور</p>
                        <p className="text-xl font-bold">{(campaign.impressions || 0).toLocaleString()}</p>
                    </div>
                </div>
                 <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <MousePointerClick className="w-8 h-8 text-primary" />
                    <div>
                        <p className="text-xs text-muted-foreground">النقرات</p>
                        <p className="text-xl font-bold">{(campaign.clicks || 0).toLocaleString()}</p>
                    </div>
                </div>
                 <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <Target className="w-8 h-8 text-primary" />
                    <div>
                        <p className="text-xs text-muted-foreground">النتائج ({campaign.goal})</p>
                        <p className="text-xl font-bold">{(campaign.results || 0).toLocaleString()}</p>
                    </div>
                </div>
                 <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <BarChart className="w-8 h-8 text-primary" />
                    <div>
                        <p className="text-xs text-muted-foreground">نسبة النقر (CTR)</p>
                        <p className="text-xl font-bold">{(campaign.ctr || 0).toFixed(2)}%</p>
                    </div>
                </div>
            </div>

            <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2"><CircleDollarSign className="w-4 h-4"/>تكلفة النقرة (CPC):</span>
                    <span className="font-mono font-bold">${(campaign.cpc || 0).toFixed(3)}</span>
                </div>
                 <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">الإنفاق / الميزانية:</span>
                    <span className="font-mono font-bold">${(campaign.spend || 0).toFixed(2)} / ${campaign.budget.toFixed(2)}</span>
                </div>
            </div>

            <div className="w-full bg-muted rounded-full h-2.5 mt-2">
                <div className="bg-primary h-2.5 rounded-full" style={{width: `${(campaign.spend / (campaign.budget || 1)) * 100}%`}}></div>
            </div>
        </div>
    );
}
