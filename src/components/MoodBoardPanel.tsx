import React from 'react';
import { Palette, SunMedium, Camera } from 'lucide-react';
import type { LightingTechniqueId, MoodBoardResult } from '../logic/moodBoardAndProgression';

function LightingDiagramSVG({ lightingId }: { lightingId: LightingTechniqueId }) {
  const isLowKey = lightingId === 'low-key-noir' || lightingId === 'silhouette-rim';
  const isNeon = lightingId === 'neo-noir-practicals';
  const isHighKey = lightingId === 'high-key-daylight';

  const keyColor = isNeon ? '#38BDF8' : isLowKey ? '#F59E0B' : '#FCD34D';
  const fillOpacity = isHighKey ? 0.55 : isLowKey ? 0.1 : 0.28;
  const rimOpacity = lightingId === 'silhouette-rim' || lightingId === 'golden-hour-backlight' ? 0.85 : 0.35;

  return (
    <svg
      viewBox="0 0 120 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-28 h-[68px] shrink-0 rounded-lg bg-[#13151B] border border-zinc-800"
      aria-hidden="true"
    >
      {/* Subject / Actor mark */}
      <circle cx="60" cy="36" r="10" fill="#272A35" stroke="#E4E4E7" strokeWidth="1.5" />
      <circle cx="60" cy="36" r="3" fill="#E4E4E7" />
      {/* Camera at bottom */}
      <rect x="52" y="56" width="16" height="9" rx="1.5" fill="#18181B" stroke="#A1A1AA" strokeWidth="1.2" />
      <path d="M56 56L60 51L64 56" fill="#A1A1AA" />
      {/* Key light cone from left/front */}
      <path d="M16 16L54 30L49 44L16 16Z" fill={keyColor} fillOpacity="0.34" />
      <circle cx="15" cy="15" r="4" fill={keyColor} />
      {/* Fill light cone from right */}
      <path d="M104 22L68 32L70 42L104 22Z" fill="#93C5FD" fillOpacity={fillOpacity} />
      <circle cx="105" cy="21" r="3.2" fill="#93C5FD" fillOpacity={Math.max(0.35, fillOpacity)} />
      {/* Back / Rim light */}
      <path d="M60 8L52 25H68L60 8Z" fill="#FDE68A" fillOpacity={rimOpacity} />
      <circle cx="60" cy="8" r="3" fill="#FDE68A" fillOpacity={rimOpacity} />
    </svg>
  );
}

interface MoodBoardPanelProps {
  moodBoard: MoodBoardResult;
  compact?: boolean;
}

export function MoodBoardPanel({ moodBoard, compact = false }: MoodBoardPanelProps) {
  return (
    <div
      data-testid="mood-board-panel"
      className="rounded-xl border border-stone-300 bg-white text-stone-900 overflow-hidden"
    >
      {/* Mood Board Header */}
      <div className="px-4 py-3 bg-[#191B22] text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-amber-400" />
          <h3 className="font-display font-bold text-sm tracking-tight">
            Automated Scene Mood Board
          </h3>
        </div>
        <span className="font-mono text-[11px] text-amber-300">
          {moodBoard.paletteName} · {moodBoard.lightingRatio}
        </span>
      </div>

      <div className={compact ? 'p-4 space-y-4' : 'p-5 space-y-5'}>
        {/* Color Palette Strip */}
        <div>
          <div className="flex items-baseline justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-stone-700 uppercase tracking-wider font-mono">
              Primary Color Palette
            </span>
            {(moodBoard.referencedSetting || moodBoard.referencedTrait) && (
              <span className="text-[11px] text-stone-500 truncate max-w-md">
                Calibrated from{' '}
                {[moodBoard.referencedSetting, moodBoard.referencedTrait]
                  .filter(Boolean)
                  .join(' + ')}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {moodBoard.palette.map((swatch) => (
              <div
                key={`${swatch.hex}-${swatch.role}`}
                className="rounded-lg border border-stone-200 overflow-hidden bg-stone-50"
              >
                <div
                  className="h-14 w-full border-b border-stone-200/70"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div className="p-2">
                  <p className="text-xs font-bold text-stone-900 leading-tight truncate">
                    {swatch.name}
                  </p>
                  <p className="font-mono text-[10px] text-stone-500 mt-0.5 tabular-nums">
                    {swatch.hex}
                  </p>
                  <p className="text-[10px] text-stone-600 mt-0.5 truncate">{swatch.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Film Lighting Technique & Camera Direction */}
        <div className="rounded-xl bg-stone-50 border border-stone-200 p-4 flex flex-col sm:flex-row items-start gap-4">
          <LightingDiagramSVG lightingId={moodBoard.lightingId} />
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <SunMedium className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="font-display font-bold text-base text-stone-950">
                {moodBoard.lightingTechnique}
              </span>
              <span className="text-stone-300" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-xs font-semibold text-amber-700">
                {moodBoard.lightingRatio}
              </span>
            </div>

            <p className="text-xs text-stone-700 leading-relaxed">
              {moodBoard.lightingSummary}
            </p>

            <div className="pt-1 flex items-start gap-1.5 text-xs text-stone-600">
              <Camera className="w-3.5 h-3.5 text-stone-500 mt-0.5 shrink-0" />
              <span>
                <strong className="text-stone-800">Camera & Framing:</strong> {moodBoard.cameraNote}
              </span>
            </div>
          </div>
        </div>

        {/* Specific Scene Visualization Synthesis */}
        <p className="text-xs text-stone-700 bg-amber-50/70 border border-amber-200/80 rounded-lg px-3.5 py-2.5 leading-relaxed">
          <strong className="text-stone-900">Scene Visualization: </strong>
          {moodBoard.visualDirection}
        </p>
      </div>
    </div>
  );
}
