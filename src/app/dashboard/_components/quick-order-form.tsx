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
  handleSubmit,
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
  return (
    <div className="apple-card p-5 sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-black/[0.06]">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">تقديم طلب جديد</h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            اختر المنصة، الفئة، ثم الخدمة لإتمام طلبك فوراً.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" asChild size="sm" className="rounded-full h-9 text-xs font-medium">
            <Link href="/dashboard/campaigns">
              <Megaphone className="w-3.5 h-3.5 ml-1.5" />
              الحملات الإعلانية
            </Link>
          </Button>
          <Button variant="secondary" asChild size="sm" className="rounded-full h-9 text-xs font-medium text-primary bg-primary/10 hover:bg-primary/15">
            <a href="https://hagaaty.pro" target="_blank" rel="noopener">
              <Briefcase className="w-3.5 h-3.5 ml-1.5" />
              حسابات أجنسي
            </a>
          </Button>
          <Button variant="secondary" asChild size="sm" className="rounded-full h-9 text-xs font-medium">
            <Link href="/dashboard/support">
              <AppWindow className="w-3.5 h-3.5 ml-1.5" />
              تصميم المواقع
            </Link>
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-7">
        {/* Step 1: Platform */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
              1
            </span>
            <Label className="text-sm font-semibold text-foreground">اختر المنصة</Label>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 max-h-56 overflow-y-auto pl-1">
            {platforms.map((platform) => {
              const Icon = PLATFORM_ICONS[platform] || PLATFORM_ICONS.Default;
              const isSelected = selectedPlatform === platform;
              return (
                <button
                  key={platform}
                  type="button"
                  onClick={() => handlePlatformSelect(platform)}
                  className={cn(
                    'flex flex-col items-center justify-center gap-2 rounded-2xl border px-3 py-3.5 text-center transition-all duration-150',
                    isSelected
                      ? 'bg-primary text-white border-primary shadow-[0_6px_16px_rgba(124,58,237,0.28)] scale-[1.02]'
                      : 'bg-muted/40 text-foreground border-black/[0.06] hover:bg-white hover:border-primary/40 hover:shadow-sm'
                  )}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="text-xs font-semibold leading-tight line-clamp-1">{platform}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Category */}
        {selectedPlatform && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <Label className="text-sm font-semibold text-foreground">اختر الفئة</Label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {categories.map((cat) => {
                const Icon = CATEGORY_ICONS[cat] || CATEGORY_ICONS.Default;
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={cn(
                      'flex items-center gap-3 rounded-2xl border p-3.5 text-right transition-all duration-150',
                      isSelected
                        ? 'bg-primary/10 border-primary text-primary ring-1 ring-primary/30'
                        : 'bg-white border-black/[0.07] text-foreground hover:border-primary/35 hover:bg-muted/30'
                    )}
                  >
                    <div
                      className={cn(
                        'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
                        isSelected ? 'bg-primary text-white' : 'bg-muted text-primary'
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs sm:text-sm font-semibold leading-snug line-clamp-2">
                      {cat}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 3: Services */}
        {selectedCategory && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <Label className="text-sm font-semibold text-foreground">اختر الخدمة</Label>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">
                {services.length} خدمة متاحة
              </span>
            </div>

            <div className="rounded-2xl border border-black/[0.07] overflow-hidden bg-white">
              <div className="max-h-[380px] overflow-y-auto divide-y divide-black/[0.05]">
                {services.map((s) => {
                  const isSelected = selectedServiceId === s.id;
                  return (
                    <div
                      key={s.id}
                      onClick={() => handleServiceChange(s.id)}
                      className={cn(
                        'flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 cursor-pointer transition-colors',
                        isSelected ? 'bg-primary/[0.06]' : 'hover:bg-muted/40'
                      )}
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-muted text-muted-foreground shrink-0">
                            #{s.id}
                          </span>
                          <p className="text-xs sm:text-sm font-medium text-foreground line-clamp-1">
                            {s.description}
                          </p>
                        </div>
                        <p className="text-[11px] text-muted-foreground tabular-nums">
                          الحد الأدنى: {s.min} · الحد الأقصى: {s.max}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="text-left sm:text-center">
                          <p className="text-sm font-bold text-primary tabular-nums">
                            ${s.price.toFixed(4)}
                          </p>
                          <p className="text-[10px] text-muted-foreground">لكل 1000</p>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant={isSelected ? 'default' : 'outline'}
                          className={cn('rounded-full h-8 px-4 text-xs font-semibold', isSelected && 'shadow-sm')}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleServiceChange(s.id);
                          }}
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-3.5 h-3.5 ml-1" />
                              تم الاختيار
                            </>
                          ) : (
                            'اختر'
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Details & Submit */}
        {selectedService && (
          <div className="space-y-5 pt-6 border-t border-black/[0.06]">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
                4
              </span>
              <Label className="text-sm font-semibold text-foreground">أكمل تفاصيل الطلب</Label>
            </div>

            <div className="rounded-2xl bg-muted/50 border border-black/[0.05] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-foreground">
                  الخدمة #{selectedService.id}
                </span>
                <Button variant="link" asChild className="p-0 h-auto text-xs font-semibold">
                  <Link href={`/services/${selectedService.id}`}>
                    التفاصيل الكاملة
                    <ArrowRight className="w-3 h-3 mr-1" />
                  </Link>
                </Button>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed max-h-20 overflow-y-auto">
                {selectedService.description}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="link" className="text-xs font-semibold">الرابط المطلوب</Label>
                <Input
                  id="link"
                  dir="ltr"
                  placeholder="https://..."
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  required
                  className="h-11 rounded-xl bg-muted/30 border-black/[0.09] focus-visible:bg-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity" className="text-xs font-semibold">
                  الكمية ({selectedService.min} – {selectedService.max})
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  placeholder="1000"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                  min={selectedService.min}
                  max={selectedService.max}
                  className="h-11 rounded-xl bg-muted/30 border-black/[0.09] focus-visible:bg-white tabular-nums"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-primary/[0.06] border border-primary/15 p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">إجمالي التكلفة</p>
                {discountPercentage > 0 && (
                  <p className="text-xs text-primary font-medium mt-0.5">
                    شامل خصم رتبتك ({Math.round(discountPercentage * 100)}%)
                  </p>
                )}
              </div>
              <p className="text-2xl font-bold text-primary tabular-nums">${cost.toFixed(4)}</p>
            </div>

            <Button
              type="submit"
              className="w-full h-12 rounded-xl text-base font-bold shadow-[0_6px_18px_rgba(124,58,237,0.28)]"
              disabled={isSubmitting}
            >
              {isSubmitting ? <Loader2 className="animate-spin" /> : 'تأكيد وشراء الخدمة'}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
};

// The main export is now a simple wrapper.
export function QuickOrderForm({ user, onOrderSuccess, prefilledServiceId }: { user: any, onOrderSuccess: () => void, prefilledServiceId?: string }) {
  return <QuickOrderFormContainer user={user} onOrderSuccess={onOrderSuccess} prefilledServiceId={prefilledServiceId} />;
}
