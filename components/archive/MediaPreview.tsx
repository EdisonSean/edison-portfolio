"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { MediaDimensions } from "@/data/mediaDimensions";
import styles from "./MediaPreview.module.css";

export const weChatVideoAttributes = {
  "webkit-playsinline": "true",
  "x5-playsinline": "true",
  "x5-video-player-type": "h5",
  "x5-video-player-fullscreen": "false",
};

export type PreviewMedia = {
  src: string;
  alt: string;
  dimensions: MediaDimensions;
  video?: { isWeChatBrowser: boolean; poster?: string | null };
};

export default function MediaPreview({
  media,
  onClose,
}: {
  media: PreviewMedia;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const manuallyPaused = useRef(false);
  const [paused, setPaused] = useState(false);
  const { width, height } = media.dimensions;

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const video = videoRef.current;
    const root = document.documentElement;
    const previousFocus = document.activeElement;
    window.dispatchEvent(new Event("edison:archive-scroll-start"));
    const hasScrollbar = root.clientWidth < window.innerWidth;
    root.setAttribute("data-media-preview", hasScrollbar ? "gutter" : "");
    if (dialog.showModal) {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
      dialog.querySelector("button")?.focus({ preventScroll: true });
    }

    const play = () => {
      if (!manuallyPaused.current) {
        video?.play()?.catch(() => setPaused(true));
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    play();
    document.addEventListener("WeixinJSBridgeReady", play, { once: true });
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("popstate", onClose);
    return () => {
      document.removeEventListener("WeixinJSBridgeReady", play);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("popstate", onClose);
      video?.pause();
      dialog.close?.();
      root.removeAttribute("data-media-preview");
      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [onClose]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    manuallyPaused.current = !video.paused;
    if (video.paused) {
      video.play()?.catch(() => setPaused(true));
    } else {
      video.pause();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.preview}
      aria-label={media.alt}
      style={{ "--ratio": width / height } as CSSProperties}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onCancel={onClose}
    >
      <button
        type="button"
        aria-label="Close preview"
        className={styles.close}
        onClick={onClose}
      >
        <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none">
          <path d="M4 4l16 16M20 4L4 20" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>
      {media.video ? (
        <button
          type="button"
          className={styles.media}
          aria-label={paused ? "Play video" : "Pause video"}
          onClick={togglePlayback}
        >
          <video
            ref={videoRef}
            {...(media.video.isWeChatBrowser ? weChatVideoAttributes : {})}
            className="pointer-events-none h-full w-full object-contain"
            src={media.src}
            poster={media.video.poster ?? undefined}
            muted
            loop
            playsInline
            onPause={() => setPaused(true)}
            onPlaying={() => setPaused(false)}
          />
          {paused && (
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
              <svg width="60" height="60" viewBox="0 0 60 60">
                <circle cx="30" cy="30" r="30" fill="black" fillOpacity=".5" />
                <path d="M24 19v22l17-11z" fill="white" />
              </svg>
            </span>
          )}
        </button>
      ) : (
        <img className={styles.media} src={media.src} alt={media.alt} draggable={false} />
      )}
    </dialog>
  );
}
