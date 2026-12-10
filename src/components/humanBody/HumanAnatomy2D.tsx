// Accessible 2D Layered Anatomical SVG Diagram (used both as non-WebGL fallback and 2D toggle).
// Supports all 8 layers, Front/Back/Side orientation cue, clickable & keyboard-focusable regions.

import React from 'react';
import type { AnatomyLayer, AnimationMode, CameraView } from '../../data/humanBody/types';
import type { UiLang } from '../../data/uiStrings';
import { CAMERA_LABELS, LAYER_LABELS } from '../../data/humanBody/strings';

interface Props {
  layer: AnatomyLayer;
  selectedPartId: string | null;
  onSelectPart: (id: string) => void;
  cameraView: CameraView;
  animationMode: AnimationMode;
  playing: boolean;
  lang: UiLang;
  armFlex?: number;
}

export const HumanAnatomy2D: React.FC<Props> = ({
  layer,
  selectedPartId,
  onSelectPart,
  cameraView,
  animationMode,
  playing,
  lang,
  armFlex = 0,
}) => {
  const isInternal = layer !== 'external';
  const isSel = (id: string) => selectedPartId === id;
  const strokeFor = (id: string, fallback = '#334155') => (isSel(id) ? '#0284c7' : fallback);
  const strokeWFor = (id: string, base = 1.6) => (isSel(id) ? 3.4 : base);

  const regionProps = (id: string, label: string) => ({
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': label,
    onClick: () => onSelectPart(id),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectPart(id);
      }
    },
    style: { cursor: 'pointer' },
  });

  const isBack = cameraView === 'back';

  return (
    <div
      className="relative flex h-full w-full min-h-[380px] flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-sky-50 via-white to-slate-50 p-4"
      data-testid="human-anatomy-2d"
    >
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
        <span className="rounded-md bg-sky-100 px-2 py-0.5 text-sky-800">{LAYER_LABELS[layer][lang]}</span>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">{CAMERA_LABELS[cameraView][lang]}</span>
      </div>

      <svg
        viewBox="0 0 320 440"
        className="h-[340px] w-full max-w-[310px] sm:h-[390px]"
        role="img"
        aria-label="Interactive 2D Human Anatomy Diagram"
      >
        {/* Studio pedestal shadow */}
        <ellipse cx="160" cy="422" rx="88" ry="11" fill="#dbeafe" />

        {/* --- EXTERNAL BODY SILHOUETTE --- */}
        <g opacity={isInternal ? 0.24 : 1}>
          {/* Hair */}
          <path
            d="M124 44 C124 18 196 18 196 44 C196 34 124 34 124 44 Z"
            fill="#292524"
            stroke={strokeFor('hair', '#1c1917')}
            strokeWidth={strokeWFor('hair')}
            {...regionProps('hair', 'Hair')}
          />
          {/* Head */}
          <ellipse
            cx="160"
            cy="52"
            rx="34"
            ry="38"
            fill="#f1c5a4"
            stroke={strokeFor('head', '#9a6b4c')}
            strokeWidth={strokeWFor('head')}
            {...regionProps('head', 'Head')}
          />
          {/* Ears */}
          <ellipse cx="123" cy="54" rx="6" ry="11" fill="#eab692" stroke={strokeFor('ears', '#9a6b4c')} strokeWidth={strokeWFor('ears')} {...regionProps('ears', 'Ears')} />
          <ellipse cx="197" cy="54" rx="6" ry="11" fill="#eab692" stroke={strokeFor('ears', '#9a6b4c')} strokeWidth={strokeWFor('ears')} {...regionProps('ears', 'Ears')} />

          {!isBack && (
            <>
              {/* Eyes */}
              <g {...regionProps('eyes', 'Eyes')}>
                <ellipse cx="147" cy="48" rx="6" ry="4" fill="#ffffff" stroke={strokeFor('eyes')} strokeWidth={strokeWFor('eyes', 1.2)} />
                <circle cx="147" cy="48" r="2.5" fill="#1e293b" />
                <ellipse cx="173" cy="48" rx="6" ry="4" fill="#ffffff" stroke={strokeFor('eyes')} strokeWidth={strokeWFor('eyes', 1.2)} />
                <circle cx="173" cy="48" r="2.5" fill="#1e293b" />
              </g>
              {/* Nose */}
              <path d="M160 51 L156 62 L164 62 Z" fill="#dda882" stroke={strokeFor('nose', '#9a6b4c')} strokeWidth={strokeWFor('nose', 1.2)} {...regionProps('nose', 'Nose')} />
              {/* Mouth & Teeth */}
              <path d="M148 70 Q160 80 172 70" fill="#ffffff" stroke={strokeFor('mouth', '#be123c')} strokeWidth={strokeWFor('mouth', 2)} {...regionProps('mouth', 'Mouth')} />
              <rect x="153" y="70" width="14" height="4" rx="1" fill="#ffffff" stroke={strokeFor('teeth', '#64748b')} strokeWidth={strokeWFor('teeth', 0.9)} {...regionProps('teeth', 'Teeth')} />
            </>
          )}

          {/* Neck */}
          <rect x="147" y="88" width="26" height="22" rx="6" fill="#eab692" stroke={strokeFor('neck', '#9a6b4c')} strokeWidth={strokeWFor('neck')} {...regionProps('neck', 'Neck')} />

          {/* Shoulders */}
          <circle cx="105" cy="122" r="15" fill="#38bdf8" stroke={strokeFor('shoulders', '#0369a1')} strokeWidth={strokeWFor('shoulders')} {...regionProps('shoulders', 'Shoulders')} />
          <circle cx="215" cy="122" r="15" fill="#38bdf8" stroke={strokeFor('shoulders', '#0369a1')} strokeWidth={strokeWFor('shoulders')} {...regionProps('shoulders', 'Shoulders')} />

          {/* Chest / Back */}
          <rect
            x="112"
            y="110"
            width="96"
            height="68"
            rx="20"
            fill={isBack ? '#0ea5e9' : '#38bdf8'}
            stroke={strokeFor(isBack ? 'back' : 'chest', '#0369a1')}
            strokeWidth={strokeWFor(isBack ? 'back' : 'chest')}
            {...regionProps(isBack ? 'back' : 'chest', isBack ? 'Back' : 'Chest')}
          />

          {/* Abdomen */}
          <rect
            x="118"
            y="174"
            width="84"
            height="62"
            rx="16"
            fill="#0284c7"
            stroke={strokeFor(isBack ? 'back' : 'abdomen', '#075985')}
            strokeWidth={strokeWFor(isBack ? 'back' : 'abdomen')}
            {...regionProps(isBack ? 'back' : 'abdomen', isBack ? 'Back' : 'Abdomen')}
          />

          {/* Left Arm */}
          <rect x="85" y="130" width="22" height="58" rx="10" fill="#f1c5a4" stroke={strokeFor('arms', '#9a6b4c')} strokeWidth={strokeWFor('arms')} {...regionProps('arms', 'Arms')} />
          <circle cx="96" cy="190" r="11" fill="#eab692" stroke={strokeFor('elbows', '#9a6b4c')} strokeWidth={strokeWFor('elbows')} {...regionProps('elbows', 'Elbows')} />
          <rect x="84" y="196" width="20" height="50" rx="9" fill="#f1c5a4" stroke={strokeFor('arms', '#9a6b4c')} strokeWidth={strokeWFor('arms')} {...regionProps('arms', 'Arms')} />
          <circle cx="94" cy="249" r="9" fill="#eab692" stroke={strokeFor('wrists', '#9a6b4c')} strokeWidth={strokeWFor('wrists')} {...regionProps('wrists', 'Wrists')} />
          <rect x="83" y="256" width="22" height="18" rx="6" fill="#f1c5a4" stroke={strokeFor('hands', '#9a6b4c')} strokeWidth={strokeWFor('hands')} {...regionProps('hands', 'Hands')} />
          <rect x="83" y="274" width="22" height="14" rx="5" fill="#e5b08a" stroke={strokeFor('fingers', '#9a6b4c')} strokeWidth={strokeWFor('fingers')} {...regionProps('fingers', 'Fingers')} />

          {/* Right Arm (flexes smoothly when armFlex > 0) */}
          <rect x="213" y="130" width="22" height="58" rx="10" fill="#f1c5a4" stroke={strokeFor('arms', '#9a6b4c')} strokeWidth={strokeWFor('arms')} {...regionProps('arms', 'Arms')} />
          <circle cx="224" cy="190" r="11" fill="#eab692" stroke={strokeFor('elbows', '#9a6b4c')} strokeWidth={strokeWFor('elbows')} {...regionProps('elbows', 'Elbows')} />
          <g transform={`rotate(${-armFlex * 72}, 224, 190)`}>
            <rect x="216" y="196" width="20" height="50" rx="9" fill="#f1c5a4" stroke={strokeFor('arms', '#9a6b4c')} strokeWidth={strokeWFor('arms')} {...regionProps('arms', 'Arms')} />
            <circle cx="226" cy="249" r="9" fill="#eab692" stroke={strokeFor('wrists', '#9a6b4c')} strokeWidth={strokeWFor('wrists')} {...regionProps('wrists', 'Wrists')} />
            <rect x="215" y="256" width="22" height="18" rx="6" fill="#f1c5a4" stroke={strokeFor('hands', '#9a6b4c')} strokeWidth={strokeWFor('hands')} {...regionProps('hands', 'Hands')} />
            <rect x="215" y="274" width="22" height="14" rx="5" fill="#e5b08a" stroke={strokeFor('fingers', '#9a6b4c')} strokeWidth={strokeWFor('fingers')} {...regionProps('fingers', 'Fingers')} />
          </g>

          {/* Legs, Knees, Ankles, Feet, Toes */}
          {[132, 188].map((cx) => (
            <g key={cx}>
              <rect x={cx - 16} y="236" width="32" height="74" rx="14" fill="#f1c5a4" stroke={strokeFor('legs', '#9a6b4c')} strokeWidth={strokeWFor('legs')} {...regionProps('legs', 'Legs')} />
              <circle cx={cx} cy="314" r="14" fill="#eab692" stroke={strokeFor('knees', '#9a6b4c')} strokeWidth={strokeWFor('knees')} {...regionProps('knees', 'Knees')} />
              <rect x={cx - 13} y="322" width="26" height="68" rx="11" fill="#f1c5a4" stroke={strokeFor('legs', '#9a6b4c')} strokeWidth={strokeWFor('legs')} {...regionProps('legs', 'Legs')} />
              <circle cx={cx} cy="392" r="10" fill="#eab692" stroke={strokeFor('ankles', '#9a6b4c')} strokeWidth={strokeWFor('ankles')} {...regionProps('ankles', 'Ankles')} />
              <rect x={cx - 16} y="400" width="32" height="14" rx="6" fill="#f1c5a4" stroke={strokeFor('feet', '#9a6b4c')} strokeWidth={strokeWFor('feet')} {...regionProps('feet', 'Feet')} />
              <rect x={cx - 14} y="413" width="28" height="8" rx="4" fill="#e5b08a" stroke={strokeFor('toes', '#9a6b4c')} strokeWidth={strokeWFor('toes')} {...regionProps('toes', 'Toes')} />
            </g>
          ))}
        </g>

        {/* --- SKELETON LAYER --- */}
        {layer === 'skeleton' && (
          <g>
            <ellipse cx="160" cy="48" rx="26" ry="30" fill="#fefce8" stroke={strokeFor('skull', '#a16207')} strokeWidth={strokeWFor('skull', 2)} {...regionProps('skull', 'Skull')} />
            <rect x="154" y="84" width="12" height="144" rx="5" fill="#fef9c3" stroke={strokeFor('spine', '#a16207')} strokeWidth={strokeWFor('spine', 2)} {...regionProps('spine', 'Spine')} />
            {[118, 130, 142, 154, 166].map((y) => (
              <path
                key={y}
                d={`M124 ${y} Q160 ${y - 8} 196 ${y}`}
                fill="none"
                stroke={strokeFor('rib_cage', '#ca8a04')}
                strokeWidth={strokeWFor('rib_cage', 5)}
                strokeLinecap="round"
                {...regionProps('rib_cage', 'Rib Cage')}
              />
            ))}
            <ellipse cx="160" cy="232" rx="38" ry="15" fill="#fef9c3" stroke={strokeFor('pelvis', '#a16207')} strokeWidth={strokeWFor('pelvis', 2.2)} {...regionProps('pelvis', 'Pelvis')} />
            {/* Limb bones */}
            <line x1="100" y1="126" x2="96" y2="250" stroke={strokeFor('arm_bones', '#ca8a04')} strokeWidth={strokeWFor('arm_bones', 7)} strokeLinecap="round" {...regionProps('arm_bones', 'Arm Bones')} />
            <line x1="220" y1="126" x2="224" y2="250" stroke={strokeFor('arm_bones', '#ca8a04')} strokeWidth={strokeWFor('arm_bones', 7)} strokeLinecap="round" {...regionProps('arm_bones', 'Arm Bones')} />
            <line x1="132" y1="242" x2="132" y2="394" stroke={strokeFor('leg_bones', '#ca8a04')} strokeWidth={strokeWFor('leg_bones', 9)} strokeLinecap="round" {...regionProps('leg_bones', 'Leg Bones')} />
            <line x1="188" y1="242" x2="188" y2="394" stroke={strokeFor('leg_bones', '#ca8a04')} strokeWidth={strokeWFor('leg_bones', 9)} strokeLinecap="round" {...regionProps('leg_bones', 'Leg Bones')} />
            {/* Joint dots */}
            {[
              [105, 122],
              [215, 122],
              [96, 190],
              [224, 190],
              [132, 314],
              [188, 314],
            ].map(([jx, jy], i) => (
              <circle
                key={i}
                cx={jx}
                cy={jy}
                r="7"
                fill="#38bdf8"
                stroke={strokeFor('joints_overview', '#0369a1')}
                strokeWidth={strokeWFor('joints_overview', 2)}
                {...regionProps('joints_overview', 'Joints')}
              />
            ))}
          </g>
        )}

        {/* --- MUSCULAR LAYER --- */}
        {layer === 'muscular' && (
          <g>
            <rect x="122" y="116" width="76" height="106" rx="18" fill="#dc2626" fillOpacity="0.82" stroke={strokeFor('core_muscles', '#991b1b')} strokeWidth={strokeWFor('core_muscles', 2)} {...regionProps('core_muscles', 'Core Muscles')} />
            <ellipse cx="96" cy="160" rx="11" ry="26" fill="#ef4444" stroke={strokeFor('biceps_triceps', '#991b1b')} strokeWidth={strokeWFor('biceps_triceps', 2)} {...regionProps('biceps_triceps', 'Arm Muscles')} />
            <ellipse cx="224" cy="160" rx={11 + armFlex * 5} ry={26 - armFlex * 3} fill="#ef4444" stroke={strokeFor('biceps_triceps', '#991b1b')} strokeWidth={strokeWFor('biceps_triceps', 2)} {...regionProps('biceps_triceps', 'Arm Muscles')} />
            <ellipse cx="132" cy="276" rx="15" ry="34" fill="#dc2626" stroke={strokeFor('quadriceps_hamstrings', '#991b1b')} strokeWidth={strokeWFor('quadriceps_hamstrings', 2)} {...regionProps('quadriceps_hamstrings', 'Leg Muscles')} />
            <ellipse cx="188" cy="276" rx="15" ry="34" fill="#dc2626" stroke={strokeFor('quadriceps_hamstrings', '#991b1b')} strokeWidth={strokeWFor('quadriceps_hamstrings', 2)} {...regionProps('quadriceps_hamstrings', 'Leg Muscles')} />
          </g>
        )}

        {/* --- NERVOUS / BRAIN --- */}
        {(layer === 'nervous' || layer === 'organs') && (
          <g>
            <ellipse cx="160" cy="44" rx="25" ry="20" fill="#f472b6" stroke={strokeFor('brain', '#be185d')} strokeWidth={strokeWFor('brain', 2)} {...regionProps('brain', 'Brain')} />
            {layer === 'nervous' && (
              <>
                <line x1="160" y1="64" x2="160" y2="232" stroke="#f59e0b" strokeWidth="4" />
                <path d="M160 120 L96 200 M160 120 L224 200 M160 232 L132 380 M160 232 L188 380" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
              </>
            )}
          </g>
        )}

        {/* --- RESPIRATORY / LUNGS --- */}
        {(layer === 'respiratory' || layer === 'organs') && (
          <g className={playing && animationMode === 'breathing' ? 'origin-center transition-transform' : ''}>
            <rect x="155" y="92" width="10" height="32" rx="4" fill="#7dd3fc" stroke="#0284c7" strokeWidth="1.2" {...regionProps('lungs', 'Lungs')} />
            <ellipse cx="136" cy="146" rx="19" ry="28" fill="#fda4af" stroke={strokeFor('lungs', '#e11d48')} strokeWidth={strokeWFor('lungs', 2)} {...regionProps('lungs', 'Lungs')} />
            <ellipse cx="184" cy="144" rx="17" ry="26" fill="#fda4af" stroke={strokeFor('lungs', '#e11d48')} strokeWidth={strokeWFor('lungs', 2)} {...regionProps('lungs', 'Lungs')} />
          </g>
        )}

        {/* --- CIRCULATORY / HEART --- */}
        {(layer === 'circulatory' || layer === 'organs') && (
          <g>
            {layer === 'circulatory' && (
              <>
                <path d="M160 138 L160 220 L132 385" stroke="#dc2626" strokeWidth="3.2" fill="none" />
                <path d="M168 138 L168 220 L188 385" stroke="#2563eb" strokeWidth="3.2" fill="none" />
              </>
            )}
            <path
              d="M164 134 C156 124 146 134 152 146 L165 162 L178 146 C184 134 174 124 164 134 Z"
              fill="#e11d48"
              stroke={strokeFor('heart', '#881337')}
              strokeWidth={strokeWFor('heart', 2)}
              {...regionProps('heart', 'Heart')}
            />
          </g>
        )}

        {/* --- DIGESTIVE ORGANS --- */}
        {(layer === 'digestive' || layer === 'organs') && (
          <g>
            {/* Liver (right side of body -> viewer left) */}
            <path d="M124 176 Q146 168 158 178 Q154 196 126 194 Z" fill="#9a3412" stroke={strokeFor('liver', '#7c2d12')} strokeWidth={strokeWFor('liver', 1.8)} {...regionProps('liver', 'Liver')} />
            {/* Stomach (left side of body -> viewer right) */}
            <path d="M164 174 Q192 174 190 194 Q182 206 160 198 Z" fill="#fb923c" stroke={strokeFor('stomach', '#c2410c')} strokeWidth={strokeWFor('stomach', 1.8)} {...regionProps('stomach', 'Stomach')} />
            {/* Pancreas */}
            <ellipse cx="168" cy="202" rx="18" ry="6" fill="#eab308" stroke={strokeFor('pancreas', '#a16207')} strokeWidth={strokeWFor('pancreas', 1.6)} {...regionProps('pancreas', 'Pancreas')} />
            {/* Large Intestine */}
            <path d="M132 232 L132 208 L188 208 L188 232" fill="none" stroke={strokeFor('large_intestine', '#9333ea')} strokeWidth={strokeWFor('large_intestine', 8)} strokeLinecap="round" strokeLinejoin="round" {...regionProps('large_intestine', 'Large Intestine')} />
            {/* Small Intestine */}
            <path d="M142 216 Q160 212 178 216 Q160 222 142 224 Q160 228 178 230" fill="none" stroke={strokeFor('small_intestine', '#f43f5e')} strokeWidth={strokeWFor('small_intestine', 5)} strokeLinecap="round" {...regionProps('small_intestine', 'Small Intestine')} />
          </g>
        )}

        {/* --- URINARY ORGANS --- */}
        {(layer === 'organs' || layer === 'urinary') && (
          <g>
            <ellipse cx="136" cy="204" rx="7" ry="11" fill="#9f1239" stroke={strokeFor('kidneys', '#4c0519')} strokeWidth={strokeWFor('kidneys', 1.6)} {...regionProps('kidneys', 'Kidneys')} />
            <ellipse cx="184" cy="204" rx="7" ry="11" fill="#9f1239" stroke={strokeFor('kidneys', '#4c0519')} strokeWidth={strokeWFor('kidneys', 1.6)} {...regionProps('kidneys', 'Kidneys')} />
            <circle cx="160" cy="242" r="10" fill="#facc15" stroke={strokeFor('bladder', '#a16207')} strokeWidth={strokeWFor('bladder', 1.8)} {...regionProps('bladder', 'Bladder')} />
          </g>
        )}
      </svg>
    </div>
  );
};
