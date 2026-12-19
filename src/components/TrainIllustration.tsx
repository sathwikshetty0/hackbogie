const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export default function Train() {
  return (
    <svg className="nightExpress" viewBox="0 0 1680 162" aria-hidden="true">
      <defs>
        <linearGradient id="bodyPaint" x2="0" y2="1">
          <stop stopColor="#3872a2" />
          <stop offset=".14" stopColor="#225385" />
          <stop offset=".76" stopColor="#0b325a" />
          <stop offset="1" stopColor="#06172e" />
        </linearGradient>
        <linearGradient id="cabPaint" x2="0" y2="1">
          <stop stopColor="#fff6d3" />
          <stop offset=".55" stopColor="#dbbb83" />
          <stop offset="1" stopColor="#9b7049" />
        </linearGradient>
        <linearGradient id="beam">
          <stop stopColor="#fff1ab" stopOpacity=".88" />
          <stop offset="1" stopColor="#ffe192" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="lamp">
          <stop stopColor="#ffffee" />
          <stop offset=".1" stopColor="#ffef9e" />
          <stop offset=".3" stopColor="#ffaf35" stopOpacity=".46" />
          <stop offset="1" stopColor="#ff9735" stopOpacity="0" />
        </radialGradient>
        <g id="wheelset">
          {[0, 38].map((x) => (
            <g key={x}>
              <circle
                cx={x}
                r="12"
                fill="#030a17"
                stroke="#576276"
                strokeWidth="2"
              />
              <circle cx={x} r="4" fill="#53606e" />
            </g>
          ))}
          <path
            d="M-9 -9H47V1H-9Z"
            fill="#15202c"
            stroke="#020b13"
            strokeWidth="3"
          />
          <path
            d="M5 -6H32"
            stroke="#65727a"
            strokeDasharray="2 2"
            strokeWidth="6"
          />
        </g>
        <g id="car">
          <rect x="-4" y="70" width="356" height="56" fill="#09121e" />
          <path
            d="M0 60 Q0 48 13 48H331Q344 48 344 60"
            fill="#647583"
            stroke="#cdb68b"
            strokeWidth="2"
          />
          <rect y="59" width="344" height="68" fill="url(#bodyPaint)" />
          <rect y="77" width="344" height="28" fill="#76a5bb" />
          <path d="M0 122H344M0 63H344" stroke="#6290a3" opacity=".6" />
          {range(11).map((i) => (
            <g key={i} transform={`translate(${37 + i * 25} 80)`}>
              <rect
                width="20"
                height="21"
                rx="3"
                fill={
                  ["#ffd380", "#a36229", "#ffba4a", "#304861", "#ffeeb2"][i % 5]
                }
                stroke="#07192f"
                strokeWidth="2"
              />
              <path d="M1 6H19M1 11H19M1 16H19" stroke="#1e2528" />
              {i % 3 === 1 && (
                <path
                  d="M3 20Q4 11 10 12Q16 11 17 20M7 10a3 4 0 1 0 6 0a3 4 0 1 0 -6 0"
                  fill="#342a29"
                />
              )}
            </g>
          ))}
          {[7, 313].map((x) => (
            <g key={x} transform={`translate(${x} 66)`}>
              <rect width="24" height="60" fill="#102e51" stroke="#04172e" />
              <rect x="6" y="8" width="12" height="19" rx="2" fill="#eda843" />
              <path
                d="M1 8V56M23 8V56M3 64H22M3 69H22"
                stroke="#9ba7ac"
                strokeWidth="2"
              />
            </g>
          ))}
          <use href="#wheelset" x="53" y="137" />
          <use href="#wheelset" x="253" y="137" />
          <path d="M117 127H235V142H117Z" fill="#041326" />
          <rect x="145" y="66" width="54" height="7" fill="#ffc253" />
          <path
            stroke="#69441d"
            strokeDasharray="3 1"
            strokeWidth="3"
            d="M150 69h44"
          />
        </g>
      </defs>
      {range(3).map((i) => (
        <use href="#car" key={i} x={i * 351} />
      ))}
      <g transform="translate(1053 0)">
        <path
          d="M50 46H260M70 43L106 26L70 11H110M232 43L195 26L232 11H193"
          stroke="#071324"
          fill="none"
          strokeWidth="4"
        />
        <path d="M44 43H267V54H44Z" fill="#263448" />
        <path
          d="M4 55Q8 48 22 48H292L314 80V124H0Z"
          fill="url(#cabPaint)"
          stroke="#16273a"
          strokeWidth="3"
        />
        <path d="M1 86H314V99H1Z" fill="#bd3d20" />
        <path d="M4 119H319V134H308L314 148H290L281 133H1Z" fill="#0b1624" />
        <path
          d="M9 61H33V81H8ZM254 62H274V81H254ZM281 60H297L309 80H281Z"
          fill="#142538"
          stroke="#8c6943"
          strokeWidth="2"
        />
        <path d="M285 63H295L302 77H285Z" fill="#ffcb6a" />
        <path d="M50 60H234V82H50Z" fill="#213043" />
        <path
          d="M52 71H233"
          strokeDasharray="2 4"
          stroke="#63707a"
          strokeWidth="18"
        />
        <path d="M245 57V116H277V57Z" stroke="#473b36" fill="none" />
        <text
          x="153"
          y="113"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill="#192434"
          letterSpacing="3"
        >
          HACK BOGIE
        </text>
        {[28, 133, 231].map((x) => (
          <use key={x} href="#wheelset" x={x} y="137" />
        ))}
        <path d="M310 83L618 24V148L310 91Z" fill="url(#beam)" />
        <circle cx="313" cy="87" r="60" fill="url(#lamp)" />
        <circle cx="313" cy="87" r="6" fill="#fffcea" />
      </g>
    </svg>
  );
}
