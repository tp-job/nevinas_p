import { useCallback, useEffect, useRef, useState } from "react";
import { DataSong } from "@/data/homeData";
import { getSongArtist, getSongTitle } from "./constants";

// ─────────────────────────────────────────────────────────────────────────────
// Music player state + controls shared by the desktop pill, playlist dropdown
// and mobile drawer. The <audio> element itself stays in Navbar and receives
// `audioRef` from here.
// ─────────────────────────────────────────────────────────────────────────────
export function useMusicPlayer() {
  const [songIndex, setSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  /** Set when a track change should start the new track. */
  const playNextRef = useRef(false);

  // The button follows the element: Navbar sets isPlaying from onPlay/onPause,
  // and a rejected play() is corrected here.
  const playMusic = useCallback(() => {
    const audio = audioRef.current;
    audio?.play()?.catch(() => setIsPlaying(!audio.paused));
  }, []);
  const pauseMusic = () => { audioRef.current?.pause(); };

  // play() has to run after React has given the element its new src. It also
  // starts the download, which preload="none" otherwise never would.
  useEffect(() => {
    if (!playNextRef.current) return;
    playNextRef.current = false;
    playMusic();
  }, [songIndex, playMusic]);

  const changeSong = (index: number) => {
    if (index === songIndex) {
      if (!isPlaying) playMusic();
      return;
    }
    playNextRef.current = true;
    setSongIndex(index);
  };

  const nextSong = useCallback(() => {
    playNextRef.current = true;
    setSongIndex((p) => (p + 1) % DataSong.length);
  }, []);

  // [FIX] — added prevSong (was inline lambda in original, now consistent callback)
  const prevSong = useCallback(() => {
    playNextRef.current = true;
    setSongIndex((p) => (p - 1 + DataSong.length) % DataSong.length);
  }, []);

  const currentTitle = getSongTitle(DataSong[songIndex].title);
  const currentArtist = getSongArtist(DataSong[songIndex].title);

  return {
    songIndex,
    isPlaying,
    setIsPlaying,
    audioRef,
    playMusic,
    pauseMusic,
    changeSong,
    nextSong,
    prevSong,
    currentTitle,
    currentArtist,
  };
}

export type MusicPlayer = ReturnType<typeof useMusicPlayer>;
