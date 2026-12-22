

'use client';

import { useState, useMemo, useEffect } from 'react';
import { useUser, useFirestore, useCollection, useDoc, errorEmitter, FirestorePermissionError } from '@/firebase';
import { runTransaction, collection, query, doc, addDoc, orderBy } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Rocket, Loader2, CircleDollarSign, BarChart, Eye, MousePointerClick, Target, Sparkles, Wand2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Campaign, User as UserType, Service } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { PLATFORM_ICONS } from '@/lib/icon-data';
import { getUpdatedCampaign } from '@/lib/campaign-simulator';
import React from 'react';
import { generateCampaignSuggestion } from '@/ai/flows/campaign-suggestion-flow';
import type { CampaignSuggestionOutput } from '@/ai/flows/campaign-suggestion-flow';


type Platform = Campaign['platform'];
type Goal = Campaign['goal'];


const platforms: { name: Platform; title: string; description: string; }[] = [
    { name: 'TikTok', title: 'TikTok Ads', description: 'حقق الانتشار الفيروسي بالإعلانات القصيرة.' },
    { name: 'Facebook', title: 'Facebook & Instagram', description: 'استهداف دقيق لجمهور واسع ومتفاعل.' },
    { name: 'Google', title: 'Google Ads', description: 'الوصول للعملاء أثناء بحثهم عنك.' },
    { name: 'Snapchat', title: 'Snapchat Ads', description: 'تواصل مع جيل الشباب بإعلانات إبداعية.' },
];

const goals: { name: Goal; title: string }[] = [
    { name: 'زيادة الوعي', title: 'زيادة الوعي' },
    { name: 'زيارات للموقع', title: 'زيارات للموقع' },
    { name: 'تفاعل مع المنشور', title: 'تفاعل مع المنشور' },
    { name: 'مشاهدات فيديو', title: 'مشاهدات فيديو' },
    { name: 'تحويلات', title: 'تحويلات' },
];


function CampaignDetailsDialog({ campaign: initialCampaign }: { campaign: Campaign }) {
    const statusVariant = {
        'نشط': 'default',
        'متوقف': 'secondary',
        'مكتمل': 'outline',
        'بانتظار المراجعة': 'destructive',
    } as const;

    const [campaign, setCampaign] = useState(initialCampaign);

    useEffect(() => {
        const updateCampaign = async () => {
            const updated = await getUpdatedCampaign(initialCampaign);
            setCampaign(updated);
        };
        updateCampaign();
    }, [initialCampaign]);

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">عرض التفاصيل</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="font-headline">تفاصيل الحملة: {campaign.name}</DialogTitle>
                    <DialogDescription>نظرة شاملة على أداء حملتك حتى الآن.</DialogDescription>
                </DialogHeader>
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
            </DialogContent>
        </Dialog>
    );
}

function NewCampaignDialog({ userData, user, onCampaignCreated, children, open, onOpenChange, initialData }: { userData: UserType, user: any, onCampaignCreated: () => void, children?: React.ReactNode, open: boolean, onOpenChange: (open: boolean) => void, initialData?: Partial<CampaignSuggestionOutput> }) {
    const firestore = useFirestore();
    const { toast } = useToast();
    
    const [name, setName] = useState('');
    const [platform, setPlatform] = useState<Platform | undefined>();
    const [goal, setGoal] = useState<Goal | undefined>();
    const [targetAudience, setTargetAudience] = useState('');
    const [budget, setBudget] = useState('');
    const [loading, setLoading] = useState(false);

    // When the dialog opens with initial data, populate the state
    React.useEffect(() => {
        if (open && initialData) {
            setName(initialData.name || '');
            setPlatform(initialData.platform as Platform || undefined);
            setGoal(initialData.goal as Goal || undefined);
            setTargetAudience(initialData.targetAudience || '');
            setBudget(''); // Keep budget clear for user input
        } else if (!open) {
            // Reset form when dialog closes
            setName(''); setPlatform(undefined); setGoal(undefined); setTargetAudience(''); setBudget('');
        }
    }, [open, initialData]);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const budgetAmount = parseFloat(budget);

        if (!firestore || !user || !name || !platform || !goal || !targetAudience || !budgetAmount || budgetAmount <= 0) {
            toast({ variant: 'destructive', title: 'خطأ', description: 'الرجاء ملء جميع الحقول بشكل صحيح.' });
            return;
        }

        if ((userData.adBalance ?? 0) < budgetAmount) {
            toast({ variant: 'destructive', title: 'خطأ', description: 'رصيدك الإعلاني غير كافٍ لهذه الميزانية.' });
            return;
        }

        setLoading(true);

        const userDocRef = doc(firestore, 'users', user.uid);
        const campaignsColRef = collection(firestore, `users/${user.uid}/campaigns`);

        try {
            await runTransaction(firestore, async (transaction) => {
                const userDoc = await transaction.get(userDocRef);
                if (!userDoc.exists()) throw new Error("المستخدم غير موجود.");

                const currentAdBalance = userDoc.data().adBalance ?? 0;
                if (currentAdBalance < budgetAmount) throw new Error("رصيد الإعلانات غير كاف.");

                transaction.update(userDocRef, { adBalance: currentAdBalance - budgetAmount });
                
                const newCampaignData: Omit<Campaign, 'id'> = {
                    userId: user.uid,
                    name,
                    platform: platform as Campaign['platform'],
                    goal,
                    targetAudience,
                    startDate: new Date().toISOString(),
                    budget: budgetAmount,
                    spend: 0,
                    status: 'بانتظار المراجعة',
                    impressions: 0,
                    clicks: 0,
                    results: 0,
                    ctr: 0,
                    cpc: 0,
                    lastUpdated: new Date().toISOString(),
                };
                
                const newCampaignDoc = doc(campaignsColRef); 
                transaction.set(newCampaignDoc, newCampaignData);
            });

            toast({ title: 'نجاح!', description: 'تم إنشاء حملتك وهي الآن قيد المراجعة.' });
            onCampaignCreated();
            onOpenChange(false);
        } catch (error: any) {
            if(error.message.includes('رصيد')) {
                 toast({ variant: 'destructive', title: 'فشل إنشاء الحملة', description: error.message });
            } else {
                const permissionError = new FirestorePermissionError({
                    path: userDocRef.path,
                    operation: 'update'
                });
                errorEmitter.emit('permission-error', permissionError);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {children && <DialogTrigger asChild>{children}</DialogTrigger>}
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="font-headline">حملة إعلانية جديدة</DialogTitle>
                    <DialogDescription>
                        {initialData?.reasoning && (
                           <span className="flex items-start gap-2 bg-primary/10 p-2 rounded-md border border-primary/20 text-primary-foreground/80">
                                <Wand2 className="h-4 w-4 mt-1 text-primary shrink-0" />
                                <span>{initialData.reasoning}</span>
                           </span>
                        )}
                        سيتم خصم الميزانية من رصيد الإعلانات.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                     <div className="space-y-2">
                        <Label htmlFor="campaign-name">اسم الحملة</Label>
                        <Input id="campaign-name" value={name} onChange={(e) => setName(e.target.value)} required />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="platform">المنصة</Label>
                         <Select onValueChange={(value) => setPlatform(value as Platform)} value={platform}>
                            <SelectTrigger id="platform"><SelectValue placeholder="اختر منصة إعلانية" /></SelectTrigger>
                            <SelectContent>
                                {platforms.map(p => <SelectItem key={p.name} value={p.name}>{p.title}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="goal">الهدف من الحملة</Label>
                         <Select onValueChange={(value) => setGoal(value as Goal)} value={goal}>
                            <SelectTrigger id="goal"><SelectValue placeholder="اختر هدف الحملة" /></SelectTrigger>
                            <SelectContent>
                                {goals.map(g => <SelectItem key={g.name} value={g.name}>{g.title}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="target-audience">الرابط أو وصف الجمهور المستهدف</Label>
                        <Textarea id="target-audience" value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} required placeholder="مثال: شباب في مصر مهتمون بكرة القدم أو رابط المنشور/الفيديو" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="budget">الميزانية ($)</Label>
                        <Input id="budget" type="number" value={budget} onChange={(e) => setBudget(e.target.value)} required min="5" />
                         <p className="text-xs text-muted-foreground">رصيدك الإعلاني الحالي: ${userData.adBalance?.toFixed(2) ?? '0.00'}</p>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading} className="w-full">
                            {loading ? <Loader2 className="animate-spin" /> : 'إنشاء ومراجعة'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

function GenerateCampaignDialog({ onGenerated, services }: { onGenerated: (data: CampaignSuggestionOutput) => void; services: Service[] }) {
    const { toast } = useToast();
    const [open, setOpen] = useState(false);
    const [idea, setIdea] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsGenerating(true);
        try {
            const result = await generateCampaignSuggestion({
                idea,
                services: services.map(s => ({ id: s.id, platform: s.platform, category: s.category })),
            });
            onGenerated(result);
            setOpen(false);
            setIdea('');
        } catch (error) {
            console.error("AI Suggestion Error:", error);
            toast({ variant: 'destructive', title: 'فشل الاقتراح', description: 'حدث خطأ أثناء توليد الاقتراح بالذكاء الاصطناعي.' });
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="w-full text-lg py-6 border-primary text-primary hover:bg-primary/10 hover:text-primary">
                    <Sparkles className="ml-2 h-5 w-5" />
                    إنشاء حملة بالمساعد الذكي
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="font-headline">مساعد الحملات الذكي</DialogTitle>
                    <DialogDescription>فقط صف فكرتك الإعلانية، وسيقوم المساعد باقتراح باقي التفاصيل.</DialogDescription>
                </DialogHeader>
                 <form onSubmit={handleGenerate} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="idea">فكرتك الإعلانية</Label>
                        <Textarea id="idea" value={idea} onChange={(e) => setIdea(e.target.value)} required placeholder="مثال: أريد الترويج لمتجري الجديد لأحذية الرياضة في القاهرة."/>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isGenerating}>
                            {isGenerating ? <Loader2 className="animate-spin" /> : "اقتراح تفاصيل الحملة"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function CampaignsSkeleton() {
    return (
        <div className="space-y-6 pb-8">
            <div>
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-5 w-2/3 mt-2" />
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
            </div>
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-1/2" />
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                {Array.from({ length: 4 }).map((_, i) => <TableHead key={i}><Skeleton className="h-5 w-full" /></TableHead>)}
                            </TableRow>
                        </TableHeader>
                         <TableBody>
                            {Array.from({ length: 3 }).map((_, i) => (
                                <TableRow key={i}>
                                    {Array.from({ length: 4 }).map((_, j) => <TableCell key={j}><Skeleton className="h-6 w-full" /></TableCell>)}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

function CampaignRow({ campaign: initialCampaign }: { campaign: Campaign }) {
    const [campaign, setCampaign] = useState(initialCampaign);

    useEffect(() => {
        const updateCampaign = async () => {
            const updated = await getUpdatedCampaign(initialCampaign);
            setCampaign(updated);
        };
        updateCampaign();
    }, [initialCampaign]);

    const statusVariant = {
        'نشط': 'default',
        'متوقف': 'secondary',
        'مكتمل': 'outline',
        'بانتظار المراجعة': 'destructive',
    } as const;

    const Icon = PLATFORM_ICONS[campaign.platform] || PLATFORM_ICONS.Default;

    return (
        <TableRow>
            <TableCell className="font-medium flex items-center gap-2">
                <Icon className="w-4 h-4 text-muted-foreground" />
                <span>{campaign.name}</span>
            </TableCell>
            <TableCell><Badge variant={statusVariant[campaign.status] || 'secondary'}>{campaign.status}</Badge></TableCell>
            <TableCell>
                <div className='flex flex-col gap-1'>
                    <span className='font-mono'>${(campaign.spend ?? 0).toFixed(2)} / ${campaign.budget.toFixed(2)}</span>
                    <div className="w-full bg-muted rounded-full h-1.5">
                        <div className="bg-primary h-1.5 rounded-full" style={{width: `${(campaign.spend / (campaign.budget || 1)) * 100}%`}}></div>
                    </div>
                </div>
            </TableCell>
            <TableCell className="text-right">
                <CampaignDetailsDialog campaign={initialCampaign} />
            </TableCell>
        </TableRow>
    );
}


export default function CampaignsPage() {
    const { user: authUser, isUserLoading } = useUser();
    const firestore = useFirestore();
    const [isNewCampaignOpen, setIsNewCampaignOpen] = useState(false);
    const [initialCampaignData, setInitialCampaignData] = useState<Partial<CampaignSuggestionOutput> | undefined>(undefined);


    const campaignsQuery = useMemo(
        () => (firestore && authUser ? query(collection(firestore, `users/${authUser.uid}/campaigns`), orderBy('startDate', 'desc')) : null),
        [firestore, authUser]
    );
    const { data: campaigns, isLoading: campaignsLoading, forceCollectionUpdate } = useCollection<Campaign>(campaignsQuery);
    
    const userDocRef = useMemo(
        () => (firestore && authUser ? doc(firestore, 'users', authUser.uid) : null),
        [firestore, authUser]
    );
    const { data: userData, isLoading: userLoading } = useDoc<UserType>(userDocRef);

    const servicesQuery = useMemo(() => firestore ? collection(firestore, 'services') : null, [firestore]);
    const { data: allServices, isLoading: servicesLoading } = useCollection<Service>(servicesQuery);

    const isLoading = isUserLoading || campaignsLoading || userLoading || servicesLoading;

    const handleAiGenerated = (data: CampaignSuggestionOutput) => {
        setInitialCampaignData(data);
        setIsNewCampaignOpen(true);
    };

    if (isLoading || !userData || !authUser || !allServices) {
        return <CampaignsSkeleton />;
    }

  return (
     <div className="space-y-6 pb-8">
        <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline">مركز الحملات الإعلانية</h1>
            <p className="text-muted-foreground">
             أنشئ، حلل، وحسّن حملاتك التسويقية على جميع المنصات الكبرى من مكان واحد.
            </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button className="w-full text-lg py-6" onClick={() => { setInitialCampaignData(undefined); setIsNewCampaignOpen(true); }}>
                <PlusCircle className="ml-2 h-5 w-5" />
                إنشاء حملة إعلانية يدوياً
            </Button>
             <GenerateCampaignDialog onGenerated={handleAiGenerated} services={allServices} />
        </div>

        <NewCampaignDialog 
            userData={userData} 
            user={authUser} 
            onCampaignCreated={forceCollectionUpdate}
            open={isNewCampaignOpen}
            onOpenChange={setIsNewCampaignOpen}
            initialData={initialCampaignData}
        />
        
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">سجل الحملات الأخيرة</CardTitle>
                <CardDescription>قائمة بجميع حملاتك الإعلانية في النظام. يمكنك تتبع أدائها وتفاصيلها من هنا.</CardDescription>
            </CardHeader>
            <CardContent>
                {campaigns && campaigns.length > 0 ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>اسم الحملة</TableHead>
                                <TableHead>الحالة</TableHead>
                                <TableHead>الإنفاق / الميزانية</TableHead>
                                <TableHead className="text-right">الإجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {campaigns.map((campaign) => (
                                <CampaignRow key={campaign.id} campaign={campaign} />
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="text-center py-10">
                        <Rocket className="mx-auto h-12 w-12 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-medium">ابدأ حملتك الإعلانية الأولى</h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            ليس لديك أي حملات إعلانية حتى الآن. أنشئ حملة جديدة لتبدأ.
                        </p>
                         <Button className="mt-4" onClick={() => setIsNewCampaignOpen(true)}>
                            <PlusCircle className="ml-2 h-4 w-4" />
                            إنشاء حملة جديدة
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>

    </div>
  );
}
