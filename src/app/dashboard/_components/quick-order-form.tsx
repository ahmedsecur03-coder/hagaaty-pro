'use client';

import { useState, useMemo, useEffect } from 'react';
import { useUser, useFirestore, useCollection, useDoc } from '@/firebase';
import { collection, doc, query } from 'firebase/firestore';
import type { User as UserType, Order, Service } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { processOrderInTransaction } from '@/lib/service';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Check, Megaphone, Briefcase, AppWindow, ArrowRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';
import { PLATFORM_ICONS, CATEGORY_ICONS } from '@/lib/icon-data';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Link from 'next/link';
import { getRankForSpend } from '@/lib/logic';
import { RANKS } from '@/lib/service-constants';

function QuickOrderFormSkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-1/2" />
                 <Skeleton className="h-4 w-3/4 mt-2" />
            </CardHeader>
            <CardContent>
                 <div className="grid grid-cols-3 gap-2 mb-4">
                     <Skeleton className="h-10 w-full" />
                     <Skeleton className="h-10 w-full" />
                     <Skeleton className="h-10 w-full" />
                 </div>
                <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-8 gap-2">
                    {Array.from({ length: 16 }).map((_, i) => (
                        <Skeleton key={i} className="h-12 w-full" />
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

// Renamed from QuickOrderForm to avoid confusion. This is the main client component.
function QuickOrderFormContainer({ user, onOrderSuccess, prefilledServiceId }: { user: any, onOrderSuccess: () => void, prefilledServiceId?: string }) {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const userDocRef = useMemo(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: userData } = useDoc<UserType>(userDocRef);
  const [rank, setRank] = useState<(typeof RANKS)[number]>(RANKS[0]);

  const servicesQuery = useMemo(() => firestore ? query(collection(firestore, 'services')) : null, [firestore]);
  const { data: allServices, isLoading: servicesLoading } = useCollection<Service>(servicesQuery);

  const [selectedPlatform, setSelectedPlatform] = useState<string | null>('Instagram');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string | undefined>();
  const [link, setLink] = useState('');
  const [quantity, setQuantity] = useState('');
  const [cost, setCost] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);


  useEffect(() => {
    if (prefilledServiceId && allServices) {
        const service = allServices.find(s => s.id === prefilledServiceId);
        if (service) {
            setSelectedPlatform(service.platform);
            setSelectedCategory(service.category);
            setSelectedServiceId(service.id);
        }
    }
  }, [prefilledServiceId, allServices]);


  useEffect(() => {
      const fetchRank = async () => {
          if (userData) {
              const userRank = await getRankForSpend(userData.totalSpent ?? 0);
              setRank(userRank);
          }
      };
      fetchRank();
  }, [userData]);

  const { platforms, categories, services } = useMemo(() => {
    if (!allServices) return { platforms: [], categories: [], services: [] };
    
    const platformOrder = ['Instagram', 'TikTok', 'Facebook', 'YouTube', 'Telegram', 'X (Twitter)', 'Snapchat', 'Kwai', 'VK', 'WhatsApp', 'خدمات الألعاب', 'خرائط جوجل', 'Threads', 'Kick', 'Clubhouse', 'زيارات مواقع'];
    const uniquePlatforms = [...new Set(allServices.map(s => s.platform))];
    uniquePlatforms.sort((a, b) => {
        const indexA = platformOrder.indexOf(a);
        const indexB = platformOrder.indexOf(b);
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
    });


    let categories: string[] = [];
    if (selectedPlatform) {
      categories = [...new Set(allServices.filter(s => s.platform === selectedPlatform).map(s => s.category))];
    }
    
    let services: Service[] = [];
    if (selectedPlatform && selectedCategory) {
        services = allServices.filter(s => s.platform === selectedPlatform && s.category === selectedCategory);
    }
    
    return { platforms: uniquePlatforms, categories, services };
  }, [allServices, selectedPlatform, selectedCategory]);

  const selectedService = useMemo(() => {
    return selectedServiceId ? allServices?.find(s => s.id === selectedServiceId) : null;
  }, [allServices, selectedServiceId]);
  
  const discountPercentage = rank.discount / 100;

  const handlePlatformSelect = (platform: string) => {
    setSelectedPlatform(platform);
    setSelectedCategory(null);
    setSelectedServiceId(undefined);
    resetFormFields();
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setSelectedServiceId(undefined);
    resetFormFields();
  };
  
  const handleServiceChange = (serviceId: string) => {
    setSelectedServiceId(serviceId);
  }

  const resetFormFields = () => {
    setLink('');
    setQuantity('');
    setCost(0);
  };

  useEffect(() => {
    if (selectedService && quantity) {
      const numQuantity = parseInt(quantity, 10);
      if (!isNaN(numQuantity)) {
        const baseCost = (numQuantity / 1000) * selectedService.price;
        const discount = baseCost * discountPercentage;
        setCost(baseCost - discount);
      } else {
        setCost(0);
      }
    } else {
      setCost(0);
    }
  }, [selectedService, quantity, discountPercentage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !user || !selectedService || !link || !quantity || !userDocRef) {
      toast({ variant: "destructive", title: "خطأ", description: "يرجى ملء جميع الحقول." });
      return;
    }

    const numQuantity = parseInt(quantity, 10);
    if (isNaN(numQuantity) || numQuantity <= 0) {
      toast({ variant: "destructive", title: "خطأ", description: "الكمية يجب أن تكون رقماً صحيحاً." });
      return;
    }

    if (numQuantity < selectedService.min || numQuantity > selectedService.max) {
       toast({ variant: "destructive", title: "خطأ", description: `الكمية خارج الحدود المسموحة (${selectedService.min} - ${selectedService.max}).` });
      return;
    }

    setIsSubmitting(true);
    
    try {
        const newOrderData: Omit<Order, 'id' | 'charge' | 'serviceName'> = {
            userId: user.uid,
            serviceId: selectedService.id,
            link: link,
            quantity: numQuantity,
            orderDate: new Date().toISOString(),
            status: 'قيد التنفيذ',
        };

        const result = await processOrderInTransaction(firestore, user.uid, newOrderData, selectedService);

        toast({ title: "تم إرسال الطلب بنجاح!", description: `التكلفة: $${result.finalCost.toFixed(4)}` });
        if (result.promotion) {
          setTimeout(() => {
            if (result.promotion) {
              toast(result.promotion);
            }
          }, 1000);
        }
        
        onOrderSuccess(); // Notify parent component
        setSelectedServiceId(undefined);
        resetFormFields();

    } catch(error: any) {
        if(error.message.includes("رصيدك") || error.message.includes("User performing")) {
            toast({ variant: "destructive", title: "فشل إرسال الطلب", description: error.message });
        } else {
             const permissionError = new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'update',
             });
             errorEmitter.emit('permission-error', permissionError);
        }
    } finally {
        setIsSubmitting(false);
    }
  };

  if (servicesLoading || !userData) {
    return <QuickOrderFormSkeleton />;
  }

  // Pass all state and handlers to the display component
  return (
    <QuickOrderFormDisplay
      platforms={platforms}
      categories={categories}
      services={services}
      selectedPlatform={selectedPlatform}
      selectedCategory={selectedCategory}
      selectedServiceId={selectedServiceId}
      selectedService={selectedService}
      link={link}
      setLink={setLink}
      quantity={quantity}
      setQuantity={setQuantity}
      cost={cost}
      discountPercentage={discountPercentage}
      isSubmitting={isSubmitting}
      handlePlatformSelect={handlePlatformSelect}
      handleCategoryChange={handleCategoryChange}
      handleServiceChange={handleServiceChange}
      handleSubmit={handleSubmit}
    />
  );
}

// This is the "dumb" presentational component. It receives all data and functions as props.
// It contains no hooks and no 'use client' directive.
const QuickOrderFormDisplay = ({
  platforms,
  categories,
  services,
  selectedPlatform,
  selectedCategory,
  selectedServiceId,
  selectedService,
  link,
  setLink,
  quantity,
  setQuantity,
  cost,
  discountPercentage,
  isSubmitting,
  handlePlatformSelect,
  handleCategoryChange,
  handleServiceChange,
  handleSubmit
}: {
  platforms: string[];
  categories: string[];
  services: Service[];
  selectedPlatform: string | null;
  selectedCategory: string | null;
  selectedServiceId?: string;
  selectedService: Service | null | undefined;
  link: string;
  setLink: (value: string) => void;
  quantity: string;
  setQuantity: (value: string) => void;
  cost: number;
  discountPercentage: number;
  isSubmitting: boolean;
  handlePlatformSelect: (platform: string) => void;
  handleCategoryChange: (category: string) => void;
  handleServiceChange: (serviceId: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
}) => {
  const platformColors: { [key: string]: string } = {
    Instagram: 'hover:text-[#E1306C] hover:border-[#E1306C]',
    TikTok: 'hover:text-foreground hover:border-foreground',
    Facebook: 'hover:text-[#1877F2] hover:border-[#1877F2]',
    YouTube: 'hover:text-[#FF0000] hover:border-[#FF0000]',
    Telegram: 'hover:text-[#2AABEE] hover:border-[#2AABEE]',
    'X (Twitter)': 'hover:text-foreground hover:border-foreground',
    Default: 'hover:text-primary hover:border-primary',
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">تقديم طلب جديد</CardTitle>
        <CardDescription>اختر المنصة، ثم الفئة، ثم الخدمة لبدء طلبك.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-6">
            <div className="flex flex-wrap gap-2 justify-center mb-4">
                 <Button variant="outline" asChild size="sm">
                    <Link href="/dashboard/campaigns"><Megaphone className="w-4 h-4 ml-2"/>الحملات الإعلانية</Link>
                 </Button>
                 <Button variant="outline" asChild size="sm">
                    <Link href="/agency-accounts"><Briefcase className="w-4 h-4 ml-2"/>خدمات الوكالة</Link>
                </Button>
                 <Button variant="outline" asChild size="sm">
                    <Link href="/dashboard/support"><AppWindow className="w-4 h-4 ml-2"/>تصميم المواقع</Link>
                 </Button>
            </div>

            <ScrollArea className="w-full">
                <div className="flex space-x-4 pb-4">
                    {platforms.map(platform => {
                        const Icon = PLATFORM_ICONS[platform] || PLATFORM_ICONS.Default;
                        const hoverColor = platformColors[platform] || platformColors.Default;
                        return (
                            <Button 
                                key={platform} 
                                type="button"
                                variant={selectedPlatform === platform ? "default" : "outline"}
                                onClick={() => handlePlatformSelect(platform)}
                                className={cn(
                                    "flex flex-col h-auto p-6 gap-3 flex-shrink-0 transition-all duration-300",
                                    hoverColor,
                                    selectedPlatform === platform && 'border-primary'
                                )}
                            >
                                <Icon className="w-8 h-8"/>
                                <span className="text-xs font-semibold">{platform}</span>
                            </Button>
                        );
                    })}
                </div>
            </ScrollArea>
          
            {selectedPlatform && (
                <div>
                     <Label className="mb-4 block">الفئة</Label>
                     <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {categories.map(cat => {
                            const Icon = CATEGORY_ICONS[cat] || CATEGORY_ICONS.Default;
                            return (
                                <Card 
                                    key={cat}
                                    onClick={() => handleCategoryChange(cat)}
                                    className={cn("cursor-pointer hover:border-primary transition-colors", selectedCategory === cat && "border-primary ring-2 ring-primary")}
                                >
                                    <CardContent className="flex flex-col items-center justify-center p-4 gap-2 text-center">
                                        <Icon className="w-7 h-7 text-primary"/>
                                        <span className="text-sm font-medium">{cat}</span>
                                    </CardContent>
                                </Card>
                            )
                        })}
                     </div>
                </div>
            )}
            
            {selectedCategory && (
                <div>
                     <Label className="mb-4 block">الخدمة</Label>
                      <Card className="overflow-hidden">
                        <Table>
                           <TableHeader>
                                <TableRow>
                                    <TableHead>الخدمة</TableHead>
                                    <TableHead className="text-center">السعر/1k</TableHead>
                                    <TableHead className="text-right"></TableHead>
                                </TableRow>
                           </TableHeader>
                            <TableBody>
                                {services.map(s => (
                                    <TableRow key={s.id} className={cn(selectedServiceId === s.id && "bg-muted")}>
                                        <TableCell>
                                            <p className="font-medium">{s.id}</p>
                                            <p className="text-xs text-muted-foreground line-clamp-1">{s.description}</p>
                                        </TableCell>
                                        <TableCell className="text-center font-mono">${s.price.toFixed(4)}</TableCell>
                                        <TableCell className="text-right">
                                            <Button size="sm" variant={selectedServiceId === s.id ? "default" : "outline"} onClick={() => handleServiceChange(s.id)}>
                                                {selectedServiceId === s.id ? <Check/> : 'اختر'}
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Card>
                </div>
            )}

            {selectedService && (
                <div className="space-y-6 pt-6 border-t">
                    <Card className="bg-muted/50">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center justify-between">
                                <span>وصف الخدمة: {selectedService.id}</span>
                                <Button variant="link" asChild className="p-0 h-auto text-xs"><Link href={`/services/${selectedService.id}`}>عرض كل التفاصيل <ArrowRight className="w-3 h-3 mr-1"/></Link></Button>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                             <ScrollArea className="h-24">
                                <p className="text-muted-foreground text-xs pr-4">{selectedService.description}</p>
                            </ScrollArea>
                        </CardContent>
                    </Card>

                    <div className="grid gap-2">
                        <Label htmlFor="link">الرابط</Label>
                        <Input id="link" placeholder="https://..." value={link} onChange={(e) => setLink(e.target.value)} required />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="quantity">الكمية (الحد الأدنى: {selectedService.min} - الحد الأقصى: {selectedService.max})</Label>
                        <Input id="quantity" type="number" placeholder="1000" value={quantity} onChange={(e) => setQuantity(e.target.value)} required min={selectedService.min} max={selectedService.max}/>
                    </div>

                    <div className="text-sm font-medium text-center p-3 bg-muted rounded-md space-y-1">
                        <div className="flex justify-between text-lg text-primary">
                            <span className="font-bold">السعر:</span>
                            <span className="font-bold">${cost.toFixed(4)}</span>
                        </div>
                        {discountPercentage > 0 && <p className="text-xs text-muted-foreground">(خصم {discountPercentage*100}%)</p>}
                    </div>

                    <Button type="submit" className="w-full text-lg py-6" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="animate-spin" /> : 'شراء الخدمة'}
                    </Button>
                </div>
            )}
        </form>
      </CardContent>
    </Card>
  );
}

// The main export is now a simple wrapper.
export function QuickOrderForm({ user, onOrderSuccess, prefilledServiceId }: { user: any, onOrderSuccess: () => void, prefilledServiceId?: string }) {
  return <QuickOrderFormContainer user={user} onOrderSuccess={onOrderSuccess} prefilledServiceId={prefilledServiceId} />;
}
