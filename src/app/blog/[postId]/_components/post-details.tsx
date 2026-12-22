
'use client';

import { useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { BlogPost } from '@/lib/types';
import { useParams, notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import ReactMarkdown from 'react-markdown';
import { Skeleton } from '@/components/ui/skeleton';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, PlayCircle, Waves } from 'lucide-react';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
import { useToast } from '@/hooks/use-toast';
import { isAiConfigured } from '@/ai/client';

function BlogPostSkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-5 w-1/4 mt-2" />
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-5/6" />
                <Skeleton className="h-5 w-full mt-4" />
                <Skeleton className="h-5 w-2/3" />
            </CardContent>
        </Card>
    )
}

export default function PostDetails() {
    const params = useParams();
    const postId = params.postId as string;
    const firestore = useFirestore();
    const { toast } = useToast();

    const [isGeneratingSpeech, setIsGeneratingSpeech] = useState(false);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);

    const postDocRef = useMemo(
      () => (firestore && postId ? doc(firestore, 'blogPosts', postId) : null),
      [firestore, postId]
    );

    const { data: post, isLoading } = useDoc<BlogPost>(postDocRef);

    const handleTextToSpeech = async () => {
        if (!post) return;
        setIsGeneratingSpeech(true);
        setAudioUrl(null); 
        try {
            const result = await textToSpeech(post.content);
            if (result.media) {
                setAudioUrl(result.media);
            } else {
                throw new Error("لم يتم إرجاع أي ملف صوتي.");
            }
        } catch (error) {
            console.error("Text-to-speech error:", error);
            setAudioUrl(null);
            toast({
                variant: 'destructive',
                title: 'فشل توليد الصوت',
                description: 'حدث خطأ أثناء محاولة تحويل النص إلى كلام.',
            });
        } finally {
            setIsGeneratingSpeech(false);
        }
    };


    if (isLoading) {
        return <BlogPostSkeleton />;
    }
    
    if (!post) {
        notFound();
    }
    
    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start gap-4">
                    <div>
                        <CardTitle className="font-headline text-4xl">{post.title}</CardTitle>
                        <CardDescription>
                            نُشر في: {new Date(post.publishDate).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </CardDescription>
                    </div>
                     {isAiConfigured() && (
                        <Button variant="outline" onClick={handleTextToSpeech} disabled={isGeneratingSpeech}>
                            {isGeneratingSpeech ? <Loader2 className="ml-2 animate-spin" /> : <PlayCircle className="ml-2" />}
                            استمع للمقال
                        </Button>
                    )}
                </div>
                {isGeneratingSpeech && (
                    <div className="mt-4 flex items-center justify-center gap-2 text-muted-foreground bg-muted p-4 rounded-lg">
                        <Waves className="h-5 w-5 animate-pulse" />
                        <p>جاري توليد الصوت...</p>
                    </div>
                )}
                {audioUrl && (
                    <div className="mt-4">
                        <audio controls src={audioUrl} className="w-full" autoPlay>
                            متصفحك لا يدعم عنصر الصوت.
                        </audio>
                    </div>
                )}
            </CardHeader>
            <CardContent>
                <div className="prose prose-invert prose-p:text-muted-foreground max-w-none">
                    <ReactMarkdown>{post.content}</ReactMarkdown>
                </div>
            </CardContent>
        </Card>
    );
}
