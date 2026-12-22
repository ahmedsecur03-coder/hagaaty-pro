'use client';

import { useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { BlogPost } from '@/lib/types';
import { useParams, notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import ReactMarkdown from 'react-markdown';
import { Skeleton } from '@/components/ui/skeleton';
import { useMemo } from 'react';

function BlogPostSkeleton() {
  return (
    <Card className="apple-card">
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
  );
}

export default function PostDetails() {
  const params = useParams();
  const postId = params.postId as string;
  const firestore = useFirestore();

  const postDocRef = useMemo(
    () => (firestore && postId ? doc(firestore, 'blogPosts', postId) : null),
    [firestore, postId]
  );

  const { data: post, isLoading } = useDoc<BlogPost>(postDocRef);

  if (isLoading) {
    return <BlogPostSkeleton />;
  }

  if (!post) {
    notFound();
  }

  return (
    <Card className="apple-card">
      <CardHeader>
        <CardTitle className="font-headline text-3xl sm:text-4xl">{post.title}</CardTitle>
        <CardDescription>
          نُشر في:{' '}
          {new Date(post.publishDate).toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="prose prose-slate prose-headings:text-foreground prose-p:text-muted-foreground prose-strong:text-foreground prose-a:text-primary max-w-none">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>
      </CardContent>
    </Card>
  );
}
