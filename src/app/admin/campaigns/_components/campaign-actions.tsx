
'use client';

import { useState, useEffect } from 'react';
import { useFirestore } from '@/firebase';
import { doc, runTransaction, updateDoc } from 'firebase/firestore';
import type { Campaign } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, Play, Pause, Trash2, Wand2 } from 'lucide-react';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';
import { getUpdatedCampaign } from '@/lib/campaign-simulator';
import { CampaignStats } from './campaign-stats';
import Link from 'next/link';


function FulfillmentDialog({ campaign }: { campaign: Campaign }) {
    const [open, setOpen] = useState(false);
    
    // Suggest a service based on campaign goal
    const suggestedAction = () => {
        switch (campaign.goal) {
            case 'زيادة الوعي':
            case 'زيارات للموقع':
                return { service: 'زيارات مواقع', prefillText: `[ID_الخدمة]|${campaign.targetAudience}|10000` };
            case 'مشاهدات فيديو':
                 return { service: 'مشاهدات فيديو', prefillText: `[ID_الخدمة]|${campaign.targetAudience}|5000` };
            case 'تفاعل مع المنشور':
                 return { service: 'إعجابات', prefillText: `[ID_الخدمة]|${campaign.targetAudience}|1000` };
            case 'تحويلات': // Assuming conversions might mean followers
                 return { service: 'متابعين', prefillText: `[ID_الخدمة]|${campaign.targetAudience}|500` };
            default:
                return { service: 'خدمة مناسبة', prefillText: `[ID_الخدمة]|${campaign.targetAudience}|[الكمية]` };
        }
    };
    
    const action = suggestedAction();
    const prefillUrl = `/dashboard/mass-order?prefill=${encodeURIComponent(action.prefillText)}`;


    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                    <Wand2 className="ml-2 h-4 w-4" />
                    تنفيذ الحملة
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="font-headline">تنفيذ حملة: {campaign.name}</DialogTitle>
                    <DialogDescription>
                        لتنفيذ هدف الحملة ({campaign.goal})، قم بإنشاء طلب باستخدام إحدى خدمات الموقع.
                    </DialogDescription>
                </DialogHeader>
                 <div className="space-y-4 py-4">
                    <p><strong>الهدف:</strong> {campaign.goal}</p>
                    <p><strong>الرابط/الجمهور المستهدف:</strong> <code className="text-sm">{campaign.targetAudience}</code></p>
                    <div className="p-4 bg-muted rounded-lg">
                        <p className="font-semibold">الإجراء المقترح:</p>
                        <p className="text-sm text-muted-foreground">
                            استخدم خدمة من نوع <strong className="text-primary">{action.service}</strong> لإنشاء طلب جماعي. اضغط على الزر أدناه ليتم توجيهك مع تعبئة البيانات تلقائيًا.
                        </p>
                        <code className="block bg-background p-2 rounded-md mt-2 text-left ltr">
                           {action.prefillText}
                        </code>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>إغلاق</Button>
                    <Button asChild>
                        <Link href={prefillUrl}>
                            الذهاب لصفحة الطلب الجماعي
                        </Link>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export function CampaignActions({ campaign: initialCampaign, forceCollectionUpdate }: { campaign: Campaign, forceCollectionUpdate: () => void }) {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    
    const [campaign, setCampaign] = useState(initialCampaign);

    useEffect(() => {
        const updateCampaign = async () => {
            const updated = await getUpdatedCampaign(initialCampaign);
            setCampaign(updated);
        };
        updateCampaign();
    }, [initialCampaign]);


    const handleAction = async (newStatus: 'نشط' | 'متوقف') => {
        if (!firestore) return;
        setLoading(true);
        const campaignDocRef = doc(firestore, `users/${campaign.userId}/campaigns`, campaign.id);
        
        const currentSimulatedState = await getUpdatedCampaign(initialCampaign);

        const updateData: Partial<Campaign> = { 
            status: newStatus,
            lastUpdated: new Date().toISOString(), // The most crucial part: reset the simulation clock
        };

        if (newStatus === 'نشط' && campaign.status !== 'بانتظار المراجعة') {
            updateData.spend = currentSimulatedState.spend;
            updateData.impressions = currentSimulatedState.impressions;
            updateData.clicks = currentSimulatedState.clicks;
            updateData.results = currentSimulatedState.results;
            updateData.ctr = currentSimulatedState.ctr;
            updateData.cpc = currentSimulatedState.cpc;
        }


        updateDoc(campaignDocRef, updateData)
            .then(() => {
                toast({ title: 'نجاح', description: `تم تغيير حالة الحملة إلى ${newStatus}` });
                forceCollectionUpdate();
            })
            .catch(error => {
                const permissionError = new FirestorePermissionError({ path: campaignDocRef.path, operation: 'update', requestResourceData: { status: newStatus } });
                errorEmitter.emit('permission-error', permissionError);
            })
            .finally(() => {
                setLoading(false);
            });
    };
    
    const handleReject = async () => {
        if (!firestore) return;
        setLoading(true);
        const userDocRef = doc(firestore, 'users', campaign.userId);
        const campaignDocRef = doc(firestore, `users/${campaign.userId}/campaigns`, campaign.id);
        
        try {
            await runTransaction(firestore, async (transaction) => {
                const userDoc = await transaction.get(userDocRef);
                if (!userDoc.exists()) throw new Error("المستخدم غير موجود.");

                const currentAdBalance = userDoc.data().adBalance ?? 0;
                const newAdBalance = currentAdBalance + campaign.budget;
                
                transaction.update(userDocRef, { adBalance: newAdBalance });
                transaction.delete(campaignDocRef);
            });
            toast({ title: 'نجاح', description: 'تم رفض الحملة وإعادة الميزانية للمستخدم.' });
            forceCollectionUpdate();
            setOpen(false);
        } catch (error: any) {
             const permissionError = new FirestorePermissionError({ path: userDocRef.path, operation: 'update' });
             errorEmitter.emit('permission-error', permissionError);
        } finally {
            setLoading(false);
        }
    };


    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">إدارة</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="font-headline">إدارة الحملة: {campaign.name}</DialogTitle>
                    <DialogDescription>
                        مراجعة تفاصيل الحملة واتخاذ الإجراء المناسب.
                    </DialogDescription>
                </DialogHeader>
                
                <CampaignStats campaign={campaign} />

                <div className="space-y-2 py-4">
                     <p><strong>المستخدم:</strong> <span className="font-mono text-xs">{campaign.userId}</span></p>
                     <div><strong>الرابط أو وصف الجمهور المستهدف:</strong> <p className="text-sm text-muted-foreground p-2 bg-muted rounded-md">{campaign.targetAudience}</p></div>
                </div>

                <DialogFooter className="gap-2 sm:justify-between pt-4 border-t flex-wrap">
                    <FulfillmentDialog campaign={campaign} />
                    <div className="flex gap-2 items-center">
                         {loading ? <Loader2 className="animate-spin" /> : (
                            <>
                                {campaign.status === 'بانتظار المراجعة' && (
                                    <>
                                        <Button variant="destructive" onClick={handleReject}><Trash2 className="ml-2 h-4 w-4"/>رفض وإلغاء</Button>
                                        <Button onClick={() => handleAction('نشط')}><Play className="ml-2 h-4 w-4"/>موافقة وتفعيل</Button>
                                    </>
                                )}
                                {campaign.status === 'نشط' && (
                                    <Button variant="secondary" onClick={() => handleAction('متوقف')}><Pause className="ml-2 h-4 w-4"/>إيقاف مؤقت</Button>
                                )}
                                {campaign.status === 'متوقف' && campaign.spend < campaign.budget && (
                                    <Button onClick={() => handleAction('نشط')}><Play className="ml-2 h-4 w-4"/>إعادة تفعيل</Button>
                                )}
                            </>
                        )}
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
