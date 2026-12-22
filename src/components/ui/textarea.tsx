
'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  ({ className, value, onChange, ...props }, ref) => {
    const localRef = React.useRef<HTMLTextAreaElement>(null);
    React.useImperativeHandle(ref, () => localRef.current!);

    const handleInput = React.useCallback(() => {
      const textarea = localRef.current;
      if (!textarea) return;
      textarea.style.height = 'auto'; // Reset height to shrink if needed
      textarea.style.height = `${textarea.scrollHeight}px`; // Set height to scrollHeight
    }, []);

    // Adjust height on initial render and when value changes externally
    React.useEffect(() => {
      handleInput();
    }, [value, handleInput]);
    
    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      handleInput(); // Adjust height on user input
      if (onChange) {
        onChange(e);
      }
    };

    return (
      <textarea
        className={cn(
          'flex min-h-[40px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm resize-none overflow-hidden',
          className
        )}
        ref={localRef}
        value={value}
        onChange={handleChange}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';

export { Textarea };
