import { useState, useEffect, useMemo, useCallback } from 'react'

// ─────────────────────────────────────────────
// 1. CITY DATA — 20 world capitals
// ─────────────────────────────────────────────
const cities = [
  { id: 'london',       name: 'London',       flag: '🇬🇧', tz: 'Europe/London' },
  { id: 'new-york',     name: 'New York',     flag: '🇺🇸', tz: 'America/New_York' },
  { id: 'tokyo',        name: 'Tokyo',        flag: '🇯🇵', tz: 'Asia/Tokyo' },
  { id: 'sydney',       name: 'Sydney',       flag: '🇦🇺', tz: 'Australia/Sydney' },
  { id: 'dubai',        name: 'Dubai',        flag: '🇦🇪', tz: 'Asia/Dubai' },
  { id: 'paris',        name: 'Paris',        flag: '🇫🇷', tz: 'Europe/Paris' },
  { id: 'singapore',    name: 'Singapore',    flag: '🇸🇬', tz: 'Asia/Singapore' },
  { id: 'moscow',       name: 'Moscow',       flag: '🇷🇺', tz: 'Europe/Moscow' },
  { id: 'sao-paulo',    name: 'São Paulo',    flag: '🇧🇷', tz: 'America/Sao_Paulo' },
  { id: 'berlin',       name: 'Berlin',       flag: '🇩🇪', tz: 'Europe/Berlin' },
  { id: 'mumbai',       name: 'Mumbai',       flag: '🇮🇳', tz: 'Asia/Kolkata' },
  { id: 'seoul',        name: 'Seoul',        flag: '🇰🇷', tz: 'Asia/Seoul' },
  { id: 'istanbul',     name: 'Istanbul',     flag: '🇹🇷', tz: 'Europe/Istanbul' },
  { id: 'hong-kong',    name: 'Hong Kong',    flag: '🇭🇰', tz: 'Asia/Hong_Kong' },
  { id: 'cape-town',    name: 'Cape Town',    flag: '🇿🇦', tz: 'Africa/Johannesburg' },
  { id: 'mexico-city',  name: 'Mexico City',  flag: '🇲🇽', tz: 'America/Mexico_City' },
  { id: 'bangkok',      name: 'Bangkok',      flag: '🇹🇭', tz: 'Asia/Bangkok' },
  { id: 'cairo',        name: 'Cairo',        flag: '🇪🇬', tz: 'Africa/Cairo' },
  { id: 'nairobi',      name: 'Nairobi',      flag: '🇰🇪', tz: 'Africa/Nairobi' },
  { id: 'buenos-aires', name: 'Buenos Aires',  flag: '🇦🇷', tz: 'America/Argentina/Buenos_Aires' },
]

const DEFAULT_CITIES = ['london', 'new-york', 'tokyo', 'sydney', 'dubai']

// ─────────────────────────────────────────────
// 2. CORE TIMEZONE FUNCTIONS (< 50 lines)
// ─────────────────────────────────────────────
function getTzTime(tz, date = new Date()) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: tz,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false,
  }).formatToParts(date)
  const v = (t) => parseInt(parts.find(p => p.type === t).value, 10)
  return { year: v('year'), month: v('month'), day: v('day'),
           hour: v('hour'), minute: v('minute'), second: v('second') }
}

function formatDateStr({ year, month, day }) {
  return new Date(year, month - 1, day)
    .toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })
}

function convertToTz(sourceTz, targetTz, hour, minute, now) {
  const src = getTzTime(sourceTz, now)
  const diffMs = ((hour - src.hour) * 3600 + (minute - src.minute) * 60) * 1000
  return getTzTime(targetTz, new Date(now.getTime() + diffMs))
}

// ─────────────────────────────────────────────
// 3. I18N TRANSLATIONS
// ─────────────────────────────────────────────
const translations = {
  en: {
    title: 'WorldTime', subtitle: 'Live clocks across the globe',
    converter: 'Timezone Converter', from: 'From', time: 'Time',
    converted: 'Converted Times', enterTime: 'Enter a time to convert…',
    addCity: 'Add City', search: 'Search cities…',
    noCities: 'No cities match your search', allAdded: 'All cities added',
    current: 'Current', remove: 'Remove', close: 'Close',
  },
  fr: {
    title: 'WorldTime', subtitle: 'Horloges en direct dans le monde',
    converter: 'Convertisseur de fuseau', from: 'De', time: 'Heure',
    converted: 'Heures converties', enterTime: 'Entrez une heure…',
    addCity: 'Ajouter une ville', search: 'Rechercher…',
    noCities: 'Aucune ville trouvée', allAdded: 'Toutes les villes ajoutées',
    current: 'Actuel', remove: 'Retirer', close: 'Fermer',
  },
  de: {
    title: 'WorldTime', subtitle: 'Live-Zeiten weltweit',
    converter: 'Zeitzonenrechner', from: 'Von', time: 'Zeit',
    converted: 'Umgerechnete Zeiten', enterTime: 'Zeit eingeben…',
    addCity: 'Stadt hinzufügen', search: 'Suchen…',
    noCities: 'Keine passenden Städte', allAdded: 'Alle Städte hinzugefügt',
    current: 'Aktuell', remove: 'Entfernen', close: 'Schließen',
  },
  es: {
    title: 'WorldTime', subtitle: 'Relojes en vivo alrededor del mundo',
    converter: 'Conversor de huso', from: 'Desde', time: 'Hora',
    converted: 'Horas convertidas', enterTime: 'Ingrese una hora…',
    addCity: 'Agregar ciudad', search: 'Buscar…',
    noCities: 'Ninguna ciudad coincide', allAdded: 'Todas las ciudades agregadas',
    current: 'Actual', remove: 'Eliminar', close: 'Cerrar',
  },
  ja: {
    title: 'ワールドタイム',
    subtitle: '世界の現在時刻',
    converter: '時差コンバーター',
    from: '元', time: '時刻',
    converted: '変換後の時刻',
    enterTime: '時刻を入力…',
    addCity: '都市を追加', search: '検索…',
    noCities: '該当する都市がありません',
    allAdded: 'すべての都市を追加済み',
    current: '現在', remove: '削除', close: '閉じる',
  },
  zh: {
    title: '世界时间',
    subtitle: '全球实时时钟',
    converter: '时区转换器',
    from: '从', time: '时间',
    converted: '转换后的时间',
    enterTime: '输入时间…',
    addCity: '添加城市', search: '搜索…',
    noCities: '没有匹配的城市',
    allAdded: '已添加所有城市',
    current: '当前', remove: '删除', close: '关闭',
  },
}

const RTL_LANGS = ['ar', 'he']

// ─────────────────────────────────────────────
// 4. COMPONENTS
// ─────────────────────────────────────────────

/* ───── AnalogClock ───── */
function AnalogClock({ h, m, s, size = 80 }) {
  const hAngle = ((h % 12) / 12) * 360 + (m / 60) * 30
  const mAngle = (m / 60) * 360 + (s / 60) * 6
  const sAngle = (s / 60) * 360

  const hourTicks = Array.from({ length: 12 }, (_, i) => i * 30)
  const minuteTicks = Array.from({ length: 60 }, (_, i) => i * 6).filter(a => a % 30 !== 0)

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="shrink-0">
      {/* Face */}
      <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />

      {/* Hour ticks */}
      {hourTicks.map(a => (
        <line key={`h${a}`} x1="50" y1="7" x2="50" y2="14"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round"
              transform={`rotate(${a} 50 50)`} />
      ))}

      {/* Minute ticks */}
      {minuteTicks.map(a => (
        <line key={`m${a}`} x1="50" y1="7" x2="50" y2="11"
              stroke="currentColor" strokeWidth="1" strokeLinecap="round"
              transform={`rotate(${a} 50 50)`} opacity="0.5" />
      ))}

      {/* Hour hand */}
      <line x1="50" y1="50" x2="50" y2="28"
            stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"
            transform={`rotate(${hAngle} 50 50)`} />

      {/* Minute hand */}
      <line x1="50" y1="50" x2="50" y2="18"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            transform={`rotate(${mAngle} 50 50)`} />

      {/* Second hand */}
      <line x1="50" y1="50" x2="50" y2="14"
            stroke="#14b8a6" strokeWidth="1.2" strokeLinecap="round"
            transform={`rotate(${sAngle} 50 50)`} />

      {/* Center dot */}
      <circle cx="50" cy="50" r="2.5" fill="#14b8a6" />
    </svg>
  )
}

/* ───── CityCard ───── */
function CityCard({ city, now, converterTime, converterActive, onRemove, canRemove, t, lang }) {
  const time = getTzTime(city.tz, now)
  const hh = String(time.hour).padStart(2, '0')
  const mm = String(time.minute).padStart(2, '0')
  const ss = String(time.second).padStart(2, '0')

  return (
    <div className="rounded-2xl p-4 sm:p-5 backdrop-blur-xl bg-white/[0.06] border border-white/[0.12] shadow-xl animate-fade-in flex flex-col items-center text-center gap-2">
      {/* Header */}
      <div className="flex items-center justify-between w-full">
        <span className="text-lg sm:text-xl leading-none">{city.flag}</span>
        {canRemove && (
          <button onClick={() => onRemove(city.id)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:text-red-400 hover:bg-white/10 transition-colors"
            aria-label={t('remove')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* Clock */}
      <AnalogClock h={time.hour} m={time.minute} s={time.second} size={80} />

      {/* Digital time */}
      <div className="font-mono text-[clamp(1.25rem,4vw,1.75rem)] font-bold tracking-wider text-white">
        {hh}:{mm}:{ss}
      </div>

      {/* Date */}
      <div className="text-xs sm:text-sm text-slate-400">
        {formatDateStr(time)}
      </div>

      {/* City name */}
      <div className="font-semibold text-sm sm:text-base text-slate-200 truncate w-full">
        {city.flag} {city.name}
      </div>

      {/* Converter result */}
      {converterActive && converterTime && (
        <div className="w-full mt-1 pt-2 border-t border-white/10">
          <span className="text-xs text-teal-400 font-medium uppercase tracking-wider">{t('converted')}</span>
          <div className="font-mono text-base font-bold text-teal-300">
            {String(converterTime.hour).padStart(2, '0')}:{String(converterTime.minute).padStart(2, '0')}
          </div>
          <div className="text-xs text-slate-500">{formatDateStr(converterTime)}</div>
        </div>
      )}
    </div>
  )
}

/* ───── CitySelector ───── */
function CitySelector({ cities, activeIds, onAdd, onClose, t, search, onSearchChange }) {
  const available = cities.filter(c => !activeIds.includes(c.id))
  const filtered = search ? available.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.tz.toLowerCase().includes(search.toLowerCase())
  ) : available

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
         onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl backdrop-blur-xl bg-[#1a1a2e]/95 border border-white/[0.12] shadow-2xl overflow-hidden"
           onClick={e => e.stopPropagation()}>
        {/* Search */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input type="text" value={search} onChange={onSearchChange}
                placeholder={t('search')} autoFocus
                className="w-full h-11 rounded-xl bg-white/10 border-0 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400" />
            </div>
            <button onClick={onClose}
              className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label={t('close')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* List */}
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-slate-500 py-8">{t('noCities')}</p>
          ) : (
            <div className="space-y-1">
              {filtered.map(c => (
                <button key={c.id} onClick={() => onAdd(c.id)}
                  className="flex items-center justify-between w-full rounded-xl px-3 py-3 text-left transition-colors hover:bg-white/10 active:bg-white/15">
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="text-lg shrink-0">{c.flag}</span>
                    <span className="text-sm font-medium text-slate-200 truncate">{c.name}</span>
                    <span className="text-xs text-slate-500 hidden sm:inline">{c.tz}</span>
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-500/20 text-teal-400 text-sm font-bold shrink-0">+</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ───── TimezoneConverter ───── */
function TimezoneConverter({ now, tz, setTz, hour, setHour, minute, setMinute, results, t }) {
  const allTimezones = [...new Set(cities.map(c => c.tz))]

  return (
    <div className="rounded-2xl p-4 sm:p-6 backdrop-blur-xl bg-white/[0.06] border border-white/[0.12] shadow-xl animate-slide-up mb-6">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-teal-400 mb-4">
        🕐 {t('converter')}
      </h2>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end mb-4">
        {/* Source timezone */}
        <div className="w-full sm:flex-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 block">
            {t('from')}
          </label>
          <select value={tz} onChange={e => setTz(e.target.value)}
            className="w-full h-11 rounded-xl border-0 bg-white/10 px-4 text-sm text-slate-200 backdrop-blur transition-all focus:outline-none focus:ring-2 focus:ring-teal-400 appearance-none cursor-pointer">
            {allTimezones.map(t => (
              <option key={t} value={t} className="bg-[#1a1a2e]">{t}</option>
            ))}
          </select>
        </div>

        {/* Time inputs */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 block">
            {t('time')}
          </label>
          <div className="flex items-center gap-1">
            <input type="number" min="0" max="23" value={hour}
              onChange={e => setHour(e.target.value)}
              placeholder="HH"
              className="w-16 h-11 rounded-xl border-0 bg-white/10 px-2 text-center text-sm font-mono text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-400 [appearance:textfield]" />
            <span className="text-slate-500 text-lg font-medium">:</span>
            <input type="number" min="0" max="59" value={minute}
              onChange={e => setMinute(e.target.value)}
              placeholder="MM"
              className="w-16 h-11 rounded-xl border-0 bg-white/10 px-2 text-center text-sm font-mono text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-400 [appearance:textfield]" />
          </div>
        </div>
      </div>

      {/* Results */}
      {results ? (
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">{t('converted')}</p>
          {results.map(city => (
            <div key={city.id}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.04]">
              <span className="flex items-center gap-2 min-w-0">
                <span className="shrink-0">{city.flag}</span>
                <span className="text-sm font-medium text-slate-200 truncate">{city.name}</span>
              </span>
              <span className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-base font-bold text-teal-300">
                  {String(city.hour).padStart(2, '0')}:{String(city.minute).padStart(2, '0')}
                </span>
                <span className="text-xs text-slate-500 hidden sm:inline">{formatDateStr(city)}</span>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500 text-center py-3">{t('enterTime')}</p>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 5. APP
// ─────────────────────────────────────────────
function detectLang() {
  try {
    const lang = (navigator.language || '').split('-')[0]
    if (translations[lang]) return lang
  } catch {}
  return 'en'
}

function loadCities() {
  try {
    const saved = localStorage.getItem('worldtime-cities')
    if (saved) {
      const parsed = JSON.parse(saved)
      const valid = parsed.filter(id => cities.some(c => c.id === id))
      if (valid.length > 0) return valid
    }
  } catch {}
  return DEFAULT_CITIES
}

function loadTz() {
  try {
    return localStorage.getItem('worldtime-source-tz') || 'Europe/London'
  } catch {
    return 'Europe/London'
  }
}

export default function App() {
  const [cityIds, setCityIds] = useState(loadCities)
  const [now, setNow] = useState(() => new Date())
  const [showConverter, setShowConverter] = useState(false)
  const [converterTz, setConverterTz] = useState(loadTz)
  const [converterH, setConverterH] = useState('')
  const [converterM, setConverterM] = useState('')
  const [showCitySelector, setShowCitySelector] = useState(false)
  const [lang, setLang] = useState(detectLang)
  const [searchQuery, setSearchQuery] = useState('')

  const t = useCallback((key) => translations[lang]?.[key] ?? translations.en[key] ?? key, [lang])

  const activeCities = useMemo(
    () => cityIds.map(id => cities.find(c => c.id === id)).filter(Boolean),
    [cityIds]
  )

  // Ticker
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  // Persist cities
  useEffect(() => {
    try { localStorage.setItem('worldtime-cities', JSON.stringify(cityIds)) } catch {}
  }, [cityIds])

  // Persist converter timezone
  useEffect(() => {
    try { localStorage.setItem('worldtime-source-tz', converterTz) } catch {}
  }, [converterTz])

  // RTL + lang
  useEffect(() => {
    document.documentElement.dir = RTL_LANGS.includes(lang) ? 'rtl' : 'ltr'
    document.documentElement.lang = lang
  }, [lang])

  // Escape key for city selector
  useEffect(() => {
    if (!showCitySelector) return
    const handler = (e) => { if (e.key === 'Escape') setShowCitySelector(false) }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [showCitySelector])

  // Converter results
  const convertedResults = useMemo(() => {
    const h = parseInt(converterH, 10)
    const m = parseInt(converterM, 10)
    if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null
    return activeCities.map(city => ({
      ...city,
      ...convertToTz(converterTz, city.tz, h, m, now),
    }))
  }, [converterH, converterM, converterTz, now, activeCities])

  // Build per-city converter lookup
  const converterByCity = useMemo(() => {
    if (!convertedResults) return {}
    const map = {}
    convertedResults.forEach(c => { map[c.id] = c })
    return map
  }, [convertedResults])

  const addCity = (id) => {
    setCityIds(prev => prev.includes(id) ? prev : [...prev, id])
  }

  const removeCity = (id) => {
    setCityIds(prev => prev.length > 1 ? prev.filter(c => c !== id) : prev)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f1a] via-[#15152a] to-[#1a1a2e]">
      <div className="mx-auto max-w-6xl px-4 py-4 sm:py-8">

        {/* ── Header ── */}
        <header className="flex items-center justify-between mb-6 animate-fade-in">
          <div>
            <h1 className="text-[clamp(1.5rem,4vw,2.5rem)] font-extrabold bg-gradient-to-r from-teal-400 via-cyan-400 to-teal-300 bg-clip-text text-transparent">
              🕐 {t('title')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{t('subtitle')}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowConverter(v => !v)}
              className={`flex h-11 w-11 items-center justify-center rounded-xl backdrop-blur-sm transition-all active:scale-95 ${
                showConverter
                  ? 'bg-teal-500/20 text-teal-400 shadow-lg shadow-teal-500/10'
                  : 'bg-white/10 text-slate-400 hover:bg-white/20 hover:text-white'
              }`}
              aria-label={t('converter')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
              </svg>
            </button>
            <button onClick={() => setShowCitySelector(v => !v)}
              disabled={cityIds.length >= cities.length}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm text-slate-400 transition-all hover:bg-white/20 hover:text-white active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label={t('addCity')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>
        </header>

        {/* ── Converter ── */}
        {showConverter && (
          <TimezoneConverter
            now={now}
            tz={converterTz}
            setTz={setConverterTz}
            hour={converterH}
            setHour={setConverterH}
            minute={converterM}
            setMinute={setConverterM}
            results={convertedResults}
            t={t}
          />
        )}

        {/* ── City Grid ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {activeCities.map(city => (
            <CityCard
              key={city.id}
              city={city}
              now={now}
              converterTime={converterByCity[city.id] || null}
              converterActive={showConverter}
              onRemove={removeCity}
              canRemove={activeCities.length > 1}
              t={t}
              lang={lang}
            />
          ))}
        </div>

        {/* ── Footer ── */}
        <footer className="mt-8 text-center text-xs text-slate-600">
          WorldTime &middot; Powered by Intl.DateTimeFormat
        </footer>
      </div>

      {/* ── City Selector Overlay ── */}
      {showCitySelector && (
        <CitySelector
          cities={cities}
          activeIds={cityIds}
          onAdd={(id) => { addCity(id); setSearchQuery('') }}
          onClose={() => { setShowCitySelector(false); setSearchQuery('') }}
          t={t}
          search={searchQuery}
          onSearchChange={e => setSearchQuery(e.target.value)}
        />
      )}
    </div>
  )
}
