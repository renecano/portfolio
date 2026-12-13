"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProjectVideo as ProjectVideoData } from "@/lib/types";

export type ProjectVideoLabels = { play: string; watchOnYouTube: string; youtubeNote: string };

/**
 * Video del proyecto con póster. No hay `<video>` en la página hasta que el visitante da play, así que el archivo
 * no se descarga antes (ni siquiera sus metadatos) y no afecta la carga. Al montarse, el clic ya cuenta como
 * interacción: arranca con sonido, con controles y sin repetirse.
 *
 * Con `youtube` (ID del video) pasa lo mismo con el reproductor de YouTube: antes del clic no se pide nada a
 * YouTube (el póster es una imagen del sitio) y se usa el dominio youtube-nocookie.com.
 */
export function ProjectVideo({ video, labels }: { video: ProjectVideoData; labels: ProjectVideoLabels }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className="mt-8 overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
      <div className="relative bg-black" style={{ aspectRatio: `${video.width} / ${video.height}` }}>
        {playing && video.youtube ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.youtube}?autoplay=1&rel=0`}
            title={video.alt}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : playing ? (
          <video
            src={video.src}
            poster={video.poster}
            controls
            autoPlay
            playsInline
            preload="auto"
            aria-label={video.alt}
            className="absolute inset-0 h-full w-full"
          >
            {video.captions ? <track kind="captions" src={video.captions.src} srcLang={video.captions.lang} label={video.captions.label} default /> : null}
          </video>
        ) : (
          <>
            <Image src={video.poster} alt="" aria-hidden="true" width={video.width} height={video.height} sizes="(min-width: 1200px) 1136px, 100vw" unoptimized loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={labels.play}
              className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors hover:bg-black/35 focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-white"
            >
              <span aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-ink shadow-card sm:h-20 sm:w-20">
                <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 sm:h-9 sm:w-9" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </button>
          </>
        )}
      </div>
      <figcaption className="border-t border-line px-4 py-2 text-sm text-muted">
        {video.alt}
        {video.youtube ? (
          <>
            {" "}
            {labels.youtubeNote}{" "}
            <a href={`https://youtu.be/${video.youtube}`} target="_blank" rel="noopener" className="font-medium text-ink underline underline-offset-2">
              {labels.watchOnYouTube}
            </a>
          </>
        ) : null}
      </figcaption>
    </figure>
  );
}
