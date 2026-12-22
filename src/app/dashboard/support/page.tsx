
'use client';

import { useState, useMemo, useRef } from 'react';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, addDoc, arrayUnion } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, MessageSquare, Loader2, Paperclip, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Ticket } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';
import { diagnoseIssue } from '@/ai/flows/diagnose-issue-flow';

const statusVariant = {
  'مفتوحة': 'secondary',
  'مغلقة': 'destructive',
  'قيد المراجعة': 'default',
} as const;

function NewTicketDialog({ userId, onTicketCreated }: { userId: string, onTicketCreated: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();
  const fileInputRef = useRef<HTMLInputElement>(null);


  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const resetForm = () => {
    setSubject('');
    setMessage('');
    setImage(null);
    setImagePreview(null);
    if(fileInputRef.current) fileInputRef.current.value = '';
  }


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message || !firestore) return;

    setIsSubmitting(true);
    
    let imageUrl: string | undefined = undefined;
    let diagnosisMessage: string | null = null;
    
    if (image) {
      imageUrl = imagePreview!; // We already have the data URI in the preview state
      try {
        const diagnosisResult = await diagnoseIssue({
          description: message,
          photoDataUri: imageUrl,
        });
        diagnosisMessage = `تشخيص مبدئي بواسطة الذكاء الاصطناعي:\n\nالمشكلة المحتملة: ${diagnosisResult.issue}\n\nاقتراح للحل: ${diagnosisResult.suggestion}`;
      } catch (aiError) {
        console.error("AI Diagnosis Error:", aiError);
        // Don't block ticket creation if AI fails
        diagnosisMessage = "فشل التشخيص التلقائي. سيقوم أحد أعضاء فريق الدعم بمراجعة المشكلة قريبًا.";
      }
    }

    const initialMessage = {
      sender: 'user' as const,
      text: message,
      timestamp: new Date().toISOString(),
    };
    
    const allMessages: { sender: 'user' | 'admin'; text: string; timestamp: string }[] = [initialMessage];
    if (diagnosisMessage) {
        allMessages.push({
            sender: 'admin' as const,
            text: diagnosisMessage,
            timestamp: new Date().toISOString(),
        });
    }

    const newTicket: Omit<Ticket, 'id'> = {
      userId,
      subject,
      message, 
      status: 'قيد المراجعة',
      createdDate: new Date().toISOString(),
      messages: allMessages,
      imageUrl: imageUrl,
    };

    const ticketsColRef = collection(firestore, `users/${userId}/tickets`);
    addDoc(ticketsColRef, newTicket)
        .then(docRef => {
            toast({
                title: 'تم فتح التذكرة بنجاح',
                description: 'سيقوم فريق الدعم بالرد عليك في أقرب وقت ممكن.',
            });
            resetForm();
            setOpen(false);
            onTicketCreated(docRef.id);
        })
        .catch(serverError => {
            const permissionError = new FirestorePermissionError({
                path: ticketsColRef.path,
                operation: 'create',
                requestResourceData: newTicket
            });
            errorEmitter.emit('permission-error', permissionError);
        })
        .finally(() => {
            setIsSubmitting(false);
        });
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { setOpen(isOpen); if(!isOpen) resetForm(); }}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="ml-2 h-4 w-4" />
          فتح تذكرة جديدة
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>تذكرة دعم جديدة</DialogTitle>
          <DialogDescription>
            صف مشكلتك بالتفصيل. يمكنك إرفاق صورة للمساعدة في التشخيص.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="subject" className="text-right">
              الموضوع
            </Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="message" className="text-right">
              الرسالة
            </Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="col-span-3"
              required
            />
          </div>

           <div className="grid grid-cols-4 items-center gap-4">
             <Label htmlFor="image" className="text-right">
              إرفاق صورة
            </Label>
            <div className="col-span-3">
              <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                <Paperclip className="ml-2 h-4 w-4" />
                اختر ملفًا
              </Button>
               <Input type="file" ref={fileInputRef} className="hidden" onChange={handleImageChange} accept="image/*"/>
            </div>
           </div>

            {imagePreview && (
                <div className="relative col-span-4 w-full">
                    <img src={imagePreview} alt="معاينة الصورة" className="rounded-md max-h-60 w-full object-contain" />
                    <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-6 w-6"
                    onClick={() => {
                        setImage(null);
                        setImagePreview(null);
                         if(fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    >
                    <X className="h-4 w-4" />
                    </Button>
                </div>
            )}


          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" /> : 'إرسال التذكرة'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function SupportPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const ticketsQuery = useMemo(
    () =>
      user && firestore
        ? query(collection(firestore, `users/${user.uid}/tickets`), orderBy('createdDate', 'desc'))
        : null,
    [user, firestore]
  );

  const { data: tickets, isLoading } = useCollection<Ticket>(ticketsQuery);

  const handleTicketCreated = (ticketId: string) => {
    router.push(`/dashboard/support/${ticketId}`);
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">الدعم الفني</h1>
          <p className="text-muted-foreground">
            تواصل مع فريق الدعم لدينا. نحن هنا لمساعدتك.
          </p>
        </div>
        {user && <NewTicketDialog userId={user.uid} onTicketCreated={handleTicketCreated} />}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>تذاكر الدعم الخاصة بك</CardTitle>
          <CardDescription>هنا يمكنك متابعة جميع تذاكر الدعم التي قمت بفتحها.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
            </div>
          ) : tickets && tickets.length > 0 ? (
            <div className="space-y-4">
              {tickets.map((ticket) => (
                <Link key={ticket.id} href={`/dashboard/support/${ticket.id}`} className="block">
                  <Card className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <MessageSquare className="h-8 w-8 text-primary" />
                      <div>
                        <h3 className="font-semibold">{ticket.subject}</h3>
                        <p className="text-sm text-muted-foreground">
                          آخر تحديث: {new Date(ticket.messages[ticket.messages.length - 1].timestamp).toLocaleString('ar-EG')}
                        </p>
                      </div>
                    </div>
                    <Badge variant={statusVariant[ticket.status] || 'default'}>
                      {ticket.status}
                    </Badge>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
             <div className="text-center py-10">
                <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">لا توجد تذاكر دعم</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                    يمكنك فتح تذكرة جديدة للحصول على المساعدة.
                </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

    