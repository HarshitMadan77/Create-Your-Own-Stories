// Fixed seed keeps the illustration identical across renders.
function scatter(count, draw) {
    let seed = 37
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
    return Array.from({length: count}, (_, i) => draw(i, random))
}

function Tower({x, y, scale = 1}) {
    return <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <path fill="#19334a" d="M-21 0H21V210H-21Z"/>
        <path fill="#305069" d="M0 0H21V210H0Z"/>
        <path fill="#11273e" d="M-29 4Q-12-11 0-96Q12-11 29 4Z"/>
        <path fill="#a05039" d="M0-95v-22q22 8 39 1l-39 13"/>
        <path stroke="#182539" d="M0-84v-36"/>
        {[20,58,96,134].map(y => <path key={y} fill="#ffd58c" d={`M-11 ${y}q3-9 6 0v12h-6z m18 0q3-9 6 0v12h-6z`}/>)}
    </g>
}

export default function Landscape() {
    return <svg className="scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
            <linearGradient id="sky" x2="0" y2="1">
                <stop stopColor="#08172c"/><stop offset=".34" stopColor="#345778"/>
                <stop offset=".56" stopColor="#db9580"/><stop offset=".68" stopColor="#ffcd90"/>
                <stop offset="1" stopColor="#193953"/>
            </linearGradient>
            <linearGradient id="water" x2="0" y2="1"><stop stopColor="#d29680"/><stop offset="1" stopColor="#173753"/></linearGradient><radialGradient id="glow">
                <stop stopColor="#fff3bc" stopOpacity=".85"/><stop offset="1" stopColor="#ffba75" stopOpacity="0"/>
            </radialGradient>
            <path id="pine" d="M0 0L-9 31-4 28-16 49-8 45-21 66-11 62-27 86-3 80-3 100H3V80L27 86 12 61 21 66 9 45 16 49 5 27 9 31Z"/>
            <path id="spark" d="M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8" fill="#fff2ce"/>
        </defs>
        <rect width="1440" height="900" fill="url(#sky)"/>
        {scatter(235,(i,r) => <circle key={i} cx={r()*1440} cy={r()*430} r={r()*1.6} fill="white" opacity={r()}/>)}
        {scatter(16,(i,r) => <use key={i} href="#spark" x={r()*1440} y={r()*345}/>)}
        <circle cx="1120" cy="385" r="354" fill="url(#glow)"/>
        <circle cx="1120" cy="385" r="144" fill="#ffebc1"/>
        <path fill="#efb798" opacity=".75" d="M740 394l176-14 20-7 42 2 32 9 114 10zM1160 433l110-12 59-20 111-7v39z"/>
        <path fill="#866d79" d="M550 680L802 457 850 479 919 418 948 455 998 482 1308 465 1390 355 1440 410V700Z"/>
        <path fill="#495974" d="M620 660L819 501 874 539 940 495 1040 564 1254 498 1313 480 1440 379V700Z"/>
        <path fill="#284458" d="M660 670L880 560 940 600 1320 532 1440 450V700Z"/>
        <rect y="665" width="1440" height="235" fill="url(#water)"/>
        {scatter(120,(i,r) => <rect key={i} x={820+r()*510} y={666+r()*210} width={r()*108} height="2" fill="#ffdbab" opacity={r()*.48}/>)}
        <Tower x={1157} y={367} scale={.85}/>
        <Tower x={1104} y={325} scale={1.1}/>
        <Tower x={1061} y={404} scale={.8}/>
        <path fill="#142c41" d="M1030 540V440H1080L1110 385H1160L1185 440H1220V540Z"/>
        <Tower x={1190} y={436} scale={.61}/>
        <Tower x={1034} y={466} scale={.5}/>
        <Tower x={1132} y={441} scale={.62}/>
        <path fill="#10273a" d="M800 666L926 620 982 545 1043 506 1150 493 1230 508 1280 578 1440 614V666Z"/>
        <path fill="#c48c66" d="M1130 508Q1020 541 1120 568T1030 640Q1190 587 1104 561T1130 508"/>
        {[1,-1].map(side => <g key={side} fill="#081d2c" transform={side===1 ? "" : "translate(1440 0) scale(-1 1)"}>
            <path d="M0 520L650 731 1020 900H0Z" transform={side===1 ? "" : "scale(.31 1)"}/>
            {scatter(85,(i,r) => {
                const x = r()*(side===1?980:310)
                const t = x/(side===1?980:310)
                const h = 30+r()*320*(1-t)
                return <use key={i} href="#pine" transform={`translate(${x} ${560+t*370-h}) scale(${h/100})`}/>
            })}
        </g>)}
        {scatter(35,(i,r) => <circle key={i} cx={790+r()*650} cy={680+r()*220} r={r()*2.5} fill="#ffcf7a" opacity={r()}/>)}
    </svg>
}

