
import { Sparkles } from 'lucide-react';

export default function AuthLogo() {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
        <div className="relative w-20 h-20 flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-fuchsia-500 to-cyan-500 rounded-full blur-lg animate-pulse"></div>
             <div className="relative rounded-full bg-background p-4 border">
                <Sparkles className="h-8 w-8 text-primary" />
            </div>
        </div>
      <h1 className="text-3xl font-bold font-headline mt-2 animated-gradient-text bg-gradient-to-r from-primary via-fuchsia-500 to-cyan-500">حاجاتي</h1>
    </div>
  );
}
