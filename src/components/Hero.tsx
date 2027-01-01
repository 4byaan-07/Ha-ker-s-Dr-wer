import { useEffect, useState } from 'react';
import { BookOpen, GitBranch } from 'lucide-react';
import { AppView } from '../types/library';
import { BrandName } from './BrandName';

interface HeroProps {
  totalBooks: number;
  onNavigate: (view: AppView) => void;
}

const SLIDES = [
  {
    mascotName: 'Zero-Day Hacker',
    title: 'Bug bounty & CVE vault',
    subtitle: 'Read real researcher write-ups and exploit breakdowns.',
    bookLine1: 'BUG',
    bookLine2: 'HUNT',
    tint: '#fa2542',
    paw: '#36374b',
    bubble: '!?',
    action: { page: 'reports' } as AppView,
  },
  {
    mascotName: 'Packet Cat',
    title: 'Learning paths',
    subtitle: 'Build core security intuition one domain at a time.',
    bookLine1: 'GONE',
    bookLine2: 'PHISHING',
    tint: '#ff4a36',
    paw: '#ffe7bf',
    bubble: '!!',
    action: { page: 'paths' } as AppView,
  },
  {
    mascotName: 'Incognito Ghost',
    title: 'Stealth & web archive',
    subtitle: 'Original editions and open-access volumes ready to read.',
    bookLine1: 'GO',
    bookLine2: 'INCOGNITO',
    tint: '#8645e9',
    paw: '#ede5ff',
    bubble: '404',
    action: { page: 'browse' } as AppView,
  },
  {
    mascotName: 'Byte Bot',
    title: 'Study notes & offline shelf',
    subtitle: 'Save books, track streaks, and export Markdown sheets.',
    bookLine1: 'ACCEPT',
    bookLine2: 'COOKIES?',
    tint: '#00a597',
    paw: '#d8e5ef',
    bubble: '+1 KB',
    action: { page: 'shelf' } as AppView,
  },
  {
    mascotName: 'Rootkit Fox',
    title: 'Hands-on security labs',
    subtitle: 'Pair every topic with PortSwigger, HTB, and TryHackMe.',
    bookLine1: 'ROOT',
    bookLine2: 'ACCESS',
    tint: '#e0621b',
    paw: '#ffe2c2',
    bubble: '200 OK',
    action: { page: 'browse', preset: 'Security testing' } as AppView,
  },
  {
    mascotName: 'Cipher Owl',
    title: 'Cryptography & forensics',
    subtitle: 'Master ciphers, memory dumps, and kernel internals.',
    bookLine1: 'CIPHER',
    bookLine2: 'VAULT',
    tint: '#2463eb',
    paw: '#d9e7ff',
    bubble: '0xFF',
    action: { page: 'browse', preset: 'Cryptography' } as AppView,
  },
];

function CharacterHead({ index }: { index: number }) {
  if (index === 0) {
    // Hooded Zero-Day Hacker
    return (
      <>
        <path
          fill="url(#hfHood0)"
          d="M84 224Q44 180 97 86Q147 11 212 40Q281 63 292 164Q301 221 259 242Z"
        />
        <path
          fill="none"
          stroke="#85829a"
          strokeWidth="3"
          d="M86 132Q112 48 178 48M240 78Q270 110 273 149"
        />
        <path
          fill="#11101a"
          d="M89 177Q107 101 167 85Q223 69 264 154Q285 212 220 230L130 228Q77 219 89 177"
        />
        <path
          fill="#ffb589"
          d="M108 168Q114 128 172 118Q237 112 252 167V191Q246 235 177 234Q108 233 108 186Z"
        />
        <path
          fill="#272133"
          d="M107 172Q91 103 168 98Q243 81 253 161Q224 150 205 122Q203 141 173 151L178 128Q151 161 126 157L112 183Z"
        />
        <path
          fill="#222433"
          d="M112 191Q180 172 249 191L241 221L179 247L117 221Z"
        />
        <path stroke="#ff4459" strokeWidth="4" d="M166 204l7 6-7 6m13 0h12" />
        <g fill="#161925" stroke="#080810">
          <rect x="104" y="151" width="66" height="44" rx="15" />
          <rect x="188" y="151" width="66" height="44" rx="15" />
          <path d="M170 165Q179 160 188 165" />
        </g>
        <g className="eyes" stroke="#78ffdb" strokeWidth="8">
          <path d="M139 166v12m80-12v12" />
        </g>
        <path
          stroke="#fff"
          opacity=".48"
          strokeWidth="3"
          d="M114 166l8-8m76 8 8-8"
        />
      </>
    );
  }

  if (index === 1) {
    // Packet Cat with headphones
    return (
      <>
        <path
          fill="#eb8636"
          d="M90 145L85 52Q85 39 98 46L153 86Q185 80 215 86L270 44Q281 36 280 58L273 149Q313 220 187 240Q41 231 90 145Z"
        />
        <path fill="#ffb0a0" d="M102 73l33 24-31 26zm161-1-31 25 29 24Z" />
        <path
          fill="#fff0d1"
          stroke="none"
          d="M101 189Q120 158 181 186Q240 157 264 190Q243 240 182 235Q119 238 101 189"
        />
        <path
          stroke="#a84725"
          strokeWidth="9"
          d="M164 91l4 14m15-15v24m17-23-4 14M95 159l16 6m158-6-16 6"
        />
        <g className="eyes" fill="#fff7dc">
          <ellipse cx="141" cy="152" rx="23" ry="28" />
          <ellipse cx="221" cy="152" rx="23" ry="28" />
          <path strokeWidth="13" d="M147 149v12m80-12v12" />
        </g>
        <path fill="#f98a90" d="M173 179h16l-8 8Z" />
        <path
          fill="none"
          d="M162 190q7 12 19-3q9 15 19 3M116 182l-48-8m48 19-45 8m174-19 48-8m-48 19 45 8"
        />
        <path
          fill="none"
          stroke="#fc314b"
          strokeWidth="13"
          d="M82 154Q69 72 141 56Q180 46 222 56Q293 72 282 154"
        />
        <rect x="67" y="127" width="27" height="54" rx="12" fill="#393945" />
        <rect x="269" y="127" width="27" height="54" rx="12" fill="#393945" />
      </>
    );
  }

  if (index === 2) {
    // Incognito Ghost turning invisible
    return (
      <>
        <g className="ghost">
          <path
            fill="#c5bbff"
            d="M73 275Q92 247 85 167Q80 60 178 59Q273 49 278 165Q277 232 305 270L266 254L230 278L188 255L142 279L103 254Z"
          />
          <path
            fill="#f6f2ff"
            stroke="none"
            d="M93 213Q79 79 174 67Q248 61 258 142Q249 226 93 213"
          />
          <path
            fill="#ee8da6"
            stroke="none"
            d="M100 179h27v10h-27zm133 0h27v10h-27z"
          />
        </g>
        <path
          fill="#272439"
          d="M114 93L129 40Q133 29 151 34L180 42L212 34Q228 29 232 44L248 93Z"
        />
        <path fill="#fb324a" d="M119 74Q179 88 243 74L248 96H114Z" />
        <path
          fill="#39364c"
          d="M70 97Q170 80 288 97Q314 114 183 113Q52 115 70 97"
        />
        <path
          fill="#11111c"
          d="M99 133H262L256 162Q249 188 213 178L190 150H171L151 178Q111 188 105 163Z"
        />
        <path stroke="#c1baff" d="M122 157l14-14m4 14 14-14m65 14 14-14" />
        <ellipse
          cx="181"
          cy="197"
          rx="6"
          ry="8"
          fill="#191527"
          className="ghost"
        />
      </>
    );
  }

  if (index === 3) {
    // Byte-Muncher Cookie Robot
    return (
      <>
        <path stroke="#b6c6d9" strokeWidth="9" d="M179 94V45" />
        <circle cx="179" cy="40" r="14" className="light" />
        <rect x="64" y="125" width="232" height="63" rx="22" fill="#e33140" />
        <rect x="82" y="76" width="196" height="153" rx="57" fill="#a7b2c7" />
        <rect
          x="86"
          y="78"
          width="184"
          height="135"
          rx="51"
          fill="#ebf0f7"
          stroke="none"
        />
        <rect x="101" y="103" width="158" height="81" rx="32" fill="#151925" />
        <g className="eyes" stroke="#7affd9" strokeWidth="10">
          <path d="M129 150l12-14 12 14m53 0 12-14 12 14" />
        </g>
        <rect x="156" y="194" width="48" height="12" rx="6" fill="#171822" />
        <g className="snack">
          <circle cx="254" cy="201" r="25" fill="#f2b862" />
          <path
            stroke="#693722"
            strokeWidth="7"
            d="M245 193h1m14-5h1m-8 17h1m12 3h1m-23 1h1"
          />
        </g>
      </>
    );
  }

  if (index === 4) {
    // Rootkit Fox with cyber monocle
    return (
      <>
        <g className="foxEar">
          <path
            fill="#d9531e"
            d="M84 146L76 44Q77 32 92 42L149 88Q180 80 212 88L268 42Q282 32 284 44L276 146Q305 204 180 242Q55 204 84 146Z"
          />
          <path fill="#1b1824" d="M89 58l36 27-26 24zm182 0-36 27 26 24Z" />
        </g>
        <path
          fill="#fff3df"
          stroke="none"
          d="M86 154Q132 144 180 185Q228 144 274 154Q254 226 180 236Q106 226 86 154Z"
        />
        <g className="eyes">
          <ellipse cx="139" cy="147" rx="18" ry="20" fill="#12131c" />
          <circle cx="143" cy="142" r="6" fill="#ffbe55" stroke="none" />
          <ellipse cx="221" cy="147" rx="18" ry="20" fill="#12131c" />
          <circle cx="225" cy="142" r="6" fill="#ffbe55" stroke="none" />
        </g>
        <circle
          cx="221"
          cy="147"
          r="28"
          fill="#78ffdb"
          fillOpacity=".15"
          stroke="#ffca58"
          strokeWidth="5"
        />
        <path stroke="#ffca58" strokeWidth="4" d="M249 152l22 18" />
        <ellipse cx="180" cy="184" rx="12" ry="9" fill="#15131b" />
      </>
    );
  }

  // index === 5: Cipher Owl with brass goggles & rotating head
  return (
    <g className="owlHead">
      <path
        fill="#4f5885"
        d="M82 142Q76 58 134 62L152 80Q180 72 208 80L226 62Q284 58 278 142Q290 220 180 236Q70 220 82 142Z"
      />
      <path
        fill="#99a8d8"
        stroke="none"
        d="M95 144Q130 100 176 138Q226 100 265 144Q250 218 180 226Q110 218 95 144Z"
      />
      <path fill="#383e63" d="M88 64l34 18-18 16zm184 0-34 18 18 16Z" />
      <g className="eyes">
        <circle cx="141" cy="145" r="31" fill="#141829" stroke="#e4b354" strokeWidth="6" />
        <circle cx="219" cy="145" r="31" fill="#141829" stroke="#e4b354" strokeWidth="6" />
        <circle cx="141" cy="145" r="14" fill="#63d8ff" stroke="none" />
        <circle cx="219" cy="145" r="14" fill="#63d8ff" stroke="none" />
        <circle cx="145" cy="141" r="5" fill="#ffffff" stroke="none" />
        <circle cx="223" cy="141" r="5" fill="#ffffff" stroke="none" />
      </g>
      <path fill="#ffbb47" d="M168 169h24l-12 22Z" />
    </g>
  );
}

function CharacterProp({ index }: { index: number }) {
  if (index === 0) {
    return (
      <g className="bug" fill="#a2f16f">
        <path d="M287 150l-11-10m14 23h-17m16 9-9 10m31-32 11-10m-14 23h17m-16 9 9 10" />
        <ellipse cx="299" cy="161" rx="15" ry="19" />
        <path d="M299 158v19M286 155h26" />
        <circle cx="299" cy="143" r="8" />
      </g>
    );
  }
  if (index === 1) {
    return (
      <g className="fish" fill="#61e5da">
        <path d="M258 145Q284 109 311 144L332 126V164L311 150Q284 181 258 145Z" />
        <circle cx="275" cy="143" r="3" />
        <path fill="none" d="M292 133q-9 13 0 24" />
      </g>
    );
  }
  if (index === 2) {
    return (
      <g className="pop" stroke="#dfd6ff" strokeWidth="4">
        <path d="M68 147h-22m30-15-14-13m14 42-14 13m230-27h22m-30-15 14-13m-14 42 14 13" />
      </g>
    );
  }
  if (index === 3) {
    return (
      <g className="pop" fill="#edba67" strokeWidth="2">
        <path d="M270 187l6-9 6 10zm19-12 7-10 6 13zm-2 24 8-8 4 13z" />
      </g>
    );
  }
  if (index === 4) {
    return (
      <g className="foxKey" fill="#ffd25a">
        <circle cx="294" cy="142" r="15" fill="none" stroke="#ffd25a" strokeWidth="6" />
        <path stroke="#ffd25a" strokeWidth="7" d="M294 157v38m0-12h14m-14-11h11" />
      </g>
    );
  }
  return (
    <g className="cipherOrbit" fill="#70dcff" stroke="#70dcff" strokeWidth="2">
      <circle cx="62" cy="128" r="5" />
      <circle cx="304" cy="128" r="5" />
      <path fill="none" d="M54 190h16m220 0h16" />
    </g>
  );
}

function CharacterScene({ index, burstKey }: { index: number; burstKey: number }) {
  const slide = SLIDES[index];
  return (
    <svg
      key={`mascot-${index}-${burstKey}`}
      className={`hf-mascot ${
        burstKey > 0 ? 'hd-mascot-burst' : 'hf-mascot-swap'
      } w-full max-w-[390px] lg:max-w-[440px] xl:max-w-[470px] h-auto select-none cursor-pointer`}
      aria-hidden="true"
      viewBox="0 0 360 360"
      fill="black"
      stroke="none"
    >
      <defs>
        <linearGradient id={`hfHood${index}`} x2=".9" y2="1">
          <stop stopColor={index === 4 ? '#c74c1d' : index === 5 ? '#3a4269' : '#57576f'} />
          <stop offset="1" stopColor="#1b1929" />
        </linearGradient>
        <linearGradient id="hfHood0" x2=".9" y2="1">
          <stop stopColor="#57576f" />
          <stop offset="1" stopColor="#1b1929" />
        </linearGradient>
      </defs>

      <ellipse cx="180" cy="330" rx="133" ry="12" fill="#060609" />
      <circle cx="180" cy="184" r="143" fill={slide.tint} opacity=".09" />
      <circle
        cx="180"
        cy="184"
        r="151"
        stroke={slide.tint}
        strokeOpacity=".3"
        strokeDasharray="2 9"
        fill="none"
      />

      <g
        stroke="#090914"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          stroke={slide.tint}
          strokeWidth="3"
          d="M38 183h16m-8-8v16m261-96h14m-7-7v14M40 219h5"
        />

        {(index === 1 || index === 4) && (
          <g className="tail">
            <path
              stroke="#100d16"
              strokeWidth="30"
              fill="none"
              d="M271 292Q334 297 320 235"
            />
            <path
              stroke={index === 4 ? '#d9531e' : '#eb8636'}
              strokeWidth="20"
              fill="none"
              d="M271 292Q334 297 320 235"
            />
          </g>
        )}

        <g className={index === 2 ? 'float' : 'reader'}>
          {index !== 2 && (
            <path
              fill={`url(#hfHood${index})`}
              d="M42 273Q38 219 118 193H241Q322 209 318 273Q309 320 180 319Q51 320 42 273Z"
            />
          )}

          <g className="readerHead">
            <CharacterHead index={index} />
          </g>

          <CharacterProp index={index} />

          {/* Open Book with Animated Turning Leaf */}
          <g>
            <path
              fill="#e6d9bc"
              d="M77 217L87 198Q144 204 180 231Q216 204 273 198L283 217L180 276Z"
            />
            <path
              fill="#fff6df"
              d="M77 217L79 207Q139 210 180 235Q221 210 281 207L283 217L180 276Z"
            />
            <g className="leaf">
              <path
                fill="#fff7e9"
                strokeWidth="2"
                d="M180 241Q154 195 106 181L106 238L180 268Z"
              />
            </g>
            <path
              fill={slide.tint}
              d="M68 214L180 239L292 214V304L180 331L68 304Z"
            />
            <path
              fill="#090716"
              opacity=".23"
              stroke="none"
              d="M68 214L180 239V331L68 304Z"
            />
            <path strokeWidth="3" opacity=".7" d="M175 240v87m10-87v85" />
            <path
              stroke="#fff5df"
              fill="none"
              strokeWidth="4"
              d="M109 266v-9a11 11 0 0 1 22 0v9m-17 12v3"
            />
            <rect
              x="102"
              y="265"
              width="36"
              height="25"
              rx="5"
              fill="#fff5df"
              stroke="none"
            />
            <path d="M120 274v7" />
            <g
              transform="translate(234 268) skewY(-13)"
              stroke="none"
              textAnchor="middle"
              fill="#fff9e9"
              fontFamily="Plus Jakarta Sans, Arial, sans-serif"
              fontWeight="900"
            >
              <text fontSize={slide.bookLine1.length > 5 ? 16 : 19}>
                {slide.bookLine1}
              </text>
              <text
                y="18"
                fontSize={
                  slide.bookLine2.length > 7
                    ? 11
                    : slide.bookLine2.length > 5
                    ? 13
                    : 18
                }
              >
                {slide.bookLine2}
              </text>
            </g>
            <path
              fill="#ffda67"
              d="M144 326v-20l15 3v23l-8-7Z"
              strokeWidth="2"
            />
            <g fill={slide.paw}>
              <rect
                x="53"
                y="245"
                width="40"
                height="44"
                rx="18"
                transform="rotate(13 73 267)"
              />
              <rect
                x="267"
                y="245"
                width="40"
                height="44"
                rx="18"
                transform="rotate(-13 287 267)"
              />
              <path
                strokeWidth="3"
                d="M79 261l13 3m-15 8 12 3m192-14-13 3m15 8-12 3"
              />
            </g>
          </g>
        </g>

        {/* Animated Speech Bubble */}
        <g className="pop">
          <path
            fill="#fff4dc"
            d="M28 53Q28 32 51 32H84Q104 32 104 54V68Q104 85 84 85L86 100L67 85H50Q28 85 28 65Z"
          />
          <text
            x="66"
            y="68"
            textAnchor="middle"
            fontFamily="Plus Jakarta Sans, Arial, sans-serif"
            fontWeight="900"
            fontSize={slide.bubble.length > 4 ? 14 : slide.bubble.length > 3 ? 17 : 24}
            stroke="none"
            fill="#251523"
          >
            {slide.bubble}
          </text>
        </g>
      </g>
    </svg>
  );
}

export function Hero({ totalBooks, onNavigate }: HeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = SLIDES[activeIndex];

  return (
    <section
      className={`relative pt-5 sm:pt-8 pb-6 sm:pb-8 ${
        paused ? 'hf-hero-paused' : ''
      }`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left text column */}
        <div className="lg:col-span-6 xl:col-span-6 relative z-10">
          <div className="flex items-center gap-3 text-[13px] sm:text-[14px] font-semibold text-[#bdbdc3] mb-3 tabular-nums">
            <span className="inline-block w-5 h-[3px] bg-[#d01024]" aria-hidden="true" />
            <span>Cybersecurity drawer · {totalBooks.toLocaleString()} books</span>
          </div>

          <h1
            className="text-[40px] sm:text-[54px] lg:text-[62px] font-extrabold leading-[0.98] tracking-[-0.04em] text-[#faf9f6] mb-4"
            style={{ textWrap: 'balance' }}
          >
            <BrandName />
          </h1>

          {/* Rotating feature headline */}
          <div key={activeIndex} className="min-h-[76px] sm:min-h-[84px] hf-fade-slide-in">
            <h2 className="text-[22px] sm:text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#faf9f6] mb-1">
              {current.title}
            </h2>
            <p className="text-[15px] sm:text-[17px] text-[#cccbd0] max-w-xl">
              {current.subtitle}
            </p>
          </div>

          {/* 6-character switcher strip */}
          <div
            className="flex flex-wrap items-center gap-2 my-5"
            role="tablist"
            aria-label="Animated library characters"
          >
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.title}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Show ${slide.mascotName}: ${slide.title}`}
                onClick={() => {
                  setActiveIndex(idx);
                  setBurstKey((b) => b + 1);
                }}
                className="py-1.5 group focus-visible:outline-2 focus-visible:outline-[#ff6573]"
              >
                <span className="relative block h-[4px] w-9 sm:w-11 bg-[#36363c] group-hover:bg-[#5c5c66] overflow-hidden transition-colors duration-200 rounded-xs">
                  {idx === activeIndex && (
                    <span
                      key={`bar-${activeIndex}-${paused ? 'p' : 'r'}`}
                      className={`absolute inset-0 bg-[#fa2139] ${
                        paused ? '' : 'hf-progress-fill'
                      }`}
                    />
                  )}
                </span>
              </button>
            ))}
            <span className="ml-2 text-xs font-medium text-[#8e8e98] whitespace-nowrap">
              {current.mascotName}
            </span>
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'browse' })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#faf9f6] text-[#111113] font-bold text-sm hover:bg-white transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Browse catalog</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(current.action)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#232325] text-[#faf9f6] font-semibold text-sm hover:bg-[#2f2f34] transition-colors whitespace-nowrap shrink-0"
            >
              <GitBranch className="w-4 h-4" aria-hidden="true" />
              <span>Open {current.title.toLowerCase()}</span>
            </button>
          </div>
        </div>

        {/* Right Interactive Character Stage */}
        <div
          className="lg:col-span-6 xl:col-span-6 flex flex-col items-center justify-center relative py-2"
          style={{
            background:
              'radial-gradient(ellipse closest-side, rgba(160, 20, 42, 0.36), rgba(14, 14, 16, 0) 78%)',
          }}
        >
          <button
            type="button"
            onClick={() => setBurstKey((b) => b + 1)}
            aria-label={`Animate ${current.mascotName}`}
            className="focus-visible:outline-2 focus-visible:outline-[#ff6573] rounded-full"
          >
            <CharacterScene index={activeIndex} burstKey={burstKey} />
          </button>
        </div>
      </div>
    </section>
  );
}
