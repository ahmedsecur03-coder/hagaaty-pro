
'use client';

import { useAudio } from '@/hooks/use-audio-feedback';
import { Music, VolumeX, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

export function AudioController() {
    const { isAudioEnabled, toggleAudioEnabled, isMusicPlaying } = useAudio();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) {
        return null;
    }

    const Icon = !isAudioEnabled ? VolumeX : isMusicPlaying ? Volume2 : Music;
    const title = !isAudioEnabled ? 'تشغيل الصوت' : 'إيقاف الصوت';

    return (
        <div className="fixed bottom-4 left-4 z-50">
            <Button variant="ghost" size="icon" onClick={toggleAudioEnabled} title={title}>
                <Icon />
            </Button>
        </div>
    );
}

