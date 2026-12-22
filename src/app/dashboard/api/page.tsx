'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Code2 } from "lucide-react";
import { useUser, useFirestore, useDoc } from "@/firebase";
import { doc } from 'firebase/firestore';
import type { User as UserType } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { ApiKeyCard } from "@/app/dashboard/_components/api-key-card";
import { useMemo } from "react";


const CodeExample = ({ code, language }: { code: string; language: string }) => {
    return (
         <div className="rounded-md overflow-hidden bg-muted/70 border border-black/[0.06]">
            <SyntaxHighlighter language={language} style={vscDarkPlus} customStyle={{ margin: 0, padding: '1.5rem', direction: 'ltr' }}>
                {code.trim()}
            </SyntaxHighlighter>
        </div>
    );
};


export default function ApiPage() {
    const { user } = useUser();
    const firestore = useFirestore();
     const userDocRef = useMemo(
        () => (firestore && user ? doc(firestore, 'users', user.uid) : null),
        [firestore, user]
    );
    const { data: userData } = useDoc<UserType>(userDocRef);

    const apiKey = userData?.apiKey || 'YOUR_API_KEY';

    const addOrderExample = `{
  "key": "${apiKey}",
  "action": "add",
  "service": 1,
  "link": "https://www.instagram.com/p/C0_Zg3yI3bJ/",
  "quantity": 1000
}`;

    const orderStatusExample = `{
  "key": "${apiKey}",
  "action": "status",
  "order": 12345
}`;

    const servicesListExample = `{
  "key": "${apiKey}",
  "action": "services"
}`;

    return (
        <div className="space-y-6 pb-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline flex items-center gap-2">
                    <Code2 className="h-8 w-8 text-primary" />
                    <span>واجهة برمجة التطبيقات (API)</span>
                </h1>
                <p className="text-muted-foreground">
                    أتمتة طلباتك وادمج خدمات حاجاتي في تطبيقاتك الخاصة.
                </p>
            </div>
            
            <ApiKeyCard />

            <Card>
                <CardHeader>
                    <CardTitle>نقطة النهاية (Endpoint)</CardTitle>
                     <CardDescription>
                        جميع الطلبات يتم إرسالها إلى نقطة النهاية التالية عبر طريقة POST:
                    </CardDescription>
                    <Input readOnly value="https://smm.hagaaty.pro/api/v2" className="text-center font-mono" />
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="addOrder">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="addOrder">إضافة طلب</TabsTrigger>
                            <TabsTrigger value="orderStatus">حالة الطلب</TabsTrigger>
                            <TabsTrigger value="servicesList">قائمة الخدمات</TabsTrigger>
                        </TabsList>
                        <TabsContent value="addOrder" className="mt-4">
                            <h3 className="font-semibold text-lg mb-2">إضافة طلب جديد</h3>
                            <p className="text-sm text-muted-foreground mb-4">استخدم هذا الإجراء لوضع طلب جديد في النظام.</p>
                            <CodeExample code={addOrderExample} language="json" />
                        </TabsContent>
                        <TabsContent value="orderStatus" className="mt-4">
                            <h3 className="font-semibold text-lg mb-2">الاستعلام عن حالة طلب</h3>
                            <p className="text-sm text-muted-foreground mb-4">استخدم هذا الإجراء للحصول على حالة طلب معين.</p>
                             <CodeExample code={orderStatusExample} language="json" />
                        </TabsContent>
                        <TabsContent value="servicesList" className="mt-4">
                            <h3 className="font-semibold text-lg mb-2">الحصول على قائمة الخدمات</h3>
                            <p className="text-sm text-muted-foreground mb-4">استخدم هذا الإجراء للحصول على قائمة بجميع الخدمات المتاحة.</p>
                            <CodeExample code={servicesListExample} language="json" />
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

        </div>
    );
}
