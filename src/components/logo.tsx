import { Sparkles } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)}>
      <div className="rounded-lg bg-primary/20 p-2 border border-primary/30">
        <Sparkles className="h-6 w-6 text-primary" />
      </div>
      <span className="text-xl font-bold font-headline animated-gradient-text bg-gradient-to-r from-primary via-fuchsia-500 to-cyan-500">حاجاتي</span>
    </Link>
  );
}
