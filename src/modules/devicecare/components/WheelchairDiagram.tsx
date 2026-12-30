import type { WheelchairPart } from '../types';

const PART_LABEL: Record<WheelchairPart, string> = {
  tyres: 'tyres',
  handrims: 'hand rims',
  brakes: 'brakes',
  castors: 'small front wheels',
  seat: 'seat',
  cushion: 'cushion',
  backrest: 'backrest',
  frame: 'frame',
  footrests: 'footrests',
  armrests: 'armrests',
  handles: 'push handles',
};

/**
 * Side view of a manual wheelchair, drawn for this project. The part being
 * talked about is highlighted; the rest is dimmed. Generic on purpose: it
 * never shows a specific model (DC-09).
 */
export function WheelchairDiagram({ part, size = 'md' }: { part?: WheelchairPart; size?: 'sm' | 'md' | 'lg' }) {
  const p = (name: WheelchairPart) => `wc-part ${part === name ? 'is-on' : ''}`;
  return (
    <svg className={`wc wc--${size} ${part ? 'has-focus' : ''}`} viewBox="0 0 240 200" role="img" aria-label={part ? `Wheelchair: ${PART_LABEL[part]}` : 'Wheelchair'}>
      {/* rear wheel */}
      <g className={p('tyres')}>
        <circle cx="150" cy="138" r="52" className="wc-tyre" />
      </g>
      <g className={p('handrims')}>
        <circle cx="150" cy="138" r="42" className="wc-rim" />
      </g>
      <g className="wc-part wc-spokes">
        {[0, 30, 60, 90, 120, 150].map((a) => (
          <line key={a} x1={150 + 38 * Math.cos((a * Math.PI) / 180)} y1={138 + 38 * Math.sin((a * Math.PI) / 180)} x2={150 - 38 * Math.cos((a * Math.PI) / 180)} y2={138 - 38 * Math.sin((a * Math.PI) / 180)} />
        ))}
        <circle cx="150" cy="138" r="6" className="wc-hub" />
      </g>
      {/* frame */}
      <g className={p('frame')}>
        <path d="M60 134 L68 112 L162 112 M68 112 L58 162 M162 112 L170 36 M60 140 L150 138" className="wc-line" />
      </g>
      <g className={p('handles')}>
        <path d="M170 36 L190 31" className="wc-line wc-grip" />
      </g>
      {/* castor */}
      <g className={p('castors')}>
        <path d="M60 134 L60 146 L54 170" className="wc-line" />
        <circle cx="52" cy="178" r="13" className="wc-tyre wc-tyre--small" />
        <circle cx="52" cy="178" r="3" className="wc-hub" />
      </g>
      {/* footrest */}
      <g className={p('footrests')}>
        <path d="M58 162 L40 166 M34 166 L62 166" className="wc-line" />
      </g>
      {/* seat sling, cushion, backrest */}
      <g className={p('seat')}>
        <path d="M68 108 Q115 118 162 108 L162 113 L68 113 Z" className="wc-fabric" />
      </g>
      <g className={p('cushion')}>
        <rect x="72" y="92" width="84" height="15" rx="6" className="wc-cushion" />
      </g>
      <g className={p('backrest')}>
        <path d="M152 46 L168 44 L162 108 L148 108 Z" className="wc-fabric" />
      </g>
      {/* armrest */}
      <g className={p('armrests')}>
        <path d="M96 80 L148 80 M100 80 L100 92 M144 80 L144 92" className="wc-line" />
      </g>
      {/* brake */}
      <g className={p('brakes')}>
        <path d="M104 132 L94 100" className="wc-line" />
        <circle cx="93" cy="97" r="5" className="wc-knob" />
        <rect x="99" y="126" width="8" height="12" rx="2" className="wc-knob" />
      </g>
    </svg>
  );
}
