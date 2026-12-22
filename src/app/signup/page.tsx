

'use client';
import { useState, Suspense } from 'react';
import { useAuth, useFirestore } from '@/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, runTransaction, collection, query, where, getDocs, limit, Firestore } from 'firebase/firestore';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import type { User } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';
import { AFFILIATE_LEVELS } from '@/lib/service-constants';
import { Skeleton } from '@/components/ui/skeleton';
import { logSystemEvent, notifyUser } from '@/lib/server-actions';
import AuthLogo from '../login/_components/auth-logo';


async function createFullUserProfile(
    firestore: Firestore,
    authUser: import('firebase/auth').User,
    name: string,
    referralCode: string | null
) {
    let referrerId: string | null = null;
    let referrerDocRef: import('firebase/firestore').DocumentReference | null = null;
    let referrerUpdates: Partial<User> = {};

    // Phase 1: Read referrer data (if applicable) before the transaction.
    // This is generally safer to avoid contention inside the transaction.
    if (referralCode) {
        const usersRef = collection(firestore, 'users');
        const q = query(usersRef, where('referralCode', '==', referralCode), limit(1));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
            const referrerDoc = querySnapshot.docs[0];
            referrerId = referrerDoc.id;
            referrerDocRef = referrerDoc.ref;
            const referrerData = referrerDoc.data() as User;
            
            const newReferralsCount = (referrerData.referralsCount || 0) + 1;
            
            const currentLevelKey = referrerData.affiliateLevel || 'برونزي';
            const currentLevel = AFFILIATE_LEVELS[currentLevelKey];

            referrerUpdates = { referralsCount: newReferralsCount };
            if (currentLevel.nextLevel && newReferralsCount >= currentLevel.requirement) {
                referrerUpdates.affiliateLevel = currentLevel.nextLevel as User['affiliateLevel'];
            }
        }
    }

    // Phase 2: Perform all writes in a single atomic transaction.
    await runTransaction(firestore, async (transaction) => {
        const newUserDocRef = doc(firestore, 'users', authUser.uid);
        const avatarUrl = `https://i.pravatar.cc/150?u=${authUser.uid}`;

        const newUserProfile: User = {
            id: authUser.uid,
            name: name,
            email: authUser.email || 'N/A',
            avatarUrl: avatarUrl,
            rank: 'مستكشف نجمي',
            role: 'user',
            balance: 0,
            adBalance: 0,
            totalSpent: 0,
            apiKey: `hy_${crypto.randomUUID()}`,
            referralCode: authUser.uid.substring(0, 8).toUpperCase(),
            referrerId: referrerId,
            createdAt: new Date().toISOString(),
            affiliateEarnings: 0,
            referralsCount: 0,
            affiliateLevel: 'برونزي',
            notificationPreferences: {
                newsletter: false,
                orderUpdates: true
            }
        };

        // Create the new user document
        transaction.set(newUserDocRef, newUserProfile);

        // Update the referrer document if one was found
        if (referrerDocRef && Object.keys(referrerUpdates).length > 0) {
            transaction.update(referrerDocRef, referrerUpdates);
        }
    });

    // Phase 3: Perform non-critical side-effects after the transaction is successful.
    const avatarUrl = `https://i.pravatar.cc/150?u=${authUser.uid}`;
    await updateProfile(authUser, { displayName: name, photoURL: avatarUrl });
    
    await notifyUser(firestore, authUser.uid, {
        level: 'info',
        message: `أهلاً بك في مجرة حاجاتي! حسابك جاهز للانطلاق.`,
        metadata: { event: 'user_signup' }
    });

    await logSystemEvent(firestore, {
        event: 'user_created',
        level: 'info',
        message: `مستخدم جديد انضم: ${name} (${authUser.email})`,
        metadata: { userId: authUser.uid, referrerId: referrerId || 'None' }
    });
}


function SignupForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const referralCode = searchParams.get('ref');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !auth) {
        toast({
            variant: "destructive",
            title: "خدمة المصادقة غير متاحة",
            description: "يرجى المحاولة مرة أخرى بعد قليل.",
        });
        return;
    };
    setLoading(true);
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // The core user profile creation is now in a separate, robust function
      await createFullUserProfile(firestore, userCredential.user, name, referralCode);

      toast({ title: 'أهلاً بك في حاجاتي!', description: 'تم إنشاء حسابك بنجاح. سيتم توجيهك الآن.' });
      router.push('/dashboard');

    } catch (error: any) {
      console.error("Signup Error:", error);
      
      let description = 'حدث خطأ ما. يرجى المحاولة مرة أخرى.';
      
      if (error.code) {
          switch (error.code) {
              case 'auth/email-already-in-use':
                  description = 'هذا البريد الإلكتروني مستخدم بالفعل.';
                  break;
              case 'auth/weak-password':
                  description = 'كلمة المرور ضعيفة جداً. يجب أن تكون 6 أحرف على الأقل.';
                  break;
              case 'auth/invalid-email':
                  description = 'البريد الإلكتروني الذي أدخلته غير صالح.';
                  break;
          }
      }
      
      toast({
        variant: 'destructive',
        title: 'فشل إنشاء الحساب',
        description,
      });

    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm space-y-8 z-10">
        <div className="flex justify-center">
            <AuthLogo />
        </div>
        <div className="text-center">
             <h1 className="text-2xl font-headline font-bold text-foreground">إنشاء حساب جديد</h1>
            <p className="mt-2 text-sm text-muted-foreground">
                {referralCode ? `أنت على وشك الانضمام عبر دعوة. أكمل التسجيل!` : 'انضم إلى منصة حاجاتي وابدأ في تنمية أعمالك'}
            </p>
        </div>
        <form onSubmit={handleSignup} className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="name">الاسم</Label>
                <Input 
                    id="name" 
                    required 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <Input 
                    id="password" 
                    type="password" 
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    />
            </div>
             <div>
                <Button type="submit" className="w-full bg-gradient-to-r from-primary to-primary/80 text-primary-foreground hover:brightness-110 transition-all duration-300" disabled={loading}>
                    {loading ? <Loader2 className="animate-spin" /> : 'إنشاء الحساب'}
                </Button>
            </div>
        </form>
         <p className="text-center text-sm text-muted-foreground">
            لديك حساب بالفعل؟{' '}
            <Link href="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
                تسجيل الدخول
            </Link>
        </p>
    </div>
  );
}

function SignupSkeleton() {
    return (
        <div className="w-full max-w-sm space-y-8 z-10">
            <div className="flex justify-center">
                <AuthLogo />
            </div>
             <div className="text-center space-y-2">
                 <Skeleton className="h-7 w-48 mx-auto" />
                 <Skeleton className="h-5 w-full max-w-xs mx-auto" />
            </div>
            <div className="space-y-6">
                <div className="space-y-2">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-10 w-full" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-10 w-full" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <Skeleton className="h-10 w-full" />
            </div>
             <Skeleton className="h-5 w-48 mx-auto" />
        </div>
    )
}

export default function SignupPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-background p-4 overflow-hidden">
      
      <Suspense fallback={<SignupSkeleton />}>
        <SignupForm />
      </Suspense>
    </div>
  );
}
