'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { User } from '@/lib/types';
import { Bot, User as UserIcon } from 'lucide-react';

interface ChatMessageProps {
  message: string;
  sender: 'user' | 'admin';
  userAvatarUrl?: string;
  userName?: string;
  adminAvatarUrl?: string; // Could be a specific support agent's avatar
  adminName?: string;
}

export function ChatMessage({ 
  message, 
  sender, 
  userAvatarUrl, 
  userName = "أنت",
  adminName = "الدعم" 
}: ChatMessageProps) {
    const isUser = sender === 'user';

    const avatarSrc = isUser ? userAvatarUrl : undefined; // Admin avatar can be added later
    const avatarFallback = isUser ? (userName?.charAt(0) || <UserIcon />) : <Bot />;
    const name = isUser ? userName : adminName;

    return (
        <div className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
             {!isUser && (
                 <Avatar className="w-8 h-8 border">
                    <AvatarFallback><Bot /></AvatarFallback>
                </Avatar>
             )}
            <div className="flex flex-col gap-1 items-start">
                 <div className={`max-w-md p-3 rounded-lg ${isUser ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    <p className="text-sm whitespace-pre-wrap">{message}</p>
                </div>
            </div>
             {isUser && (
                 <Avatar className="w-8 h-8 border">
                    <AvatarImage src={avatarSrc} alt={name}/>
                    <AvatarFallback>{avatarFallback}</AvatarFallback>
                </Avatar>
             )}
        </div>
    );
}
