import React, { useState } from 'react';
import { Code2, Globe, Layers, MoveHorizontal, PenTool, Sparkles } from 'lucide-react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  visualKey?: string;
  category?: string;
  className?: string;
  aspectClass?: string;
}

export function MediaFrame({
  src,
  alt,
  visualKey = 'web',
  category = 'Digital Solution',
  className = '',
  aspectClass = 'aspect-[4/3]',
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#0F172A] ${aspectClass} ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  // Fallback architectural SVG/CSS preview when image unavailable
  const Icon =
    visualKey.includes('code') || visualKey.includes('webapp')
      ? Code2
      : visualKey.includes('logo') || visualKey.includes('brand')
        ? PenTool
        : visualKey.includes('ui')
          ? Layers
          : Globe;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#0A0F1E] via-[#131C36] to-[#1E1B4B] flex flex-col justify-between p-6 text-white ${aspectClass} ${className}`}
    >
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span>{category}</span>
        <Icon className="w-4 h-4 text-[#A78BFA]" aria-hidden="true" />
      </div>
      <div>
        <div className="w-10 h-0.5 bg-[#7C3AED] mb-3" />
        <p className="font-display font-semibold text-base text-white leading-snug line-clamp-2">{alt}</p>
      </div>
    </div>
  );
}

interface BeforeAfterProps {
  title: string;
  beforeLabel: string;
  afterLabel: string;
  beforeMetrics: string;
  afterMetrics: string;
  afterImage: string;
}

export function BeforeAfterShowcase({
  title,
  beforeLabel,
  afterLabel,
  beforeMetrics,
  afterMetrics,
  afterImage,
}: BeforeAfterProps) {
  const [split, setSplit] = useState(52);

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[#6D28D9] uppercase tracking-wider">Interactive Before &amp; After</p>
          <h3 className="font-display font-semibold text-lg text-[#0F172A] mt-0.5">{title}</h3>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-600 tabular-nums">
          <span>Drag slider to compare</span>
          <span className="font-mono text-[#0F172A] font-medium">{split}%</span>
        </div>
      </div>

      <div className="relative h-72 sm:h-96 select-none overflow-hidden bg-[#0F172A]">
        {/* AFTER Layer (full width underneath) */}
        <div className="absolute inset-0">
          <img
            src={afterImage}
            alt={afterLabel}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1E]/85 via-transparent to-transparent" />
          <div className="absolute bottom-4 right-4 max-w-xs text-right bg-[#0A0F1E]/90 border border-slate-700 px-3.5 py-2.5 rounded-lg">
            <p className="text-[11px] font-medium text-[#A78BFA] uppercase tracking-wider">After Redesign</p>
            <p className="text-xs font-semibold text-white mt-0.5">{afterLabel}</p>
            <p className="text-[11px] text-slate-300 mt-0.5 tabular-nums">{afterMetrics}</p>
          </div>
        </div>

        {/* BEFORE Layer (clipped by split %) */}
        <div
          className="absolute inset-y-0 left-0 overflow-hidden bg-[#E2E8F0] border-r-2 border-[#7C3AED]"
          style={{ width: `${split}%` }}
        >
          <div className="w-[900px] max-w-none h-full p-6 sm:p-8 flex flex-col justify-between bg-slate-200 text-slate-700">
            <div className="flex items-center justify-between border-b border-slate-300 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-24 h-4 bg-slate-400 rounded-sm" />
                <div className="w-14 h-3 bg-slate-300 rounded-sm" />
                <div className="w-14 h-3 bg-slate-300 rounded-sm" />
              </div>
              <span className="text-[11px] font-mono text-slate-500">Legacy Template v1</span>
            </div>
            <div className="grid grid-cols-3 gap-4 my-auto opacity-80">
              <div className="col-span-2 space-y-3">
                <div className="h-6 w-3/4 bg-slate-400 rounded-sm" />
                <div className="h-3 w-full bg-slate-300 rounded-sm" />
                <div className="h-3 w-5/6 bg-slate-300 rounded-sm" />
                <div className="h-8 w-32 bg-slate-500 rounded-sm mt-2" />
              </div>
              <div className="h-28 bg-slate-300 border border-slate-400 flex items-center justify-center text-xs font-mono text-slate-500">
                Unoptimized Banner
              </div>
            </div>
            <div className="bg-white/95 border border-slate-300 px-3.5 py-2.5 rounded-lg max-w-xs">
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Before Redesign</p>
              <p className="text-xs font-semibold text-slate-900 mt-0.5">{beforeLabel}</p>
              <p className="text-[11px] text-slate-600 mt-0.5 tabular-nums">{beforeMetrics}</p>
            </div>
          </div>
        </div>

        {/* Handle */}
        <div
          className="absolute inset-y-0 pointer-events-none flex items-center justify-center"
          style={{ left: `calc(${split}% - 18px)` }}
        >
          <div className="w-9 h-9 rounded-full bg-[#6D28D9] text-white shadow-lg border-2 border-white flex items-center justify-center">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>

        {/* Accessible range control */}
        <input
          type="range"
          min={12}
          max={88}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label="Before and after comparison slider"
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>
    </div>
  );
}
