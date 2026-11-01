import React from 'react';

export function HeroMadrasaIllustration({ motto }: { motto?: string }) {
  return (
    <div className="mt-10 max-w-4xl mx-auto relative">
      <div className="p-6 sm:p-8 rounded-3xl bg-white/85 dark:bg-[#122922]/90 backdrop-blur-md border border-[#123C32]/15 dark:border-[#B8A16A]/25 shadow-xl relative overflow-hidden">
        {/* Top Arabesque Border Line */}
        <div className="w-full h-1.5 bg-gradient-to-r from-transparent via-[#B8A16A]/60 to-transparent mb-2" />

        <svg
          viewBox="0 0 800 320"
          className="w-full h-auto text-[#123C32] dark:text-[#F7F5EF]"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Architectural illustration of mosque dome, minarets, hanging lanterns, geometric girih stars, and open Quran on a rehal stand"
        >
          <defs>
            <radialGradient id="sacredGlow" cx="50%" cy="45%" r="45%">
              <stop offset="0%" stopColor="#B8A16A" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#B8A16A" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="archGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#B8A16A" />
              <stop offset="50%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#9A7E45" />
            </linearGradient>
          </defs>

          {/* Subtle Central Sacred Illumination */}
          <circle cx="400" cy="145" r="150" fill="url(#sacredGlow)" />

          {/* Slowly Rotating Girih 8-Point Geometric Stars (Left & Right) */}
          <g className="animate-spin-slow" style={{ transformOrigin: '110px 105px' }}>
            <rect
              x="82"
              y="77"
              width="56"
              height="56"
              fill="none"
              stroke="#B8A16A"
              strokeWidth="1.4"
              opacity="0.38"
            />
            <rect
              x="82"
              y="77"
              width="56"
              height="56"
              fill="none"
              stroke="#B8A16A"
              strokeWidth="1.4"
              opacity="0.38"
              transform="rotate(45 110 105)"
            />
            <circle cx="110" cy="105" r="12" fill="none" stroke="#1B4D3E" strokeWidth="1.2" opacity="0.35" />
          </g>

          <g className="animate-spin-slow" style={{ transformOrigin: '690px 105px' }}>
            <rect
              x="662"
              y="77"
              width="56"
              height="56"
              fill="none"
              stroke="#B8A16A"
              strokeWidth="1.4"
              opacity="0.38"
            />
            <rect
              x="662"
              y="77"
              width="56"
              height="56"
              fill="none"
              stroke="#B8A16A"
              strokeWidth="1.4"
              opacity="0.38"
              transform="rotate(45 690 105)"
            />
            <circle cx="690" cy="105" r="12" fill="none" stroke="#1B4D3E" strokeWidth="1.2" opacity="0.35" />
          </g>

          {/* Hanging Islamic Lanterns (Fanoos) — Left & Right */}
          <g className="animate-lantern" style={{ transformOrigin: '205px 0px' }}>
            <line x1="205" y1="0" x2="205" y2="58" stroke="#B8A16A" strokeWidth="1.5" />
            <path
              d="M195 58 L215 58 L220 72 L213 98 L197 98 L190 72 Z"
              fill="#123C32"
              fillOpacity="0.12"
              stroke="#B8A16A"
              strokeWidth="1.8"
            />
            <circle cx="205" cy="78" r="4.5" fill="#B8A16A" opacity="0.85" />
            <path d="M200 98 L210 98 L205 106 Z" fill="#B8A16A" />
          </g>

          <g className="animate-lantern" style={{ transformOrigin: '595px 0px' }}>
            <line x1="595" y1="0" x2="595" y2="58" stroke="#B8A16A" strokeWidth="1.5" />
            <path
              d="M585 58 L605 58 L610 72 L603 98 L587 98 L580 72 Z"
              fill="#123C32"
              fillOpacity="0.12"
              stroke="#B8A16A"
              strokeWidth="1.8"
            />
            <circle cx="595" cy="78" r="4.5" fill="#B8A16A" opacity="0.85" />
            <path d="M590 98 L600 98 L595 106 Z" fill="#B8A16A" />
          </g>

          {/* Twin Mosque Minarets Silhouette */}
          <g opacity="0.55">
            {/* Left Minaret */}
            <rect x="248" y="130" width="26" height="150" fill="none" stroke="#1B4D3E" strokeWidth="2.2" />
            <line x1="244" y1="130" x2="278" y2="130" stroke="#B8A16A" strokeWidth="2.5" />
            <path d="M250 130 L250 96 Q261 74 272 96 L272 130" fill="none" stroke="#1B4D3E" strokeWidth="2" />
            <line x1="261" y1="70" x2="261" y2="82" stroke="#B8A16A" strokeWidth="2" />

            {/* Right Minaret */}
            <rect x="526" y="130" width="26" height="150" fill="none" stroke="#1B4D3E" strokeWidth="2.2" />
            <line x1="522" y1="130" x2="556" y2="130" stroke="#B8A16A" strokeWidth="2.5" />
            <path d="M528 130 L528 96 Q539 74 550 96 L550 130" fill="none" stroke="#1B4D3E" strokeWidth="2" />
            <line x1="539" y1="70" x2="539" y2="82" stroke="#B8A16A" strokeWidth="2" />
          </g>

          {/* Outer Mihrab & Mosque Dome Silhouette */}
          <path
            d="M290 280 L290 158 C290 104 338 64 400 28 C462 64 510 104 510 158 L510 280"
            fill="none"
            stroke="url(#archGold)"
            strokeWidth="3.2"
          />
          <path
            d="M306 280 L306 164 C306 116 346 80 400 46 C454 80 494 116 494 164 L494 280"
            fill="none"
            stroke="#B8A16A"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />

          {/* Crescent Moon & Star on Dome Apex */}
          <circle cx="400" cy="24" r="12" fill="#B8A16A" opacity="0.2" />
          <path d="M396 14 A 9 9 0 1 0 406 30 A 7 7 0 1 1 396 14 Z" fill="#B8A16A" />
          <polygon
            points="406,16 407.5,19 411,19.5 408.5,21.5 409,25 406,23.2 403,25 403.5,21.5 401,19.5 404.5,19"
            fill="#B8A16A"
          />

          {/* Open Noble Qur'an on a Classical Wooden Rehal (Book Stand) */}
          <g className="animate-float-gentle">
            {/* Interlocking Wooden Rehal Stand */}
            <line
              x1="355"
              y1="242"
              x2="445"
              y2="188"
              stroke="#123C32"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <line
              x1="445"
              y1="242"
              x2="355"
              y2="188"
              stroke="#123C32"
              strokeWidth="5.5"
              strokeLinecap="round"
            />

            {/* Open Qur'an Pages */}
            <path
              d="M400 182 Q358 164 324 176 L335 210 Q368 198 400 212 Q432 198 465 210 L476 176 Q442 164 400 182 Z"
              fill="#FFFFFF"
              stroke="#B8A16A"
              strokeWidth="2.4"
            />
            {/* Spine & Illuminated Page Lines */}
            <line x1="400" y1="182" x2="400" y2="212" stroke="#B8A16A" strokeWidth="1.8" />
            <line x1="348" y1="184" x2="386" y2="190" stroke="#B8A16A" strokeWidth="1.6" />
            <line x1="348" y1="192" x2="386" y2="198" stroke="#B8A16A" strokeWidth="1.6" />
            <line x1="352" y1="200" x2="384" y2="205" stroke="#B8A16A" strokeWidth="1.4" />
            <line x1="414" y1="190" x2="452" y2="184" stroke="#B8A16A" strokeWidth="1.6" />
            <line x1="414" y1="198" x2="452" y2="192" stroke="#B8A16A" strokeWidth="1.6" />
            <line x1="416" y1="205" x2="448" y2="200" stroke="#B8A16A" strokeWidth="1.4" />
          </g>

          {/* Subtle Light Rays Above the Open Book */}
          <line x1="400" y1="148" x2="400" y2="112" stroke="#B8A16A" strokeWidth="1.8" strokeDasharray="3 4" opacity="0.65" />
          <line x1="364" y1="156" x2="342" y2="132" stroke="#B8A16A" strokeWidth="1.8" strokeDasharray="3 4" opacity="0.55" />
          <line x1="436" y1="156" x2="458" y2="132" stroke="#B8A16A" strokeWidth="1.8" strokeDasharray="3 4" opacity="0.55" />

          {/* Base Horizon Arabesque Floor Line */}
          <line x1="160" y1="280" x2="640" y2="280" stroke="#123C32" strokeWidth="2" opacity="0.25" />
        </svg>

        <div className="mt-3 text-center">
          <p className="text-xs sm:text-sm font-serif font-semibold text-[#123C32] dark:text-[#B8A16A] tracking-wide">
            {motto || 'العلم ليس بسلعة تباع — Sacred Knowledge is a Trust'}
          </p>
          <p className="text-[11px] text-[#171917]/65 dark:text-[#F7F5EF]/70 mt-0.5">
            No. 494, Siraj Nagar, Thampalakamam, 31314, Trincomalee, Sri Lanka • Reg: MRCA/13/1/AC/135
          </p>
        </div>
      </div>
    </div>
  );
}

export function IslamicSectionDivider() {
  return (
    <div className="flex items-center justify-center gap-4 my-6 opacity-80" aria-hidden="true">
      <div className="h-px w-20 sm:w-36 bg-gradient-to-r from-transparent to-[#B8A16A]" />
      <svg className="w-6 h-6 text-[#B8A16A] animate-spin-slow" viewBox="0 0 24 24" fill="none">
        <rect x="5" y="5" width="14" height="14" stroke="currentColor" strokeWidth="1.5" />
        <rect
          x="5"
          y="5"
          width="14"
          height="14"
          stroke="currentColor"
          strokeWidth="1.5"
          transform="rotate(45 12 12)"
        />
        <circle cx="12" cy="12" r="2.5" fill="currentColor" />
      </svg>
      <div className="h-px w-20 sm:w-36 bg-gradient-to-l from-transparent to-[#B8A16A]" />
    </div>
  );
}
