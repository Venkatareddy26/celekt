import { useEffect, useLayoutEffect, useState } from 'react'
import {
  House, Video, Users, UsersRound, Clock, Target, Store, Grid2x2Plus, ChartColumnBig, Bell, User,
  Settings, ChevronDown, CalendarDays, Camera, Pause, VolumeX, LogOut, Handshake,
  ChartColumn, ChartNoAxesColumn, MapPin, Hourglass, Filter, ClipboardList, Layers, Crown, Plus,
  ArrowUp, ArrowDown, ArrowRight, Menu,
} from 'lucide-react'

/* ---------- theme (sampled from the reference design) ---------- */
const T = {
  teal: '#0d9488', tealD: '#065f5b', mint: '#7fd5cb', orange: '#f59e0b',
  red: '#e11d48', purple: '#7c3aed', green: '#16a34a', gray: '#b9c3c8', pink: '#ef6aa0',
}

/* ---------- hooks ---------- */
// Laptop/desktop on every screen: scale the whole dashboard to fill the
// window exactly (no scroll, no tablet layout), whatever the display size
// or Windows display scaling.
function useFitToScreen() {
  useLayoutEffect(() => {
    const apply = () => {
      const w = window.innerWidth, h = window.innerHeight
      const fit = w >= 1200 && h >= 650
      const z = fit ? Math.max(0.35, Math.min(1, w / 1536, h / 1024)) : 1
      const root = document.documentElement
      root.style.zoom = z === 1 ? '' : String(z)
      root.style.setProperty('--fit-h', `${h / z}px`)
      root.style.setProperty('--fit-w', '1536px')
      root.classList.toggle('fit', fit)
    }
    apply()
    // Re-check once the window has settled: some browsers report a provisional size at startup.
    const raf = requestAnimationFrame(apply)
    const late = setTimeout(apply, 300)
    window.addEventListener('resize', apply)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(late)
      window.removeEventListener('resize', apply)
    }
  }, [])
}

/* ---------- small pieces ---------- */
// Three-person group icon from the reference (lucide has no 3-person variant), drawn in lucide's style.
const UsersThree = ({ size = 24, strokeWidth = 2, color = 'currentColor', className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth}
    strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <circle cx="12" cy="7.5" r="3" />
    <path d="M6.5 19.5v-1a5.5 5.5 0 0 1 11 0v1" />
    <circle cx="5" cy="9.5" r="2.2" />
    <path d="M1.5 18.5V18a3.5 3.5 0 0 1 4-3.5" />
    <circle cx="19" cy="9.5" r="2.2" />
    <path d="M22.5 18.5V18a3.5 3.5 0 0 0-4-3.5" />
  </svg>
)
const Up = ({ children }) => <span className="up"><ArrowUp size={14} strokeWidth={3} />{children}</span>
const Down = ({ children }) => <span className="dn"><ArrowDown size={14} strokeWidth={3} />{children}</span>
// Spec: a shorter stay is shown as a green down arrow on the KPI card.
const GoodDown = ({ children }) => <span className="up"><ArrowDown size={14} strokeWidth={3} />{children}</span>
const More = () => <a className="more">View All <ArrowRight size={14} strokeWidth={2.5} /></a>

function Card({ icon: Icon, title, sub, extra, className = '', children }) {
  return (
    <section className={`card ${className}`}>
      <h3>
        <Icon className="ic" size={20} strokeWidth={2.2} />
        {title}{sub && <span className="sub">{sub}</span>}
        {extra}
      </h3>
      <div className="body">{children}</div>
    </section>
  )
}

function Donut({ segs, bg, width = 16, children }) {
  const r = 50 - width / 2 - 2
  const C = 2 * Math.PI * r
  let acc = 0
  return (
    <div className="donut">
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke={bg} strokeWidth={width} />
        {segs.map(([color, p]) => {
          const el = (
            <circle key={color} cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth={width}
              strokeDasharray={`${C * p} ${C}`} strokeDashoffset={-acc * C} transform="rotate(-90 50 50)" />
          )
          acc += p
          return el
        })}
      </svg>
      <div className="mid">{children}</div>
    </div>
  )
}

/* ---------- sidebar & header ---------- */
const NAV = [
  [House, 'Overview'], [Video, 'Live & Floor', 'chev'], [Users, 'Footfall'], [Clock, 'Stay & Bounce'],
  [Target, 'Conversion'], [UsersThree, 'Audience'], [Store, 'Store Hours'], [Grid2x2Plus, 'Zone Analytics'],
  [ChartColumnBig, 'Reports', 'chev'], [Bell, 'Alerts', 'badge'], [User, 'Access Roles'], [Settings, 'Settings'],
]

function Sidebar({ open, active, onSelect, onClose }) {
  return (
    <aside className={open ? 'open' : ''}>
      <svg className="side-waves" viewBox="0 0 200 400" preserveAspectRatio="none" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map(i => (
          <path key={i} d={`M0 ${60 + i * 52} C55 ${10 + i * 52} 130 ${130 + i * 52} 200 ${50 + i * 52} V400 H0Z`}
            fill="#fff" opacity={0.035 + i * 0.012} />
        ))}
      </svg>
      <div className="brand">
        <img src="/celekt-mark.png" alt="Celekt logo" />
        <div><b>Celekt</b><small>Store Analytics</small></div>
        <span className="ver">v3.0</span>
      </div>
      <nav>
        {NAV.map(([Icon, label, extra]) => (
          <button type="button" key={label} className={active === label ? 'on' : ''} aria-current={active === label ? 'page' : undefined}
            onClick={() => { onSelect(label); onClose() }}>
            <Icon size={20} strokeWidth={2} />
            {label}
            {extra === 'chev' && <ChevronDown size={18} className="chev" />}
            {extra === 'badge' && <span className="badge">3</span>}
          </button>
        ))}
      </nav>
      <hr className="side-div" />
      <div className="multi">
        <svg viewBox="0 0 48 40" width="46" height="38" aria-hidden="true">
          <path d="M5 15 9 3h30l4 12a5.5 5.5 0 0 1-11 0 5.5 5.5 0 0 1-8 1 5.5 5.5 0 0 1-8-1 5.5 5.5 0 0 1-11 0Z" fill="#ffd23e" />
          <path d="M11 4h5l-1 10a5.5 5.5 0 0 1-5-2ZM23 4h5l0 11a5.5 5.5 0 0 1-6-1ZM34 4h5l3 9a5.5 5.5 0 0 1-5 2Z" fill="#f59e0b" />
          <rect x="7" y="20" width="34" height="18" rx="2" fill="#fff" />
          <rect x="19" y="25" width="10" height="13" rx="1" fill="#065f5b" />
        </svg>
        <h4>Multi-Store Analytics</h4>
        <p>Monitor and analyze all your stores from one place.</p>
        <button><Plus size={17} strokeWidth={3} /> Add Store</button>
      </div>
      <div className="admin"><i>A</i>Admin<ChevronDown size={18} className="chev" /></div>
    </aside>
  )
}

function Header({ onMenu, title = 'Store Overview', description = 'Real-time footfall, customer behaviour, and store performance insights.' }) {
  const [range, setRange] = useState('Today')
  return (
    <header>
      <button className="menu-btn" aria-label="Open menu" onClick={onMenu}><Menu size={22} /></button>
      <div className="hl">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="sel"><Store size={19} color={T.teal} />Celekt 1 - Mathapur<ChevronDown size={17} className="chev" /></div>
      <div className="sel"><Video size={19} color={T.teal} />All Cameras<ChevronDown size={17} className="chev" /></div>
      <div className="seg">
        {['Today', 'Yesterday', 'Last 7 Days', 'Last 30 Days', 'Custom'].map(r => (
          <button key={r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{r}</button>
        ))}
      </div>
      <button className="sel icon-btn" aria-label="Pick dates"><CalendarDays size={19} color={T.teal} /></button>
    </header>
  )
}

/* ---------- KPI row ---------- */
const spark = (color, d) => (
  <svg className="sp" viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true">
    <path d={d} fill="none" stroke={color} strokeWidth="2.5" />
  </svg>
)

function Kpis() {
  const items = [
    ['k1', UsersThree, 'Walk-In', '9,842', <><Up>+12.5%</Up>vs yesterday</>, spark(T.teal, 'M0 22 C25 26 40 12 65 15 S105 26 135 20 S175 10 200 13')],
    ['k2', LogOut, 'Walk-Out', '9,438', <><Down>-11.1%</Down>vs yesterday</>, spark(T.orange, 'M0 14 C30 10 50 25 80 21 S120 9 150 18 S185 22 200 15')],
    ['k3', User, 'Inside Now', '404', <><span className="dot" />Live count</>],
    ['k4', UsersThree, 'Groups', '1,248', <><User size={15} />IN: <b>9</b><span className="gap" />OUT: <b>4</b></>],
    ['k5', Target, 'Conversion', '44.4%', <><Up>+5.6 pp</Up>vs yesterday</>],
    ['k6', Clock, 'Avg. Stay Time', '10m 24s', <><GoodDown>-1m 12s</GoodDown>vs yesterday</>],
  ]
  return (
    <div className="row kpis">
      {items.map(([cls, Icon, label, value, delta, sp]) => (
        <div key={label} className={`kpi ${cls}`}>
          <div className="top">
            <div className="ico"><Icon size={26} strokeWidth={2} /></div>
            <div><div className="l">{label}</div><div className="v">{value}</div></div>
          </div>
          <div className="d">{delta}</div>
          {sp}
        </div>
      ))}
    </div>
  )
}

/* ---------- row 2 ---------- */
// Illustrated store interior standing in for the live camera feed.
function CamScene({ v = 0 }) {
  const src = v === 0 ? '/store-camera.png' : `/store-camera-thumb-${v}.png`
  return <img className={"scene scene-" + v} src={src} alt={v === 0 ? 'Retail store camera view' : `Camera ${v + 1} thumbnail`} />
}

function Cameras() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <Card icon={Camera} title="Live Cameras (4)" extra={<span className="live"><i />Live</span>}>
      <div className="cams">
        <div className="cam reference-camera">
          <CamScene v={0} />
          <span className="ts">CAM-01 <span className="sepr">|</span> Dec 23, 2026 &nbsp; {now.toLocaleTimeString('en-GB')}</span>
          <div className="ctl">
            <span><Pause size={14} fill="#fff" /></span><span><Camera size={14} /></span><span><VolumeX size={14} /></span>
          </div>
          <div className="camsel">CAM-01 <ChevronDown size={14} /></div>
        </div>
        <div className="thumbs">
          {[1, 2, 3].map(v => (
            <div key={v} className="cam reference-camera">
              <CamScene v={v} />
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}

function Status() {
  const r = 78, C = 2 * Math.PI * r, sweep = 0.75
  return (
    <Card icon={ClipboardList} title="Real-time Store Status">
      <div className="status">
        <div className="gauge">
          <svg viewBox="0 0 200 200">
            <circle cx="100" cy="100" r={r} fill="none" stroke="#e3ebeb" strokeWidth="18" strokeLinecap="round"
              strokeDasharray={`${C * sweep} ${C}`} transform="rotate(135 100 100)" />
            <circle cx="100" cy="100" r={r} fill="none" stroke="#0d9488" strokeWidth="18" strokeLinecap="round"
              strokeDasharray={`${C * sweep * 0.505} ${C}`} transform="rotate(135 100 100)" />
          </svg>
          <div className="c">
            <UsersThree size={26} color={T.teal} strokeWidth={2.2} />
            <b>404</b><span>Inside Now</span><small>(Capacity: 800)</small>
          </div>
        </div>
        <div className="srows">
          <div className="srow"><UsersRound size={19} /><div className="lab">Store Occupancy<div className="bar"><i style={{ width: '50.5%' }} /></div></div><b>50.5%</b></div>
          <div className="srow"><User size={19} /><div className="lab">Available Capacity</div><b>396</b></div>
          <div className="srow"><Layers size={19} /><div className="lab">Active Zones</div><b>4 / 4</b></div>
          <div className="srow"><Video size={19} /><div className="lab">Cameras Online</div><b>4 / 4</b></div>
        </div>
      </div>
    </Card>
  )
}

function Alerts() {
  const list = [
    ['#ffe9c7', '#e88a00', UsersThree, 'High Footfall', '70% higher than average (10 AM – 11 AM)', '5 min ago'],
    ['#dcebfb', '#2b6cc4', Clock, 'Long Stay Customers', '28 customers stayed > 30 mins', '12 min ago'],
    ['#e6ddf8', T.purple, UsersThree, 'Crowd Build-up', 'Zone 2 footfall increased by 60%', '18 min ago'],
  ]
  return (
    <Card icon={Handshake} title="Alerts & Insights" extra={<More />}>
      <div className="alerts">
        {list.map(([bg, fg, Icon, t, s, time]) => (
          <div key={t} className="al">
            <div className="i" style={{ background: bg, color: fg }}><Icon size={20} strokeWidth={2.2} /></div>
            <div className="t"><b>{t}</b><small>{s}</small></div>
            <time>{time}</time>
          </div>
        ))}
      </div>
    </Card>
  )
}

/* ---------- row 3 ---------- */
const HOURS = ['10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM', '8 PM']
const WALK_IN = [1.2, 3.2, 5.8, 9.6, 6.6, 3.4, 2.5, 3.1, 2.4, 2.2, 1.9]  // peak 1 PM, small bump 5 PM
const WALK_OUT = [0.9, 1.9, 3.4, 5.9, 4.7, 3.2, 2.3, 2.7, 2.2, 2.0, 1.9]

function Trend() {
  const [hov, setHov] = useState(null)
  // Plot in a 100x100 box stretched to the card, so it always fits whatever the screen or zoom.
  const n = HOURS.length
  const x = i => (i / (n - 1)) * 100
  const y = v => 100 * (1 - v / 10)
  const line = d => d.map((v, i) => {
    if (!i) return `M${x(i)} ${y(v)}`
    const cx = (x(i - 1) + x(i)) / 2
    return `C${cx} ${y(d[i - 1])} ${cx} ${y(v)} ${x(i)} ${y(v)}`
  }).join('')
  const area = d => `${line(d)} L100 100 L0 100Z`
  return (
    <Card icon={ChartColumn} title="Footfall Trend"
      extra={<span className="leg"><span><i style={{ background: T.teal }} />Walk-In</span><span><i style={{ background: T.orange }} />Walk-Out</span></span>}>
      <div className="trend">
        <div className="yax">{[10, 8, 6, 4, 2, 0].map(v => <span key={v}>{v ? `${v}K` : 0}</span>)}</div>
        <div className="plot" onMouseLeave={() => setHov(null)}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={T.teal} stopOpacity=".28" /><stop offset="1" stopColor={T.teal} stopOpacity="0" /></linearGradient>
              <linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={T.orange} stopOpacity=".28" /><stop offset="1" stopColor={T.orange} stopOpacity="0" /></linearGradient>
            </defs>
            <path d={area(WALK_IN)} fill="url(#ga)" />
            <path d={area(WALK_OUT)} fill="url(#gb)" />
            <path d={line(WALK_IN)} fill="none" stroke={T.teal} strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
            <path d={line(WALK_OUT)} fill="none" stroke={T.orange} strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
            {hov !== null && <line x1={x(hov)} x2={x(hov)} y1="0" y2="100" stroke="#9fb4b6" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />}
            {HOURS.map((t, i) => (
              <rect key={t} x={x(i) - 50 / (n - 1)} y="0" width={100 / (n - 1)} height="100" fill="transparent" onMouseEnter={() => setHov(i)} />
            ))}
          </svg>
          {hov !== null && (
            <>
              <i className="pt" style={{ left: `${x(hov)}%`, top: `${y(WALK_IN[hov])}%`, background: T.teal }} />
              <i className="pt" style={{ left: `${x(hov)}%`, top: `${y(WALK_OUT[hov])}%`, background: T.orange }} />
              <div className={`tip ${hov > 6 ? 'flip' : ''}`} style={{ left: `${x(hov)}%` }}>
                <b>{HOURS[hov]}</b>
                <span style={{ color: '#7fe0d8' }}>Walk-In: {Math.round(WALK_IN[hov] * 1000).toLocaleString()}</span>
                <span style={{ color: '#ffc86b' }}>Walk-Out: {Math.round(WALK_OUT[hov] * 1000).toLocaleString()}</span>
              </div>
            </>
          )}
        </div>
        <div className="xax">{HOURS.map(t => <span key={t}>{t}</span>)}</div>
      </div>
    </Card>
  )
}

const HEAT_HOURS = ['10a', '11a', '12p', '1p', '2p', '3p', '4p', '5p', '6p', '7p', '8p']
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`
const heatColor = v => (v < 0.5 ? mix([225, 246, 242], [115, 205, 194], v / 0.5) : mix([115, 205, 194], [10, 94, 90], (v - 0.5) / 0.5))
const HEAT_VALUES = [
  [0.24, 0.35, 0.48, 0.70, 0.58, 0.42, 0.34, 0.47, 0.66, 0.48, 0.31],
  [0.20, 0.32, 0.44, 0.62, 0.54, 0.38, 0.31, 0.42, 0.58, 0.46, 0.29],
  [0.28, 0.40, 0.55, 0.78, 0.61, 0.45, 0.38, 0.53, 0.73, 0.52, 0.34],
  [0.30, 0.43, 0.58, 0.82, 0.65, 0.48, 0.40, 0.56, 0.78, 0.55, 0.36],
  [0.34, 0.50, 0.66, 0.98, 0.72, 0.56, 0.48, 0.70, 0.96, 0.68, 0.42],
  [0.36, 0.54, 0.72, 0.95, 0.76, 0.60, 0.52, 0.74, 0.98, 0.72, 0.44],
  [0.27, 0.39, 0.52, 0.72, 0.60, 0.44, 0.36, 0.52, 0.70, 0.51, 0.33],
]

function Heatmap() {
  return (
    <Card icon={CalendarDays} title="Hourly Footfall Heatmap">
      <div className="heat">
        <div />
        {HEAT_HOURS.map(hh => <div key={hh} className="hh">{hh}</div>)}
        {DAYS.map((d, r) => [
          <div key={d} className="dd">{d}</div>,
          ...HEAT_HOURS.map((hh, c) => {
            const v = HEAT_VALUES[r][c]
            return <div key={d + hh} className="cell" style={{ background: heatColor(v) }} title={`${d} ${hh}: ${Math.round(v * 1000)} visitors`} />
          }),
        ])}
      </div>
      <div className="hscale">Low<i />High</div>
    </Card>
  )
}

function Zones() {
  const zones = [['Zone 1 – Entrance', 3420, 35], ['Zone 2 – Mobiles', 2355, 24], ['Zone 3 – Accessories', 1697, 17], ['Zone 4 – Service', 1384, 14], ['Others', 984, 10]]
  return (
    <Card icon={MapPin} title="Zone-wise Footfall">
      <div className="zones">
        {zones.map(([name, v, p]) => (
          <div key={name} className="zrow">
            <span className="zn">{name}</span>
            <div className="zb"><i style={{ width: `${(v / 3420) * 100}%` }} /></div>
            <b>{v.toLocaleString()}</b>
            <span className="zp">{p}%</span>
          </div>
        ))}
      </div>
    </Card>
  )
}

/* ---------- row 4 ---------- */
function Behaviour() {
  return (
    <Card icon={Hourglass} title="Visit Behaviour">
      <div className="donutw">
        <Donut bg={T.orange} width={15} segs={[[T.teal, 0.444]]}>
          <b className="big">44.4%</b><small>Stayed ≥ 5 min</small>
        </Donut>
        <div className="legend">
          <div className="lr"><span className="sw" style={{ background: T.teal }} />Stay ≥ 5 min<b>44.4%</b></div>
          <div className="lr"><span className="sw" style={{ background: T.orange }} />Bounce &lt; 5 min<b>55.6%</b></div>
        </div>
      </div>
    </Card>
  )
}

function Funnel() {
  return (
    <Card icon={Filter} title="Conversion Funnel">
      <div className="donutw">
        <svg className="funnel" viewBox="0 0 100 96" aria-hidden="true">
          <path d="M2 2h96l-9 28H11z" fill="#0d9488" />
          <path d="M13 34h74l-8 26H21z" fill="#7fd5cb" />
          <path d="M23 64h54l-9 22q-3 8-12 8H44q-9 0-12-8z" fill={T.orange} />
        </svg>
        <div className="legend">
          <div className="lr"><span className="sw" style={{ background: T.teal }} />Total Visitors<b>9,842</b></div>
          <div className="lr"><span className="sw" style={{ background: T.mint }} />Engaged (Interest)<b>4,923</b><span className="pill">50.0%</span></div>
          <div className="lr"><span className="sw" style={{ background: T.orange }} />Converted (Action)<b>4,365</b><span className="pill">44.4%</span></div>
        </div>
      </div>
    </Card>
  )
}

function Audience() {
  return (
    <Card icon={UsersThree} title="Audience">
      <div className="donutw">
        <Donut bg={T.gray} width={20} segs={[[T.teal, 0.444]]}><UsersThree size={30} color={T.teal} strokeWidth={2.2} /></Donut>
        <div className="legend">
          <div className="lr"><span className="sw" style={{ background: T.teal }} />Male<b>44.4%</b></div>
          <div className="lr"><span className="sw" style={{ background: T.pink }} />Female<b>0.0%</b></div>
          <div className="lr"><span className="sw" style={{ background: '#b9c3c8' }} />Unknown<b>55.6%</b></div>
        </div>
      </div>
    </Card>
  )
}

function TimeByZone() {
  const rows = [['Zone 1 – Entrance', '6m 12s', 44], ['Zone 2 – Mobiles', '12m 08s', 86], ['Zone 3 – Accessories', '9m 26s', 67], ['Zone 4 – Service', '14m 03s', 100]]
  return (
    <Card icon={Clock} title="Avg. Time by Zone">
      <div className="zt-list">
        {rows.map(([name, t, p]) => (
          <div key={name} className="zt">
            <span className="ztn">{name}</span>
            <div className="ztb"><i style={{ width: `${p}%` }} /><b>{t}</b></div>
          </div>
        ))}
      </div>
    </Card>
  )
}

/* ---------- row 5 ---------- */
function Performance() {
  const rows = [
    ['Celekt 1 - Mathapur', '9,842', '44.4%', '10m 24s', 50.5, true],
    ['Celekt 2 - Gachibowli', '8,164', '41.2%', '9m 48s', 42.1],
    ['Celekt 3 - Kondapur', '7,532', '38.7%', '8m 56s', 39.5],
  ]
  return (
    <Card icon={Store} title="Store Performance" sub="(Multi-Store)" extra={<More />}>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Store</th><th>Walk-In</th><th>Conversion</th><th>Avg. Stay</th><th>Occupancy</th></tr></thead>
          <tbody>
            {rows.map(([n, w, c, s, o, cur]) => (
              <tr key={n} className={cur ? 'cur' : ''}>
                <td><span className={`sdot ${cur ? 'on' : ''}`} />{n}</td>
                <td>{w}</td><td>{c}</td><td>{s}</td>
                <td><div className="occ"><div className="bar"><i style={{ width: `${o}%` }} /></div>{o}%</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function Busiest() {
  const rows = [['10 AM – 11 AM', '6,894', '(70% of total)'], ['12 PM – 1 PM', '5,321', '(54%)'], ['11 AM – 12 PM', '4,987', '(51%)']]
  return (
    <Card icon={ChartNoAxesColumn} title="Busiest Hours">
      <div className="bh-list">
        {rows.map(([h, v, p], i) => (
          <div key={h} className={`bh m${i}`}>
            <span className="medal">{i === 0 ? <Crown size={14} fill="#fff" strokeWidth={2} /> : i + 1}</span>
            {h}<b>{v}</b><small>{p}</small>
          </div>
        ))}
      </div>
    </Card>
  )
}

function Summary() {
  const tiles = [
    ['s1', UsersThree, '9,842', 'Total Walk-In', <Up>+12.5%</Up>],
    ['s2', LogOut, '9,438', 'Total Walk-Out', <Down>-11.1%</Down>],
    ['s3', Target, '44.4%', 'Conversion', <Up>+5.6 pp</Up>],
    ['s4', Clock, '10m 24s', 'Avg. Stay Time', <GoodDown>-1m 12s</GoodDown>],
  ]
  return (
    <Card icon={CalendarDays} title="Daily Summary">
      <div className="sum">
        {tiles.map(([cls, Icon, v, l, d]) => (
          <div key={l} className={cls}><Icon size={24} strokeWidth={2.2} /><b>{v}</b><small>{l}</small>{d}</div>
        ))}
      </div>
    </Card>
  )
}

const SECTION_DESCRIPTIONS = {
  'Live & Floor': 'View live camera feeds and current store occupancy.',
  Footfall: 'Explore customer traffic by hour, day, and store zone.',
  'Stay & Bounce': 'See visit duration, bounce rate, and time spent in each zone.',
  Conversion: 'Track the visitor journey from store entry to conversion.',
  Audience: 'Review the audience profile for the selected store.',
  'Store Hours': 'See the busiest trading hours and daily store totals.',
  'Zone Analytics': 'Compare footfall and average time across store zones.',
  Reports: 'Review multi-store performance and daily summaries.',
  Alerts: 'Review recent store activity alerts and insights.',
  'Access Roles': 'Review the roles available for this analytics workspace.',
  Settings: 'Review the selected store and dashboard preferences.',
}

function DetailCard({ icon, title, rows }) {
  return (
    <Card icon={icon} title={title}>
      <div className="detail-list">
        {rows.map(([label, value]) => (
          <div className="detail-row" key={label}>
            <span>{label}</span><b>{value}</b>
          </div>
        ))}
      </div>
    </Card>
  )
}

function SectionContent({ active }) {
  switch (active) {
    case 'Live & Floor':
      return <div className="section-grid section-live"><Cameras /><Status /></div>
    case 'Footfall':
      return <div className="section-grid"><Trend /><Heatmap /><Zones /></div>
    case 'Stay & Bounce':
      return <div className="section-grid"><Behaviour /><TimeByZone /></div>
    case 'Conversion':
      return <div className="section-grid"><Funnel /><Behaviour /></div>
    case 'Audience':
      return <div className="section-grid section-single"><Audience /></div>
    case 'Store Hours':
      return <div className="section-grid"><Busiest /><Summary /></div>
    case 'Zone Analytics':
      return <div className="section-grid"><Heatmap /><Zones /><TimeByZone /></div>
    case 'Reports':
      return <div className="section-grid"><Performance /><Trend /><Summary /><Busiest /></div>
    case 'Alerts':
      return <div className="section-grid section-single"><Alerts /></div>
    case 'Access Roles':
      return <div className="section-grid section-single"><DetailCard icon={User} title="Workspace roles" rows={[
        ['Admin', 'Full access'], ['Store Manager', 'Store analytics and cameras'], ['Analyst', 'Reports and summaries'],
      ]} /></div>
    case 'Settings':
      return <div className="section-grid section-single"><DetailCard icon={Settings} title="Dashboard preferences" rows={[
        ['Active store', 'Celekt 1 - Mathapur'], ['Time zone', 'Asia/Kolkata'], ['Date range', 'Today'], ['Alerts', 'Enabled'],
      ]} /></div>
    default:
      return null
  }
}

/* ---------- page ---------- */
export default function App() {
  useFitToScreen()
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('Overview')
  const navigate = label => {
    setActive(label)
    document.querySelector('main')?.scrollTo({ top: 0 })
    window.scrollTo({ top: 0 })
  }
  return (
    <>
      <Sidebar open={menuOpen} active={active} onSelect={navigate} onClose={() => setMenuOpen(false)} />
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}
      <main className={active === 'Overview' ? 'overview-view' : 'section-view'}>
        <svg className="top-waves" viewBox="0 0 1400 140" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 70 C260 0 460 130 720 60 S1160 0 1400 50 V0 H0Z" fill="#cdeeea" opacity=".7" />
          <path d="M0 35 C300 100 540 0 840 45 S1210 95 1400 15 V0 H0Z" fill="#b9e7e1" opacity=".45" />
        </svg>
        <Header title={active === 'Overview' ? 'Store Overview' : active} description={SECTION_DESCRIPTIONS[active] || 'Real-time footfall, customer behaviour, and store performance insights.'} onMenu={() => setMenuOpen(true)} />
        {active === 'Overview' ? <>
          <Kpis />
          <div className="row r2"><Cameras /><Status /><Alerts /></div>
          <div className="row r3"><Trend /><Heatmap /><Zones /></div>
          <div className="row r4"><Behaviour /><Funnel /><Audience /><TimeByZone /></div>
          <div className="row r5"><Performance /><Busiest /><Summary /></div>
        </> : <SectionContent active={active} />}
      </main>
    </>
  )
}
