'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Shared opening-gate behaviour. Each template draws its own gate; this only
 * owns the state, the scroll lock and the optional background music.
 */
export function useGate() {
  const [open, setOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Hold the page still behind the gate.
  useEffect(() => {
    document.body.style.overflow = open ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const openGate = useCallback(() => {
    setOpen(true);
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.42;
    // No track supplied, or autoplay blocked — fail quietly.
    audio.play().then(
      () => setMusicOn(true),
      () => setMusicOn(false),
    );
  }, []);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().then(
        () => setMusicOn(true),
        () => setMusicOn(false),
      );
    } else {
      audio.pause();
      setMusicOn(false);
    }
  }, []);

  return { open, openGate, musicOn, toggleMusic, audioRef };
}
