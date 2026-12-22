

'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useUser } from '@/firebase';
import { collection, query, doc, addDoc, updateDoc, deleteDoc, orderBy } from 'firebase/firestore';
import type { BlogPost } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { PlusCircle, Pencil, Trash2, BookOpen, Sparkles, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { PostDialog } from './_components/post-dialog';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';
import { Dialog, DialogTrigger, DialogDescription, DialogContent, DialogHeader, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { generateBlogPost, BlogPostInputSchema } from '@/ai/flows/blog-post-flow';
import { isAiConfigured } from '@/ai/client';

function GeneratePostDialog({ onGenerated }: { onGenerated: (post: Partial<BlogPost>) => void }) {
    const { toast } = useToast();
    const [open, setOpen] = useState(false);
    const [topic, setTopic] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsGenerating(true);
        try {
            const result = await generateBlogPost({ topic });
            onGenerated(result);
            setOpen(false);
            setTopic('');
        } catch (error) {
            console.error("AI Generation Error:", error);
            toast({ variant: 'destructive', title: 'فشل التوليد', description: 'حدث خطأ أثناء توليد المقال باستخدام الذكاء الاصطناعي.' });
        } finally {
            setIsGenerating(false);
        }
    };

    if (!isAiConfigured()) {
        return null;
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline"><Sparkles className="ml-2 h-4 w-4" />إنشاء باستخدام AI</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>توليد مقال بالذكاء الاصطناعي</DialogTitle>
                    <DialogDescription>أدخل موضوع المقال الذي تريد كتابته.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleGenerate} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="topic">موضوع المقال</Label>
                        <Input id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} required placeholder="مثال: أهمية التسويق عبر تيك توك"/>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isGenerating}>
                            {isGenerating ? <Loader2 className="animate-spin" /> : 'توليد المقال'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function AdminBlogPage() {
    const firestore = useFirestore();
    const { user } = useUser();
    const { toast } = useToast();
    const [isPostDialogOpen, setIsPostDialogOpen] = useState(false);
    const [selectedPost, setSelectedPost] = useState<Partial<BlogPost> | undefined>(undefined);

    const postsQuery = useMemo(() => firestore ? query(collection(firestore, 'blogPosts'), orderBy('publishDate', 'desc')) : null, [firestore]);
    const { data: posts, isLoading } = useCollection<BlogPost>(postsQuery);

    const handleOpenPostDialog = (post?: Partial<BlogPost>) => {
        setSelectedPost(post);
        setIsPostDialogOpen(true);
    };

    const handleSavePost = async (data: { title: string; content: string }, postId?: string) => {
        if (!firestore || !user) return;
        
        if (postId) { // Editing
            const postDocRef = doc(firestore, 'blogPosts', postId);
            await updateDoc(postDocRef, data)
                .then(() => toast({ title: 'نجاح', description: 'تم تحديث المنشور بنجاح.' }))
                .catch(serverError => {
                    const permissionError = new FirestorePermissionError({ path: postDocRef.path, operation: 'update', requestResourceData: data });
                    errorEmitter.emit('permission-error', permissionError);
                });
        } else { // Adding new post
            const newPostData = { ...data, authorId: user.uid, publishDate: new Date().toISOString() };
            const postsColRef = collection(firestore, 'blogPosts');
            await addDoc(postsColRef, newPostData)
                .then(() => toast({ title: 'نجاح', description: 'تم نشر المنشور بنجاح.' }))
                .catch(serverError => {
                    const permissionError = new FirestorePermissionError({ path: postsColRef.path, operation: 'create', requestResourceData: newPostData });
                    errorEmitter.emit('permission-error', permissionError);
                });
        }
    };


    const handleDeletePost = async (id: string) => {
        if (!firestore) return;
        const postDocRef = doc(firestore, 'blogPosts', id);
        deleteDoc(postDocRef)
            .then(() => {
                toast({ title: 'نجاح', description: 'تم حذف المنشور بنجاح.' });
            })
            .catch(serverError => {
                 const permissionError = new FirestorePermissionError({
                    path: postDocRef.path,
                    operation: 'delete',
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const renderContent = () => {
        if (isLoading) {
            return Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                    {Array.from({ length: 4 }).map((_, j) => <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>)}
                </TableRow>
            ));
        }
        if (!posts || posts.length === 0) {
            return (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                        <div className="flex flex-col items-center justify-center py-10 text-center">
                            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
                            <h3 className="mt-4 font-headline text-2xl">لا توجد منشورات بعد</h3>
                            <p className="mt-2 text-sm text-muted-foreground">ابدأ بكتابة أول منشور أو استخدم الذكاء الاصطناعي لإنشاء واحد.</p>
                        </div>
                    </TableCell>
                </TableRow>
            );
        }
        return posts.map(post => (
            <TableRow key={post.id}>
                <TableCell className="font-medium">{post.title}</TableCell>
                <TableCell>{new Date(post.publishDate).toLocaleDateString('ar-EG')}</TableCell>
                <TableCell className="font-mono text-xs">{post.authorId}</TableCell>
                <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleOpenPostDialog(post)}>
                        <Pencil className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                                <AlertDialogDescription>هذا الإجراء سيحذف المنشور نهائياً.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeletePost(post.id)}>متابعة</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </TableCell>
            </TableRow>
        ));
    };

    return (
        <div className="space-y-6 pb-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">إدارة المدونة</h1>
                    <p className="text-muted-foreground">إنشاء وتعديل وحذف منشورات الأخبار والإعلانات.</p>
                </div>
                 <div className="flex gap-2">
                     <GeneratePostDialog onGenerated={(post) => handleOpenPostDialog(post)} />
                    <Button onClick={() => handleOpenPostDialog()}><PlusCircle className="ml-2 h-4 w-4" />إضافة منشور جديد</Button>
                </div>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>جميع المنشورات</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>العنوان</TableHead>
                                <TableHead>تاريخ النشر</TableHead>
                                <TableHead>الكاتب</TableHead>
                                <TableHead className="text-right">إجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>{renderContent()}</TableBody>
                    </Table>
                </CardContent>
            </Card>
            <PostDialog 
                open={isPostDialogOpen}
                onOpenChange={setIsPostDialogOpen}
                post={selectedPost}
                onSave={handleSavePost}
            />
        </div>
    );
}
