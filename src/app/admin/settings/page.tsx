'use client';
import { useState, useEffect, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Trash2, Tag } from 'lucide-react';
import { useFirestore, useDoc, useCollection } from '@/firebase';
import { doc, setDoc, collection } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';
import type { Service } from '@/lib/types';
import { DealOfTheDay } from '@/app/dashboard/_components/deal-of-the-day';
import { getDealOfTheDay } from '@/lib/intelligence-engine';
import { cleanupOldRecords, type CleanupType } from '@/lib/maintenance';


function DealOfTheDayPreview() {
    const firestore = useFirestore();
    const servicesQuery = useMemo(() => firestore ? collection(firestore, 'services') : null, [firestore]);
    const { data: services, isLoading: servicesLoading } = useCollection<Service>(servicesQuery);
    const [dealId, setDealId] = useState<string | null>(null);

    useEffect(() => {
        const fetchDeal = async () => {
            if (services && services.length > 0) {
                const id = await getDealOfTheDay(services);
                setDealId(id);
            }
        };
        fetchDeal();
    }, [services]);

    if (servicesLoading) {
        return <Skeleton className="h-40 w-full" />
    }

    if (!services || services.length === 0) {
        return (
             <p className="text-sm text-muted-foreground p-4 text-center border rounded-lg">لا توجد خدمات لاختيار صفقة اليوم.</p>
        );
    }
    
    if (!dealId) {
         return <p className="text-sm text-destructive p-4 text-center border border-destructive/50 rounded-lg">فشل تحديد صفقة اليوم تلقائياً.</p>
    }

    return (
       <DealOfTheDay serviceId={dealId} onOrderNow={() => {}} />
    )
}

function MaintenanceCard() {
    const { toast } = useToast();
    const firestore = useFirestore();
    const [isCleaning, setIsCleaning] = useState<CleanupType | null>(null);

    const handleCleanup = async (type: CleanupType) => {
      if (!firestore) return;
      setIsCleaning(type);

      try {
          const count = await cleanupOldRecords(firestore, type, 15);
          if (count > 0) {
              toast({ title: "نجاح", description: `تم حذف ${count} سجل قديم بنجاح.` });
          } else {
              toast({ title: "لا توجد سجلات", description: "لم يتم العثور على سجلات قديمة للحذف." });
          }
      } catch (error: any) {
          const permissionError = new FirestorePermissionError({ path: `multiple collections (${type})`, operation: 'delete' });
          errorEmitter.emit('permission-error', permissionError);
          toast({ variant: 'destructive', title: 'فشل التنظيف', description: 'حدث خطأ في الصلاحيات أثناء محاولة حذف السجلات.' });
      } finally {
          setIsCleaning(null);
      }
    }

    const cleanupActions: { type: CleanupType; label: string; description: string }[] = [
        { type: 'orders', label: 'حذف الطلبات المكتملة', description: 'سيتم حذف جميع الطلبات المكتملة التي مر عليها أكثر من 15 يومًا.' },
        { type: 'deposits', label: 'حذف الإيداعات المرفوضة', description: 'سيتم حذف جميع طلبات الإيداع المرفوضة التي مر عليها أكثر من 15 يومًا.' },
        { type: 'withdrawals', label: 'حذف السحوبات المرفوضة', description: 'سيتم حذف جميع طلبات السحب المرفوضة التي مر عليها أكثر من 15 يومًا.' },
        { type: 'systemLogs', label: 'حذف سجلات النظام القديمة', description: 'سيتم حذف جميع سجلات النظام التي مر عليها أكثر من 15 يومًا.' },
        { type: 'notifications', label: 'حذف إشعارات المستخدمين القديمة', description: 'سيتم حذف جميع إشعارات المستخدمين التي مر عليها أكثر من 15 يومًا.' },
    ];
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>الصيانة والتطهير</CardTitle>
                <CardDescription>أدوات للحفاظ على أداء قاعدة البيانات وتقليل استهلاك الموارد.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {cleanupActions.map(({ type, label, description }) => (
                    <AlertDialog key={type}>
                      <AlertDialogTrigger asChild>
                         <Button variant="destructive" className="w-full" disabled={!!isCleaning}>
                            {isCleaning === type ? <Loader2 className="animate-spin ml-2" /> : <Trash2 className="ml-2"/>}
                            {label}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                          <AlertDialogDescription>{description} لا يمكن التراجع عن هذا الإجراء.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>إلغاء</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleCleanup(type)}>متابعة الحذف</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                ))}
            </CardContent>
        </Card>
    );
}


export default function AdminSettingsPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSaving, setIsSaving] = useState(false);

  const settingsDocRef = useMemo(
    () => (firestore ? doc(firestore, 'settings', 'global') : null),
    [firestore]
  );
  
  const { data: settingsData, isLoading: isSettingsLoading } = useDoc<any>(settingsDocRef);

  const [vodafoneNumber, setVodafoneNumber] = useState('');
  const [binanceId, setBinanceId] = useState('');
  const [usdRate, setUsdRate] = useState('');
  const [whatsappSupport, setWhatsappSupport] = useState('');

  useEffect(() => {
    if (settingsData) {
      setVodafoneNumber(settingsData.vodafoneNumber || '');
      setBinanceId(settingsData.binanceId || '');
      setUsdRate(settingsData.usdRate?.toString() || '');
      setWhatsappSupport(settingsData.whatsappSupport || '');
    }
  }, [settingsData]);


  const handleSaveChanges = async () => {
    if (!firestore || !settingsDocRef) return;
    setIsSaving(true);
    
    const settingsToSave = {
        vodafoneNumber,
        binanceId,
        usdRate: parseFloat(usdRate) || 0,
        whatsappSupport,
    };

    setDoc(settingsDocRef, settingsToSave, { merge: true })
        .then(() => {
             toast({
              title: "تم حفظ الإعدادات",
              description: "تم تحديث إعدادات الموقع بنجاح.",
            });
        })
        .catch(serverError => {
            const permissionError = new FirestorePermissionError({
                path: settingsDocRef.path,
                operation: 'write',
                requestResourceData: settingsToSave,
            });
            errorEmitter.emit('permission-error', permissionError);
        })
        .finally(() => {
            setIsSaving(false);
        });
  };

  if(isSettingsLoading) {
    return (
        <div className="space-y-6 pb-8">
            <div>
                <Skeleton className="h-8 w-1/4" />
                <Skeleton className="h-5 w-1/2 mt-2" />
            </div>
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-48 w-full" />
                </div>
                <div className="space-y-6">
                    <Skeleton className="h-64 w-full" />
                </div>
            </div>
        </div>
    );
  }


  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">إعدادات الموقع</h1>
        <p className="text-muted-foreground">التحكم في الإعدادات العامة للمنصة.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>إعدادات الدفع</CardTitle>
                    <CardDescription>أدخل معلومات طرق الدفع التي ستظهر للمستخدمين عند شحن الرصيد.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="vodafone-number">رقم فودافون كاش</Label>
                        <Input id="vodafone-number" value={vodafoneNumber} onChange={e => setVodafoneNumber(e.target.value)} placeholder="010xxxxxxxx" />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="binance-id">معرف Binance Pay</Label>
                        <Input id="binance-id" value={binanceId} onChange={e => setBinanceId(e.target.value)} placeholder="USER12345" />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="usd-rate">سعر صرف الدولار (مقابل الجنيه المصري)</Label>
                        <Input id="usd-rate" type="number" value={usdRate} onChange={e => setUsdRate(e.target.value)} placeholder="50" />
                    </div>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>إعدادات عامة</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-2">
                        <Label htmlFor="whatsapp-support">رابط دعم واتساب</Label>
                        <Input id="whatsapp-support" value={whatsappSupport} onChange={e => setWhatsappSupport(e.target.value)} placeholder="https://wa.me/2010xxxxxxxx" />
                    </div>
                </CardContent>
             </Card>
        </div>

        <div className="space-y-6">
            <DealOfTheDayPreview />
            <MaintenanceCard />
        </div>
      </div>
       <Separator className="my-6" />
        <CardFooter className="flex justify-end p-0">
            <Button onClick={handleSaveChanges} disabled={isSaving}>
                {isSaving && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                حفظ التغييرات
            </Button>
        </CardFooter>
    </div>
  );
}
