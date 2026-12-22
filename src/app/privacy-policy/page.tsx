import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'سياسة الخصوصية',
  description: 'سياسة الخصوصية وحماية البيانات في منصة حاجاتي Hagaaty SMM.',
  alternates: { canonical: '/privacy-policy' },
};


import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import PublicLayout from "../public-layout";

export default function PrivacyPolicyPage() {
    return (
        <PublicLayout>
            <div className="max-w-4xl mx-auto pb-12">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline text-3xl">سياسة الخصوصية</CardTitle>
                        <CardDescription>آخر تحديث: 25 يوليو 2024</CardDescription>
                    </CardHeader>
                    <CardContent className="prose prose-slate prose-headings:text-foreground prose-p:text-muted-foreground prose-strong:text-foreground prose-a:text-primary max-w-none">
                        <h2>1. البيانات التي نجمعها</h2>
                        <p>
                            نقوم بجمع المعلومات التي تقدمها مباشرة عند إنشاء حساب، مثل اسمك وبريدك الإلكتروني. كما نقوم بجمع بيانات حول طلباتك ومعاملاتك على المنصة.
                        </p>
                        
                        <h2>2. كيف نستخدم بياناتك</h2>
                        <p>
                            نستخدم بياناتك لتوفير خدماتنا وتحسينها، ومعالجة معاملاتك، والتواصل معك بشأن حسابك أو طلباتك، وإرسال تحديثات تسويقية إذا وافقت على ذلك.
                        </p>

                        <h2>3. مشاركة البيانات</h2>
                        <p>
                            نحن لا نبيع أو نؤجر بياناتك الشخصية لأطراف ثالثة. قد نشارك معلوماتك مع مزودي الخدمات الذين يساعدوننا في تشغيل المنصة، ولكنهم ملزمون بالحفاظ على سريتها.
                        </p>

                        <h2>4. أمان البيانات</h2>
                        <p>
                           نتخذ تدابير أمنية معقولة لحماية معلوماتك من الوصول غير المصرح به أو التغيير أو الكشف أو الإتلاف. نستخدم المصادقة الآمنة وتشفير البيانات لحماية حسابك.
                        </p>

                        <h2>5. ملفات تعريف الارتباط (Cookies)</h2>
                        <p>
                            نستخدم ملفات تعريف الارتباط لتحسين تجربتك على الموقع، مثل تذكر معلومات تسجيل الدخول الخاصة بك وتفضيلاتك. يمكنك التحكم في استخدام ملفات تعريف الارتباط من خلال إعدادات متصفحك.
                        </p>

                        <h2>6. حقوقك</h2>
                        <p>
                            لديك الحق في الوصول إلى بياناتك الشخصية وتصحيحها أو حذفها. يمكنك إدارة تفضيلات الإشعارات الخاصة بك من صفحة الإعدادات في لوحة التحكم.
                        </p>
                        
                        <h2>7. التغييرات على السياسة</h2>
                        <p>
                            قد نقوم بتحديث سياسة الخصوصية هذه من وقت لآخر. سنقوم بإعلامك بأي تغييرات جوهرية عن طريق نشر السياسة الجديدة على هذه الصفحة.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </PublicLayout>
    );
}
