'use client';

import { useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { BlogPost } from '@/lib/types';
import { SEO_ARTICLES } from '@/lib/seo-articles';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Clock, ShieldCheck, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';
import PublicLayout from '../public-layout';

export default function BlogPage() {
  const firestore = useFirestore();
  const postsQuery = useMemo(
    () => (firestore ? query(collection(firestore, 'blogPosts'), orderBy('publishDate', 'desc')) : null),
    [firestore]
  );
  const { data: firestorePosts } = useCollection<BlogPost>(postsQuery);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl space-y-10 pb-14 pt-4">
        <div className="apple-card p-8 sm:p-10 text-center space-y-3 bg-gradient-to-b from-white to-violet-50/40">
          <Badge variant="secondary" className="rounded-full px-4 py-1 text-xs font-semibold text-primary bg-primary/10">
            مركز المعرفة — حاجاتي
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            المدونة والأدلة العملية
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            شروحات واستراتيجيات عملية لخدمات السوشيال ميديا (SMM)، إدارة الحملات، وحسابات الإعلانات الأجنسي.
          </p>
        </div>

        {/* Dynamic Firestore Posts (if any) */}
        {firestorePosts && firestorePosts.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-foreground">أحدث المنشورات</h2>
            <div className="grid gap-5 md:grid-cols-2">
              {firestorePosts.map((post) => (
                <article key={post.id} className="apple-card-hover p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {new Date(post.publishDate).toLocaleDateString('ar-EG', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                    <h3 className="text-lg font-bold text-foreground leading-snug hover:text-primary transition-colors">
                      <Link href={`/blog/${post.id}`}>{post.title}</Link>
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                      {post.content.replace(/[#*_`>]/g, '')}
                    </p>
                  </div>
                  <Button asChild variant="secondary" size="sm" className="rounded-full w-fit">
                    <Link href={`/blog/${post.id}`}>
                      اقرأ المقال
                      <ChevronLeft className="h-4 w-4 mr-1" />
                    </Link>
                  </Button>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Permanent SEO Guides */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-foreground">أدلة حاجاتي المميزة</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {SEO_ARTICLES.map((article) => (
              <article key={article.id} className="apple-card-hover p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="rounded-full text-[11px] font-semibold text-primary bg-primary/10">
                      {article.category}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      {article.readTime}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-foreground leading-snug hover:text-primary transition-colors">
                    <Link href={`/blog/${article.id}`}>{article.title}</Link>
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                    {article.excerpt}
                  </p>
                </div>
                <Button asChild variant="outline" size="sm" className="rounded-full w-fit">
                  <Link href={`/blog/${article.id}`}>
                    اقرأ الدليل الكامل
                    <ChevronLeft className="h-4 w-4 mr-1" />
                  </Link>
                </Button>
              </article>
            ))}
          </div>
        </section>

        {/* Cross-link CTA to hagaaty.pro */}
        <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-[0_10px_28px_rgba(124,58,237,0.22)]">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              hagaaty.pro
            </div>
            <h2 className="text-xl font-bold">محتاج حسابات إعلانية أجنسي مستقرة؟</h2>
            <p className="text-xs sm:text-sm text-white/85">
              Meta BM و Google Premier و TikTok BC — 40$/سنة وعمولة شحن ثابتة 5% مع حماية رصيد 100%.
            </p>
          </div>
          <Button asChild className="rounded-full bg-white text-violet-700 hover:bg-white/90 font-bold shrink-0 px-6 h-11">
            <a href="https://hagaaty.pro" target="_blank" rel="noopener">
              افتح حسابك الآن
              <ExternalLink className="w-4 h-4 mr-2" />
            </a>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}
