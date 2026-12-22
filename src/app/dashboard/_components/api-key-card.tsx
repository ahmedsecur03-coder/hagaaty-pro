'use client';

import { useState, useMemo } from 'react';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import type { User } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Copy, RefreshCw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';

export function ApiKeyCard() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isGenerating, setIsGenerating] = useState(false);

    const userDocRef = useMemo(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
    const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);

    const apiKey = userData?.apiKey || '...';

    const handleCopyToClipboard = () => {
        if (!apiKey) return;
        navigator.clipboard.writeText(apiKey);
        toast({ title: 'تم النسخ!', description: 'تم نسخ مفتاح API الخاص بك.' });
    };

    const handleRegenerateKey = async () => {
        if (!userDocRef) return;
        setIsGenerating(true);
        const newKey = `hy_${crypto.randomUUID()}`;
        
        updateDoc(userDocRef, { apiKey: newKey })
            .then(() => {
                toast({ title: 'نجاح!', description: 'تم إنشاء مفتاح API جديد.' });
            })
            .catch(error => {
                const permissionError = new FirestorePermissionError({
                    path: userDocRef.path,
                    operation: 'update',
                    requestResourceData: { apiKey: '...' }
                });
                errorEmitter.emit('permission-error', permissionError);
            })
            .finally(() => {
                setIsGenerating(false);
            });
    };

    if (isUserLoading || isUserDataLoading) {
        return (
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-3/4 mt-2" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-10 w-full" />
                </CardContent>
                <CardFooter>
                    <Skeleton className="h-10 w-32" />
                </CardFooter>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>مفتاح API الخاص بك</CardTitle>
                <CardDescription>استخدم هذا المفتاح لمصادقة طلباتك. حافظ عليه سريًا!</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-2">
                    <Input readOnly value={apiKey} className="font-mono text-center" />
                    <Button variant="outline" size="icon" onClick={handleCopyToClipboard}>
                        <Copy />
                    </Button>
                </div>
            </CardContent>
            <CardFooter>
                <Button variant="destructive" onClick={handleRegenerateKey} disabled={isGenerating}>
                    {isGenerating ? <Loader2 className="animate-spin ml-2" /> : <RefreshCw className="ml-2" />}
                    إعادة إنشاء مفتاح جديد
                </Button>
            </CardFooter>
        </Card>
    );
}
