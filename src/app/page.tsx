
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DollarSign,
  Rocket,
  ChevronLeft,
  Zap,
  BarChart,
  Users,
  Package,
} from 'lucide-react';
import Link from 'next/link';
import { collection, query, limit } from 'firebase/firestore';
import type { Service } from '@/lib/types';
import { PLATFORM_ICONS } from '@/lib/icon-data';
import PublicLayout from './public-layout';
import { useCollection, useFirestore } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';

function FeaturedServices() {
    const firestore = useFirestore();
    const servicesQuery = useMemo(
      () => (firestore ? query(collection(firestore, 'services'), limit(8)) : null),
      [firestore]
    );
    const { data: featuredServices, isLoading } = useCollection<Service>(servicesQuery);

    if (isLoading) {
        return (
             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-64" />)}
            </div>
        )
    }

    if (!featuredServices || featuredServices.length === 0) {
        return null;
    }
    
    return (
        <section>
            <div className="text-center mb-12">
                <h2 className="text-3xl lg:text-4xl font-bold font-headline">نظرة على خدماتنا الكونية</h2>
                <p className="text-muted-foreground mt-2">عينة من الخدمات الأكثر طلبًا التي نقدمها لرواد الفضاء الرقمي.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {featuredServices.map(service => {
                    const Icon = PLATFORM_ICONS[service.platform as keyof typeof PLATFORM_ICONS] || PLATFORM_ICONS.Default;
                    return (
                        <Card key={service.id} className="flex flex-col text-center items-center justify-center hover:border-primary/50 transition-all duration-300 group hover:-translate-y-2 hover:shadow-primary/20 hover:shadow-lg">
                           <CardHeader>
                               <div className="p-4 bg-muted rounded-full border mb-4">
                                    <Icon className="w-8 h-8 text-foreground" />
                                </div>
                                <CardTitle className="text-lg leading-tight">{service.category}</CardTitle>
                                <CardDescription>{service.platform}</CardDescription>
                           </CardHeader>
                            <CardContent className="flex-grow flex flex-col justify-end w-full">
                                <div className="my-4">
                                    <p className="text-4xl font-bold text-primary">${service.price.toFixed(3)}</p>
                                    <p className="text-xs text-muted-foreground">/ لكل 1000</p>
                                </div>
                                <Button asChild variant="outline" className="w-full transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                        <Link href={`/dashboard?platform=${encodeURIComponent(service.platform)}`}>
                                        <ChevronLeft className="h-4 w-4 ml-2" />
                                        اطلب الآن
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
                <div className="text-center mt-12">
                <Button size="lg" variant="secondary" asChild>
                    <Link href="/services">
                        استعراض جميع الخدمات
                    </Link>
                </Button>
            </div>
        </section>
    )
}

const testimonials = [
  {
    name: "علي القحطاني",
    title: "صاحب متجر إلكتروني",
    avatar: PlaceHolderImages.find(p => p.id === 'avatar1')?.imageUrl,
    quote: "منصة حاجاتي غيرت قواعد اللعبة بالنسبة لمتجري. خدمة العملاء ممتازة والنتائج فاقت توقعاتي. أنصح بها بشدة!",
  },
  {
    name: "فاطمة الزهراء",
    title: "صانعة محتوى",
    avatar: PlaceHolderImages.find(p => p.id === 'avatar2')?.imageUrl,
    quote: "كنت أعاني من الوصول لجمهور جديد، ولكن بفضل خدمات حاجاتي، تضاعف عدد المتابعين والتفاعل على حسابي في وقت قياسي.",
  },
  {
    name: "محمد الأنصاري",
    title: "مسوق رقمي",
    avatar: PlaceHolderImages.find(p => p.id === 'avatar3')?.imageUrl,
    quote: "كفاءة، سرعة، وأسعار لا تقبل المنافسة. لوحة التحكم سهلة الاستخدام وتوفر كل ما أحتاجه لإدارة طلبات عملائي.",
  },
]

const steps = [
    {
        icon: DollarSign,
        title: "اشحن رصيدك",
        description: "اختر من بين طرق الدفع المتعددة والآمنة لإضافة رصيد إلى محفظتك الكونية."
    },
    {
        icon: Package,
        title: "اختر خدمتك",
        description: "تصفح كتالوج الخدمات الواسع لدينا، واختر الخدمة التي تناسب هدفك وميزانيتك."
    },
    {
        icon: BarChart,
        title: "شاهد الصعود",
        description: "تابع طلبك وهو يكتمل، وشاهد نمو حساباتك وأعمالك بسرعة الصاروخ."
    }
]


export default function HomePage() {
  return (
    <PublicLayout>
        <div className="space-y-24 md:space-y-32 pb-8">
            <section className="text-center pt-20 pb-12">
                <h1 className="text-5xl lg:text-7xl font-bold font-headline tracking-tighter animated-gradient-text bg-gradient-to-r from-primary via-fuchsia-500 to-cyan-500">
                    بوابتك إلى الكون الرقمي
                </h1>
                <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
                    منصة حاجاتي هي مركزك المتكامل للخدمات الرقمية. نقدم خدمات SMM، إدارة حملات إعلانية، ونظام إحالة فريد لنمو أعمالك بسرعة الصاروخ.
                </p>
                <div className="mt-10 flex justify-center gap-4">
                    <Button size="lg" asChild className="text-lg py-7 px-8 transition-transform hover:scale-105">
                        <Link href="/signup">
                            <Rocket className="ml-2" />
                            انطلق الآن
                        </Link>
                    </Button>
                </div>
            </section>

             <section>
                <div className="text-center mb-12">
                    <h2 className="text-3xl lg:text-4xl font-bold font-headline">أطلق حملتك في 3 خطوات</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {steps.map((step, index) => (
                         <div key={step.title} className="relative flex flex-col items-center text-center">
                            <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 border-2 border-primary/20 text-primary mb-6">
                                <step.icon className="h-10 w-10" />
                            </div>
                            <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                            <p className="text-muted-foreground">{step.description}</p>
                            {index < steps.length - 1 && (
                                <div className="hidden md:block absolute top-10 right-0 w-full translate-x-1/2">
                                    <svg width="100%" height="2" viewBox="0 0 200 2" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <line x1="0" y1="1" x2="200" y2="1" stroke="hsl(var(--border))" strokeWidth="2" strokeDasharray="8 8"/>
                                    </svg>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </section>


            <section>
                <div className="text-center mb-12">
                    <h2 className="text-3xl lg:text-4xl font-bold font-headline">لماذا يثق بنا رواد الفضاء الرقمي؟</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                     {testimonials.map((testimonial, index) => (
                        <Card key={index} className="bg-card/50 border-border/50">
                            <CardContent className="pt-6">
                               <blockquote className="space-y-4">
                                 <p className="text-lg">&ldquo;{testimonial.quote}&rdquo;</p>
                                 <footer className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={testimonial.avatar} alt={testimonial.name} data-ai-hint="person portrait" />
                                        <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold text-foreground">{testimonial.name}</p>
                                        <p className="text-sm text-muted-foreground">{testimonial.title}</p>
                                    </div>
                                 </footer>
                               </blockquote>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>

           <FeaturedServices />

            <section className="text-center py-12 bg-primary/10 rounded-lg">
                 <h2 className="text-3xl lg:text-4xl font-bold font-headline">جاهز للسيطرة على الكون الرقمي؟</h2>
                 <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">انضم إلى آلاف المستخدمين الذين يثقون في حاجاتي لتحقيق أهدافهم التسويقية والوصول إلى أبعاد جديدة من النجاح.</p>
                 <Button size="lg" asChild className="text-lg py-7 px-8 transition-transform hover:scale-105 mt-8">
                    <Link href="/signup">
                        <Zap className="ml-2" />
                        ابدأ رحلتك الفضائية الآن
                    </Link>
                </Button>
            </section>

        </div>
    </PublicLayout>
  );
}
