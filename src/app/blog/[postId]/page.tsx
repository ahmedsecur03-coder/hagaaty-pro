import type { Metadata } from 'next';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import PostDetails from './_components/post-details';
import PublicLayout from '@/app/public-layout';
import { getSeoArticleById, SEO_ARTICLES } from '@/lib/seo-articles';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, Clock, ExternalLink, ShieldCheck, HelpCircle } from 'lucide-react';

export function generateStaticParams() {
  return SEO_ARTICLES.map((a) => ({ postId: a.id }));
}

export async function generateMetadata({
  params,
}: {
  params: { postId: string };
}): Promise<Metadata> {
  const article = getSeoArticleById(params.postId);
  if (article) {
    return {
      title: article.title,
      description: article.excerpt,
      alternates: { canonical: `/blog/${article.id}` },
      openGraph: {
        type: 'article',
        title: article.title,
        description: article.excerpt,
        url: `https://smm.hagaaty.pro/blog/${article.id}`,
        publishedTime: article.publishDate,
      },
    };
  }
  return {
    title: 'مقال — مدونة حاجاتي',
    alternates: { canonical: `/blog/${params.postId}` },
  };
}

export default function BlogPostPage({ params }: { params: { postId: string } }) {
  const article = getSeoArticleById(params.postId);

  if (article) {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline: article.title,
          description: article.excerpt,
          datePublished: article.publishDate,
          inLanguage: 'ar',
          author: { '@type': 'Organization', name: 'Hagaaty', url: 'https://hagaaty.pro' },
          publisher: { '@type': 'Organization', name: 'Hagaaty', url: 'https://hagaaty.pro' },
          mainEntityOfPage: `https://smm.hagaaty.pro/blog/${article.id}`,
        },
        ...(article.faqs.length > 0
          ? [
              {
                '@type': 'FAQPage',
                mainEntity: article.faqs.map((faq) => ({
                  '@type': 'Question',
                  name: faq.question,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.answer,
                  },
                })),
              },
            ]
          : []),
      ],
    };

    return (
      <PublicLayout>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <article className="mx-auto max-w-3xl space-y-8 pb-14 pt-4">
          <div className="space-y-4">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              العودة إلى المدونة
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="secondary" className="rounded-full text-xs font-semibold text-primary bg-primary/10">
                {article.category}
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3.5 h-3.5" />
                {article.readTime}
              </span>
              <span className="text-xs text-muted-foreground">
                {new Date(article.publishDate).toLocaleDateString('ar-EG', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-snug">
              {article.title}
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed">{article.excerpt}</p>
          </div>

          <div className="apple-card p-6 sm:p-10">
            <div className="prose prose-slate prose-headings:font-bold prose-headings:text-foreground prose-p:text-muted-foreground prose-p:leading-relaxed prose-li:text-muted-foreground prose-strong:text-foreground prose-a:text-primary prose-a:font-semibold max-w-none">
              <ReactMarkdown>{article.content}</ReactMarkdown>
            </div>
          </div>

          {article.faqs.length > 0 && (
            <section className="apple-card p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-bold text-foreground">أسئلة شائعة</h2>
              </div>
              <div className="divide-y divide-black/[0.06]">
                {article.faqs.map((faq) => (
                  <div key={faq.question} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                    <h3 className="text-sm font-bold text-foreground">{faq.question}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="apple-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-l from-violet-50 to-white">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                <ShieldCheck className="w-4 h-4" />
                hagaaty.pro
              </div>
              <h2 className="text-base font-bold text-foreground">ابدأ بحساب إعلاني أجنسي موثق اليوم</h2>
              <p className="text-xs text-muted-foreground">
                40$/سنة لحسابات غير محدودة + عمولة شحن ثابتة 5% وحماية رصيد 100%.
              </p>
            </div>
            <Button asChild className="rounded-full px-6 shrink-0">
              <a href="https://hagaaty.pro" target="_blank" rel="noopener">
                اطلب الآن
                <ExternalLink className="w-4 h-4 mr-2" />
              </a>
            </Button>
          </div>
        </article>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto pb-12 pt-4">
        <PostDetails />
      </div>
    </PublicLayout>
  );
}
