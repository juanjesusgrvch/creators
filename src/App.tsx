import { useState, useEffect, useRef, useCallback } from 'react'
import { Youtube, Play, Loader2, Linkedin, Phone } from 'lucide-react'
import {
  SiX, SiInstagram, SiTiktok, SiYoutube, SiGithub, SiGitlab,
  SiFacebook, SiTwitch, SiDribbble, SiMedium, SiDevdotto, SiReddit,
  SiPinterest, SiThreads, SiBluesky, SiMastodon, SiSubstack, SiPatreon,
  SiKofi, SiBuymeacoffee, SiSnapchat, SiDiscord, SiTelegram, SiWhatsapp,
} from 'react-icons/si'
import { Globe, Link as LinkIcon } from 'lucide-react'
import type { IconType } from 'react-icons'
import type { LucideIcon } from 'lucide-react'


// Types
enum BlockType {
  LINK = 'LINK',
  TEXT = 'TEXT',
  MEDIA = 'MEDIA',
  SOCIAL = 'SOCIAL',
  SOCIAL_ICON = 'SOCIAL_ICON',
  MAP = 'MAP',
  SPACER = 'SPACER'
}

type SocialPlatform = 'x' | 'instagram' | 'tiktok' | 'youtube' | 'github' | 'gitlab' | 'linkedin' | 'facebook' | 'twitch' | 'dribbble' | 'medium' | 'devto' | 'reddit' | 'pinterest' | 'threads' | 'bluesky' | 'mastodon' | 'substack' | 'patreon' | 'kofi' | 'buymeacoffee' | 'website' | 'snapchat' | 'discord' | 'telegram' | 'whatsapp' | 'custom'

interface BlockData {
  id: string
  type: BlockType
  title?: string
  content?: string
  subtext?: string
  imageUrl?: string
  mediaPosition?: { x: number; y: number }
  colSpan: number
  rowSpan: number
  color?: string
  customBackground?: string
  textColor?: string
  gridColumn?: number
  gridRow?: number
  channelId?: string
  youtubeVideoId?: string
  channelTitle?: string
  youtubeMode?: 'single' | 'grid' | 'list'
  youtubeVideos?: Array<{ id: string; title: string; thumbnail: string }>
  socialPlatform?: SocialPlatform
  socialHandle?: string
  zIndex?: number
}


// Social platforms config
const SOCIAL_PLATFORMS: Record<string, { icon: IconType | LucideIcon; brandColor: string; buildUrl: (h: string) => string }> = {
  x: { icon: SiX, brandColor: '#000000', buildUrl: (h) => `https://x.com/${h}` },
  instagram: { icon: SiInstagram, brandColor: '#E4405F', buildUrl: (h) => `https://instagram.com/${h}` },
  tiktok: { icon: SiTiktok, brandColor: '#000000', buildUrl: (h) => `https://tiktok.com/@${h}` },
  youtube: { icon: SiYoutube, brandColor: '#FF0000', buildUrl: (h) => `https://youtube.com/@${h}` },
  github: { icon: SiGithub, brandColor: '#F4F3F0', buildUrl: (h) => `https://github.com/${h}` },
  gitlab: { icon: SiGitlab, brandColor: '#FC6D26', buildUrl: (h) => `https://gitlab.com/${h}` },
  linkedin: { icon: Linkedin, brandColor: '#0A66C2', buildUrl: (h) => `https://linkedin.com/in/${h}` },
  facebook: { icon: SiFacebook, brandColor: '#1877F2', buildUrl: (h) => `https://facebook.com/${h}` },
  twitch: { icon: SiTwitch, brandColor: '#9146FF', buildUrl: (h) => `https://twitch.tv/${h}` },
  dribbble: { icon: SiDribbble, brandColor: '#EA4C89', buildUrl: (h) => `https://dribbble.com/${h}` },
  medium: { icon: SiMedium, brandColor: '#000000', buildUrl: (h) => `https://medium.com/@${h}` },
  devto: { icon: SiDevdotto, brandColor: '#0A0A0A', buildUrl: (h) => `https://dev.to/${h}` },
  reddit: { icon: SiReddit, brandColor: '#FF4500', buildUrl: (h) => `https://reddit.com/user/${h}` },
  pinterest: { icon: SiPinterest, brandColor: '#BD081C', buildUrl: (h) => `https://pinterest.com/${h}` },
  threads: { icon: SiThreads, brandColor: '#000000', buildUrl: (h) => `https://threads.net/@${h}` },
  bluesky: { icon: SiBluesky, brandColor: '#0085FF', buildUrl: (h) => `https://bsky.app/profile/${h}` },
  mastodon: { icon: SiMastodon, brandColor: '#6364FF', buildUrl: (h) => h },
  substack: { icon: SiSubstack, brandColor: '#FF6719', buildUrl: (h) => `https://${h}.substack.com` },
  patreon: { icon: SiPatreon, brandColor: '#FF424D', buildUrl: (h) => `https://patreon.com/${h}` },
  kofi: { icon: SiKofi, brandColor: '#FF5E5B', buildUrl: (h) => `https://ko-fi.com/${h}` },
  buymeacoffee: { icon: SiBuymeacoffee, brandColor: '#FFDD00', buildUrl: (h) => `https://buymeacoffee.com/${h}` },
  snapchat: { icon: SiSnapchat, brandColor: '#FFFC00', buildUrl: (h) => `https://snapchat.com/add/${h}` },
  discord: { icon: SiDiscord, brandColor: '#5865F2', buildUrl: (h) => h },
  telegram: { icon: SiTelegram, brandColor: '#26A5E4', buildUrl: (h) => `https://t.me/${h}` },
  whatsapp: { icon: SiWhatsapp, brandColor: '#25D366', buildUrl: (h) => `https://wa.me/${h}` },
  website: { icon: Globe, brandColor: '#6B7280', buildUrl: (h) => h.startsWith('http') ? h : `https://${h}` },
  custom: { icon: LinkIcon, brandColor: '#6B7280', buildUrl: (h) => h },
}

// Tilt effect hook
const useTiltEffect = (isEnabled = true) => {
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({})
  const elementRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEnabled || !elementRef.current) return
    const rect = elementRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    const rotateX = ((y - centerY) / centerY) * -10
    const rotateY = ((x - centerX) / centerX) * 10
    const glareX = (x / rect.width) * 100
    const glareY = (y / rect.height) * 100
    const shadowX = rotateY * 1.5
    const shadowY = rotateX * -1.5
    setTiltStyle({
      transform: `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
      boxShadow: `${shadowX}px ${shadowY}px 25px rgba(0,0,0,0.15), 0 8px 30px rgba(0,0,0,0.1)`,
      transition: 'transform 0.1s ease-out, box-shadow 0.1s ease-out',
      '--glare-x': `${glareX}%`,
      '--glare-y': `${glareY}%`,
    } as React.CSSProperties)
  }, [isEnabled])

  const handleMouseLeave = useCallback(() => {
    if (!isEnabled) return
    setTiltStyle({
      transform: 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      transition: 'transform 0.5s ease-out, box-shadow 0.5s ease-out',
    })
  }, [isEnabled])

  return { elementRef, tiltStyle, handleMouseMove, handleMouseLeave }
}


// Block component
const Block = ({ block }: { block: BlockData }) => {
  const { elementRef, tiltStyle, handleMouseMove, handleMouseLeave } = useTiltEffect(true)
  const [videos, setVideos] = useState(block.youtubeVideos || [])
  const [loading, setLoading] = useState(false)
  const mediaPos = block.mediaPosition || { x: 50, y: 50 }

  useEffect(() => {
    if (block.type === BlockType.SOCIAL && block.channelId && !block.youtubeVideos?.length) {
      setLoading(true)
      const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${block.channelId}`
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(rssUrl)}`
      fetch(proxyUrl).then(r => r.text()).then(text => {
        const parser = new DOMParser()
        const xml = parser.parseFromString(text, 'text/xml')
        const entries = Array.from(xml.querySelectorAll('entry'))
        const vids = entries.slice(0, 4).map(e => {
          const id = e.getElementsByTagName('yt:videoId')[0]?.textContent || ''
          const title = e.getElementsByTagName('title')[0]?.textContent || ''
          return { id, title, thumbnail: `https://img.youtube.com/vi/${id}/mqdefault.jpg` }
        })
        if (vids.length) setVideos(vids)
      }).catch(() => {}).finally(() => setLoading(false))
    }
  }, [block.channelId, block.youtubeVideos, block.type])

  const getBorderRadius = () => {
    const minDim = Math.min(block.colSpan, block.rowSpan)
    if (minDim <= 1) return '0.5rem'
    if (minDim <= 2) return '0.625rem'
    if (minDim <= 3) return '0.75rem'
    return '0.875rem'
  }
  const borderRadius = getBorderRadius()

  const gridStyle: React.CSSProperties = {}
  if (block.gridColumn !== undefined) {
    gridStyle.gridColumnStart = block.gridColumn
    gridStyle.gridColumnEnd = block.gridColumn + block.colSpan
  }
  if (block.gridRow !== undefined) {
    gridStyle.gridRowStart = block.gridRow
    gridStyle.gridRowEnd = block.gridRow + block.rowSpan
  }

  const handleClick = () => {
    let url = block.content
    if (block.type === BlockType.SOCIAL && block.socialPlatform && block.socialHandle) {
      url = SOCIAL_PLATFORMS[block.socialPlatform]?.buildUrl(block.socialHandle)
    } else if (block.channelId) {
      url = `https://youtube.com/channel/${block.channelId}`
    }
    if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }

  const isYoutube = block.type === BlockType.SOCIAL && block.channelId
  const activeVideoId = block.youtubeVideoId || videos[0]?.id
  const isRichYT = isYoutube && activeVideoId && block.youtubeMode !== 'grid' && block.youtubeMode !== 'list'
  const isYTGrid = isYoutube && (block.youtubeMode === 'grid' || block.youtubeMode === 'list')
  const isLinkImg = block.type === BlockType.LINK && block.imageUrl

  if (block.type === BlockType.SOCIAL && block.socialPlatform && !block.channelId) {
    const platform = SOCIAL_PLATFORMS[block.socialPlatform]
    const Icon = platform.icon
    const url = block.socialHandle ? platform.buildUrl(block.socialHandle) : block.content
    return (
      <a
        href={url || undefined}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Abrir ${block.title}`}
        className="social-link-card"
      >
        <span className="social-link-icon" style={{ '--social-brand': platform.brandColor } as React.CSSProperties}>
          <Icon size={17} />
        </span>
        <span className="social-link-title">{block.title}</span>
      </a>
    )
  }

  if (block.type === BlockType.SPACER) return <div style={{ borderRadius, ...gridStyle }} className="h-full" />

  if (block.type === BlockType.SOCIAL_ICON) {
    const platform = SOCIAL_PLATFORMS[block.socialPlatform || 'custom']
    const Icon = platform?.icon
    const url = block.socialHandle ? platform?.buildUrl(block.socialHandle) : ''
    return (
      <a href={url || undefined} target="_blank" rel="noopener noreferrer" onClick={handleClick}
        className={`bento-item relative h-full ${block.color || 'bg-white'} flex items-center justify-center shadow-sm border border-gray-100 hover:shadow-md transition-all`}
        style={{ borderRadius, ...gridStyle, ...(block.customBackground ? { background: block.customBackground } : {}) }}>
        {Icon && <span style={{ color: platform.brandColor }}><Icon size={24} /></span>}
      </a>
    )
  }

  if (isYTGrid) {
    return (
      <div onClick={handleClick} style={{ borderRadius, ...gridStyle, ...(block.customBackground ? { background: block.customBackground } : {}) }}
        className={`bento-item group cursor-pointer h-full ${block.color || 'bg-white'} ring-1 ring-black/5 shadow-sm hover:shadow-xl transition-all`}>
        <div className="w-full h-full flex flex-col p-2 md:p-3">
          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-100">
            <div className="w-6 h-6 rounded-lg bg-red-600 text-white flex items-center justify-center"><Youtube size={12} /></div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[10px] md:text-xs font-bold text-gray-900 truncate">{block.channelTitle || 'YouTube'}</h3>
              <span className="text-[8px] text-gray-400">Latest videos</span>
            </div>
          </div>
          {loading ? <div className="flex-1 flex items-center justify-center"><Loader2 className="animate-spin text-gray-300" size={16} /></div> : (
            <div className="flex-1 grid grid-cols-2 gap-1 overflow-hidden">
              {videos.slice(0, 4).map((v, i) => (
                <a key={i} href={`https://youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="relative overflow-hidden rounded bg-gray-100 group/vid">
                  <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/20 group-hover/vid:bg-black/40 transition-colors flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center opacity-0 group-hover/vid:opacity-100 transition-opacity">
                      <Play size={10} className="text-white ml-0.5" fill="white" />
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  let bgStyle: React.CSSProperties = block.customBackground ? { background: block.customBackground } : {}
  if (isRichYT) bgStyle = { backgroundImage: `url(https://img.youtube.com/vi/${activeVideoId}/maxresdefault.jpg)`, backgroundSize: 'cover', backgroundPosition: 'center' }
  else if (isLinkImg && block.imageUrl) bgStyle = { backgroundImage: `url(${block.imageUrl})`, backgroundSize: 'cover', backgroundPosition: `${mediaPos.x}% ${mediaPos.y}%` }

  return (
    <div
      onClick={handleClick}
      onKeyDown={event => {
        if (block.type === BlockType.SOCIAL && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          handleClick()
        }
      }}
      role={block.type === BlockType.SOCIAL ? 'link' : undefined}
      tabIndex={block.type === BlockType.SOCIAL ? 0 : undefined}
      aria-label={block.type === BlockType.SOCIAL ? `Abrir ${block.title}` : undefined}
      style={{ ...gridStyle }}
      className="cursor-pointer h-full transform-gpu"
    >
      <div ref={elementRef} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}
        style={{ ...bgStyle, borderRadius, ...tiltStyle, width: '100%', height: '100%', transformStyle: 'preserve-3d' }}
        className={`bento-item group relative overflow-hidden w-full h-full ${!block.customBackground && !isLinkImg && !isRichYT ? (block.color || 'bg-white') : ''} ${block.textColor || 'text-gray-900'} ring-1 ring-black/5 shadow-sm transition-all`}>
        <div className="absolute inset-0 pointer-events-none z-30 opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ background: 'radial-gradient(circle at var(--glare-x, 50%) var(--glare-y, 50%), rgba(255,255,255,0.25) 0%, transparent 60%)' }} />
        {(isRichYT || isLinkImg) && (block.title || block.subtext) && (
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 via-black/30 to-transparent z-0" />
        )}
        <div className="w-full h-full relative z-10">
          {block.type === BlockType.MEDIA && block.imageUrl ? (
            <div className="w-full h-full relative overflow-hidden">
              {/\.(mp4|webm|ogg|mov)$/i.test(block.imageUrl) ? (
                <video src={block.imageUrl} className="full-img" style={{ objectPosition: `${mediaPos.x}% ${mediaPos.y}%` }} autoPlay loop muted playsInline />
              ) : (
                <img src={block.imageUrl} alt={block.title || ''} className="full-img" style={{ objectPosition: `${mediaPos.x}% ${mediaPos.y}%` }} />
              )}
              {block.title && <div className="media-overlay"><p className="media-title text-sm">{block.title}</p>{block.subtext && <p className="media-subtext">{block.subtext}</p>}</div>}
            </div>
          ) : block.type === BlockType.MAP ? (
            <div className="w-full h-full relative bg-gray-100 overflow-hidden">
              <iframe width="100%" height="100%" className="opacity-95 grayscale-[20%] group-hover:grayscale-0 transition-all"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(block.content || 'Paris')}&t=&z=13&ie=UTF8&iwloc=&output=embed`} loading="lazy" sandbox="allow-scripts allow-same-origin" />
              {block.title && <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/60 to-transparent"><p className="font-semibold text-white text-sm">{block.title}</p></div>}
            </div>
          ) : isRichYT ? (
            <div className="w-full h-full relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <Play size={16} className="text-white ml-0.5" fill="white" />
                </div>
              </div>
              {(block.channelTitle || block.title) && <div className="absolute bottom-0 left-0 right-0 p-3"><h3 className="font-semibold text-white text-sm drop-shadow-lg">{block.channelTitle || block.title}</h3></div>}
            </div>
          ) : (
            <div className="p-3 h-full flex flex-col justify-between">
              {block.type === BlockType.SOCIAL && block.socialPlatform && (() => {
                const platform = SOCIAL_PLATFORMS[block.socialPlatform]
                const Icon = platform?.icon
                return Icon ? (
                  <div className="social-icon-box"
                    style={{ '--social-brand': platform.brandColor } as React.CSSProperties}>
                    <Icon size={14} />
                  </div>
                ) : null
              })()}
              <div className={block.type === BlockType.TEXT ? 'flex flex-col justify-center h-full' : 'mt-auto'}>
                <h3 className={`font-bold leading-tight ${isLinkImg ? 'text-white drop-shadow-lg' : ''}`}>{block.title}</h3>
                {block.subtext && block.type !== BlockType.SOCIAL && <p className={`text-xs mt-1 ${isLinkImg ? 'text-white/80' : 'opacity-60'}`}>{block.subtext}</p>}
                {block.type === BlockType.TEXT && block.content && <p className="opacity-70 mt-2 text-sm whitespace-pre-wrap">{block.content}</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


// Profile data
const profile = {"name":"Juan Jesus","bio":"Especialista en Negocios Digitales\nDesarrollo, Marketing y Ventas","avatarUrl":"/assets/avatar.png","theme":"light","primaryColor":"blue","showBranding":true,"analytics":{"enabled":false,"supabaseUrl":""},"socialAccounts":[]}
const blocks: BlockData[] = [{"id":"4iko14fpg","type":BlockType.SOCIAL,"title":"Instagram","content":"https://www.instagram.com/juanjesusgrvch/","colSpan":1,"rowSpan":2,"color":"bg-red-500","textColor":"text-white","gridColumn":1,"gridRow":1,"socialPlatform":"instagram","socialHandle":"juanjesusgrvch","subtext":"@juanjesusgrvch"},{"id":"k2kiuetri","type":BlockType.SOCIAL,"title":"LinkedIn","content":"https://www.linkedin.com/in/juan-jesus-perez-gurevich-a0b14b10a/","colSpan":1,"rowSpan":2,"color":"bg-blue-500","textColor":"text-brand","gridColumn":2,"gridRow":1,"socialPlatform":"linkedin","socialHandle":"juan-jesus-perez-gurevich-a0b14b10a","subtext":"juan-jesus-perez-gurevich-a0b14b10a"},{"id":"zl3ksvlb2","type":BlockType.SOCIAL,"title":"GitHub","content":"https://github.com/juanejesusgrvch","colSpan":1,"rowSpan":2,"color":"bg-violet-500","textColor":"text-brand","gridColumn":3,"gridRow":1,"socialPlatform":"github","socialHandle":"juanejesusgrvch","subtext":"@juanejesusgrvch"},{"id":"jg54gyxoy","type":BlockType.SOCIAL,"title":"WhatsApp","content":"https://wa.me/%2B5493878595719","colSpan":1,"rowSpan":2,"color":"bg-emerald-500","textColor":"text-brand","gridColumn":4,"gridRow":1,"socialPlatform":"whatsapp","socialHandle":"+5493878595719","subtext":"+5493878595719"}]

// Analytics hook (uses Edge Function - no API keys exposed)
const useAnalytics = () => {
  useEffect(() => {
    const config = profile.analytics
    if (!config?.enabled || !config?.supabaseUrl) return

    const track = async (eventType: 'page_view' | 'click', extra: { blockId?: string; destinationUrl?: string } = {}) => {
      const utm = new URLSearchParams(window.location.search)
      const payload = {
        siteId: '',
        event: eventType,
        blockId: extra.blockId,
        destinationUrl: extra.destinationUrl,
        pageUrl: window.location.href,
        referrer: document.referrer || undefined,
        utm: {
          source: utm.get('utm_source') || undefined,
          medium: utm.get('utm_medium') || undefined,
          campaign: utm.get('utm_campaign') || undefined,
          term: utm.get('utm_term') || undefined,
          content: utm.get('utm_content') || undefined,
        },
        language: navigator.language,
        screenW: window.screen?.width,
        screenH: window.screen?.height,
      }
      // Use Edge Function endpoint (secure - no API keys needed)
      const endpoint = config.supabaseUrl.replace(/\/+$/, '') + '/functions/v1/openbento-analytics-track'
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {})
    }

    track('page_view')

    // Note: session_end is not supported by the Edge Function, only page_view and click
    // If you need session tracking, extend the Edge Function
  }, [])
}


// Sort blocks for mobile
const sortedBlocks = [...blocks].sort((a, b) => {
  const aRow = a.gridRow ?? 999
  const bRow = b.gridRow ?? 999
  const aCol = a.gridColumn ?? 999
  const bCol = b.gridColumn ?? 999
  if (aRow !== bRow) return aRow - bRow
  return aCol - bCol
})

const galleryPhotos = [
  { local: '/images/web_contacto.jpeg', alt: 'Diseño web', caption: 'Web Empresarial', comment: 'Landing Page personalizada para empresas, Reúne información de servicios y formas de contacto en un solo lugar. Optimizada con técnicas de UX/UI para que las personas encuentren rápido lo que necesitan y puedan consultar sin vueltas. Se implementan sistemas de autenticación, ciberseguridad anti-spam y posicionamiento SEO' },
  { local: '/images/sistema_finanzas_personales.jpeg', alt: 'Sistema de finanzas personales', caption: 'Sistema para Finanzas Personales', comment: 'Organiza ingresos y gastos para entender mejor el movimiento del dinero. El Usuario puede planificar con más claridad y tomar decisiones con información a mano. Se integra la inteligencia artificial en la recepcion de datos para que el Usuario no tenga necesidad de escribir a mano' },
  { local: '/images/stock_inventario_legumbres.jpeg', alt: 'Sistema de inventario de legumbres', caption: 'Stock de Inventario de Materia Prima', comment: 'Registra existencias, movimientos y salidas de productos. Esto facilita saber qué hay disponible y cuántos envases se disponen para analizar cada operación para mantener el flujo de inventario más ordenado y segmentado por cliente.' },
  { local: '/images/sistema_logistica_granos.jpeg', alt: 'Sistema de Logística de Carga de Mercadería', caption: 'Logística de Carga de Mercadería', comment: 'Centraliza el seguimiento de cargas y entregas. El equipo gana visibilidad sobre cada operación y puede coordinar mejor la operación dentro de una planta de procesamiento.' },
  { local: '/images/sistema_laboratorio_analisis.jpeg', alt: 'Sistema de análisis de laboratorio', caption: 'Sistema para Análisis de Laboratorio', comment: 'Ordena muestras y análisis de defectos dentro de un mismo flujo. Ayuda al laboratorio a seguir cada producto como legumbres, granos, semillas o cereales y permite analizar a través del tiempo la calidad de la mercadería.' },
  { local: '/images/sistema_resenas_online.jpeg', alt: 'Sistema de reseñas online', caption: 'Gestión de Reseñas Online', comment: 'Reúne opiniones y redirecciona reseñas negativas para evitar que impacten en su página de Google Maps y cuidar mejor la imagen de su negocio. Añade funciones útiles como un catalogo para productos y promociones' },
]

export default function App() {
  useAnalytics()
  const galleryLayerRef = useRef<HTMLDivElement>(null)
  const galleryTrackRef = useRef<HTMLDivElement>(null)
  const galleryDragStart = useRef<{ pointerId: number; x: number } | null>(null)
  const galleryDidDrag = useRef(false)
  const galleryResumeTimer = useRef<number | undefined>(undefined)
  const [activePhoto, setActivePhoto] = useState<(typeof galleryPhotos)[number] | null>(null)
  const [isPhotoZoomed, setIsPhotoZoomed] = useState(false)
  const [isPhotoPanning, setIsPhotoPanning] = useState(false)
  const [photoZoomOrigin, setPhotoZoomOrigin] = useState('50% 50%')
  const [photoPan, setPhotoPan] = useState({ x: 0, y: 0 })
  const photoImageRef = useRef<HTMLImageElement>(null)
  const photoPanStart = useRef<{ pointerId: number; x: number; y: number; baseX: number; baseY: number } | null>(null)
  const photoDidPan = useRef(false)

  const startGalleryDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (galleryResumeTimer.current !== undefined) window.clearTimeout(galleryResumeTimer.current)
    galleryDragStart.current = { pointerId: event.pointerId, x: event.clientX }
    galleryDidDrag.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.classList.add('is-dragging')
    if (galleryTrackRef.current) galleryTrackRef.current.style.animationPlayState = 'paused'
    if (galleryLayerRef.current) galleryLayerRef.current.style.transition = 'none'
  }

  const moveGalleryDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!galleryDragStart.current || galleryDragStart.current.pointerId !== event.pointerId) return
    const distance = event.clientX - galleryDragStart.current.x
    if (Math.abs(distance) > 5) galleryDidDrag.current = true
    if (galleryLayerRef.current) galleryLayerRef.current.style.transform = `translate3d(${distance}px, 0, 0)`
  }

  const endGalleryDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!galleryDragStart.current || galleryDragStart.current.pointerId !== event.pointerId) return
    const distance = event.clientX - galleryDragStart.current.x
    galleryDragStart.current = null
    event.currentTarget.classList.remove('is-dragging')
    if (galleryLayerRef.current) {
      galleryLayerRef.current.style.transition = 'none'
      galleryLayerRef.current.style.transform = 'translate3d(0, 0, 0)'
    }
    const track = galleryTrackRef.current
    const animation = track?.getAnimations()[0]
    const duration = animation?.effect?.getTiming().duration
    if (track && animation && typeof duration === 'number' && typeof animation.currentTime === 'number') {
      const loopWidth = track.getBoundingClientRect().width / 2 + 4
      animation.currentTime = ((animation.currentTime - distance / loopWidth * duration) % duration + duration) % duration
    }
    window.setTimeout(() => { galleryDidDrag.current = false }, 0)
    galleryResumeTimer.current = window.setTimeout(() => {
      if (galleryTrackRef.current) galleryTrackRef.current.style.animationPlayState = 'running'
      galleryResumeTimer.current = undefined
    }, 2000)
  }

  useEffect(() => {
    if (!activePhoto) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActivePhoto(null)
        setIsPhotoZoomed(false)
        setIsPhotoPanning(false)
        setPhotoZoomOrigin('50% 50%')
        setPhotoPan({ x: 0, y: 0 })
        photoPanStart.current = null
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [activePhoto])

  const startPhotoPan = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!isPhotoZoomed || (event.pointerType === 'mouse' && event.button !== 0)) return
    photoPanStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, baseX: photoPan.x, baseY: photoPan.y }
    photoDidPan.current = false
    setIsPhotoPanning(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const movePhotoPan = (event: React.PointerEvent<HTMLButtonElement>) => {
    const start = photoPanStart.current
    if (!isPhotoZoomed || !start || start.pointerId !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) + Math.abs(dy) > 4) photoDidPan.current = true
    const image = photoImageRef.current
    const maxX = image ? (image.offsetWidth * 1.2) / 2 : 0
    const maxY = image ? (image.offsetHeight * 1.2) / 2 : 0
    setPhotoPan({ x: Math.max(-maxX, Math.min(maxX, start.baseX + dx)), y: Math.max(-maxY, Math.min(maxY, start.baseY + dy)) })
  }

  const endPhotoPan = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (photoPanStart.current?.pointerId === event.pointerId) {
      photoPanStart.current = null
      setIsPhotoPanning(false)
    }
  }

  const avatarStyle = { borderRadius: '1.5rem' }

  return (
    <div className="site-shell min-h-screen font-sans">
      <div className="ambient-light" aria-hidden="true" />
      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-4 py-10 sm:px-8 lg:px-12">
        <section className="bento-frame">
          <header className="profile-panel">
            <div className="profile-copy">
              <h1>{profile.name}</h1>
              <p>{profile.bio}</p>
              <div className="profile-meta"><span>CREADOR DIGITAL</span><span>DESARROLLADOR WEB</span><span>DISEÑADOR DE APPS</span><span>TEC. ADMINISTRADOR</span></div>
            </div>
            <div className="profile-avatar" style={avatarStyle}>
              <img src={profile.avatarUrl} alt={profile.name} />
              <span className="avatar-caption">SALTA | ARGENTINA</span>
            </div>
            <span className="eyebrow hero-status"><span className="status-dot" /> Disponible para colaborar</span>
          </header>
          <div className="social-grid">
            {sortedBlocks.map((block, index) => (
              <div key={block.id} className="social-cell" style={{ animationDelay: `${index * 90}ms` }}>
                <Block block={{ ...block, gridColumn: undefined, gridRow: undefined }} />
              </div>
            ))}
          </div>
          <section className="gallery-section" aria-label="Galería de fotos">
            <div className="gallery-heading">
              <div><span className="gallery-kicker">MI BÓVEDA</span><h2>Sistemas y Apps Creadas</h2></div>
              <span className="gallery-count">06 / 06</span>
            </div>
            <div
              className="gallery-window"
              onPointerDown={startGalleryDrag}
              onPointerMove={moveGalleryDrag}
              onPointerUp={endGalleryDrag}
              onPointerCancel={endGalleryDrag}
            >
              <div className="gallery-drag-layer" ref={galleryLayerRef}>
              <div className="gallery-track" ref={galleryTrackRef}>
                {[...galleryPhotos, ...galleryPhotos].map((photo, index) => (
                  <button
                    className="gallery-card"
                    key={`${photo.local}-${index}`}
                    type="button"
                    aria-label={`Ampliar foto: ${photo.caption}`}
                    aria-hidden={index >= galleryPhotos.length}
                    tabIndex={index >= galleryPhotos.length ? -1 : 0}
                    onClick={() => {
                      if (!galleryDidDrag.current) {
                        setActivePhoto(photo)
                        setIsPhotoZoomed(false)
                        setIsPhotoPanning(false)
                      }
                    }}
                  >
                    <img src={photo.local} alt={photo.alt} loading={index > 2 ? 'lazy' : 'eager'} />
                    <span className="gallery-caption">{photo.caption}</span>
                  </button>
                ))}
              </div>
              </div>
            </div>
          </section>
        </section>
        <a className="contact-download" href="/contacto.vcf" download="contacto.vcf">
          <span className="contact-download-icon"><Phone size={17} /></span>
          <span>Guardar contacto</span>
          <span className="contact-download-hint">VCARD</span>
        </a>
        {activePhoto && (
          <div className="photo-modal" role="dialog" aria-modal="true" aria-label={activePhoto.caption} onClick={() => { setActivePhoto(null); setIsPhotoZoomed(false); setPhotoPan({ x: 0, y: 0 }); setPhotoZoomOrigin('50% 50%') }}>
            <button className="photo-modal-close" type="button" aria-label="Cerrar foto" onClick={() => { setActivePhoto(null); setIsPhotoZoomed(false); setPhotoPan({ x: 0, y: 0 }); setPhotoZoomOrigin('50% 50%') }}>×</button>
            <div className="photo-modal-content" onClick={event => event.stopPropagation()}>
              <div className="photo-modal-viewport">
                <button
                  type="button"
                        className={`photo-modal-image${isPhotoZoomed ? ' is-zoomed' : ''}${isPhotoPanning ? ' is-panning' : ''}`}
                  aria-label={isPhotoZoomed ? 'Reducir imagen' : 'Ampliar imagen'}
                  onPointerDown={startPhotoPan}
                  onPointerMove={movePhotoPan}
                  onPointerUp={endPhotoPan}
                  onPointerCancel={endPhotoPan}
                  onClick={event => {
                    if (photoDidPan.current) {
                      photoDidPan.current = false
                      return
                    }
                    const imageRect = photoImageRef.current?.getBoundingClientRect()
                    if (event.detail !== 0 && imageRect && (event.clientX < imageRect.left || event.clientX > imageRect.right || event.clientY < imageRect.top || event.clientY > imageRect.bottom)) return
                    if (isPhotoZoomed) {
                      setIsPhotoZoomed(false)
                      setPhotoPan({ x: 0, y: 0 })
                      setPhotoZoomOrigin('50% 50%')
                    } else {
                      const rect = photoImageRef.current?.getBoundingClientRect() || event.currentTarget.getBoundingClientRect()
                      const x = event.detail === 0 ? 50 : ((event.clientX - rect.left) / rect.width) * 100
                      const y = event.detail === 0 ? 50 : ((event.clientY - rect.top) / rect.height) * 100
                      setPhotoZoomOrigin(`${Math.max(0, Math.min(100, x))}% ${Math.max(0, Math.min(100, y))}%`)
                      setPhotoPan({ x: 0, y: 0 })
                      setIsPhotoZoomed(true)
                    }
                  }}
                >
                  <img
                    ref={photoImageRef}
                    className={`photo-modal-photo${isPhotoPanning ? ' is-panning' : ''}`}
                    style={{ transformOrigin: photoZoomOrigin, transform: `translate3d(${photoPan.x}px, ${photoPan.y}px, 0) scale(${isPhotoZoomed ? 2.2 : 1})` }}
                    src={activePhoto.local}
                    alt={activePhoto.alt}
                    draggable={false}
                  />
                </button>
              </div>
              <div className="photo-modal-details">
                <div className="photo-modal-caption">{activePhoto.caption}</div>
                <p className="photo-modal-comment">{activePhoto.comment}</p>
              </div>
            </div>
          </div>
        )}
        <footer className="site-footer"><span>PORTFOLIO ONLINE</span><span>Perez {profile.name}</span></footer>
      </main>
    </div>
  )
}


