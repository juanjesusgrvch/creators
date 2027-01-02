import { useState, useEffect, useRef, useCallback } from 'react'
import { Youtube, Play, Loader2, Linkedin, Globe, Link as LinkIcon } from 'lucide-react'
import {
  SiX, SiInstagram, SiTiktok, SiYoutube, SiGithub, SiGitlab,
  SiFacebook, SiTwitch, SiDribbble, SiMedium, SiDevdotto, SiReddit,
  SiPinterest, SiThreads, SiBluesky, SiMastodon, SiSubstack, SiPatreon,
  SiKofi, SiBuymeacoffee, SiSnapchat, SiDiscord, SiTelegram, SiWhatsapp,
} from 'react-icons/si'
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

type SocialPlatform =
  | 'x' | 'instagram' | 'tiktok' | 'youtube' | 'github' | 'gitlab'
  | 'linkedin' | 'facebook' | 'twitch' | 'dribbble' | 'medium' | 'devto'
  | 'reddit' | 'pinterest' | 'threads' | 'bluesky' | 'mastodon' | 'substack'
  | 'patreon' | 'kofi' | 'buymeacoffee' | 'website' | 'snapchat' | 'discord'
  | 'telegram' | 'whatsapp' | 'custom'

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
  tiktok: { icon: SiTiktok, brandColor: '#FFFFFF', buildUrl: (h) => `https://tiktok.com/@${h}` },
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
              <iframe width="100%" height="100%" className="opacity-100 transition-all"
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
const profile = {
  name: 'CREATORS SRV',
  bio: 'Diseñadores de productos\ny servicios digitales para Empresas',
  avatarUrl: '/assets/avatar.jpeg',
  theme: 'light',
  primaryColor: 'blue',
  showBranding: true,
  analytics: { enabled: false, supabaseUrl: '' },
  socialAccounts: [],
}

const blocks: BlockData[] = [
  { id: 'jg54gyxoy', type: BlockType.SOCIAL, title: 'WhatsApp', content: 'https://wa.me/%2B5493878595719', colSpan: 2, rowSpan: 1, color: 'bg-emerald-500', textColor: 'text-brand', gridColumn: 1, gridRow: 1, socialPlatform: 'whatsapp', socialHandle: '+5493878595719', subtext: '+5493878595719' },
  { id: 'k2kiuetri', type: BlockType.SOCIAL, title: 'TikTok', content: 'https://www.tiktok.com/@creators.485', colSpan: 1, rowSpan: 1, color: 'bg-blue-500', textColor: 'text-brand', gridColumn: 1, gridRow: 2, socialPlatform: 'tiktok', socialHandle: 'creators.485', subtext: '@creators.485' },
  { id: '4iko14fpg', type: BlockType.SOCIAL, title: 'Instagram', content: 'https://www.instagram.com/creators.srv/', colSpan: 1, rowSpan: 1, color: 'bg-red-500', textColor: 'text-white', gridColumn: 2, gridRow: 2, socialPlatform: 'instagram', socialHandle: 'creators.srv', subtext: '@creators.srv' },
]

// Analytics hook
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
      const endpoint = config.supabaseUrl.replace(/\/+$/, '') + '/functions/v1/openbento-analytics-track'
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {})
    }

    track('page_view')
  }, [])
}

const sortedBlocks = [...blocks].sort((a, b) => {
  const aRow = a.gridRow ?? 999
  const bRow = b.gridRow ?? 999
  const aCol = a.gridColumn ?? 999
  const bCol = b.gridColumn ?? 999
  if (aRow !== bRow) return aRow - bRow
  return aCol - bCol
})

const galleryPhotos = [
  { local: '/images/web_contacto.jpeg', alt: 'Diseño web', caption: 'Página Web Empresarial', comment: 'Landing Page personalizada para empresas, Reúne información de servicios y formas de contacto en un solo lugar. Optimizada con técnicas de UX/UI para que las personas encuentren rápido lo que necesitan y puedan consultar sin vueltas. Se implementan sistemas de autenticación, ciberseguridad anti-spam y posicionamiento SEO' },
  { local: '/images/sistema_finanzas_personales.jpeg', alt: 'Sistema de finanzas personales', caption: 'Panel de Finanzas Personales', comment: 'Organiza ingresos y gastos para entender mejor el movimiento del dinero. El Usuario puede planificar con más claridad y tomar decisiones con información a mano. Se integra la inteligencia artificial en la recepcion de datos para que el Usuario no tenga necesidad de escribir a mano' },
  { local: '/images/sistema_resenas_online.jpeg', alt: 'Sistema de reseñas online', caption: 'Sistema de Reseñas Online', comment: 'Reúne opiniones y redirecciona reseñas negativas para evitar que impacten en su página de Google Maps para cuidar la imagen de su negocio. Se implementan funciones útiles como un catalogo para productos, promociones, redes sociales, compartir Wi-Fi o Alias Bancario' },
  { local: '/images/insignia-alias.jpeg', alt: 'Insignia Alias', caption: 'Insignia de Pared + Alias', comment: 'Diseño de insignia para identificar al Local. Se implementa el Sistema de Reseñas para que los clientes puedan dejar una opinión. Integrado con un chip NFC y código QR que enlaza al Sofware. Ayuda a aumentar el alcance mostrando una imagen de seguridad, confianza y profesionalismo.' },
  { local: '/images/soporte-alias.jpeg', alt: 'Soporte Alias', caption: 'Soporte de Escritorio + Alias', comment: 'Diseño de soporte para identificar al Local. Se implementa el Sistema de Reseñas para que los clientes puedan dejar una opinión. Integrado con un chip NFC y código QR que enlaza al Sofware. Ayuda a aumentar el alcance mostrando una imagen de seguridad, confianza y profesionalismo.' },
  { local: '/images/soporte-redes.jpeg', alt: 'Soporte Redes Sociales', caption: 'Soporte de Escritorio Personalizable', comment: 'Diseño de soporte para identificar al Local. Se implementa el Sistema de Reseñas para que los clientes puedan dejar una opinión. Integrado con un chip NFC y código QR que enlaza al Sofware u otro destino. Completamente personalizable para redireccionar a cualquier red social o Menú digital.' },
]

// 3 copias virtuales posicionadas por tarjeta individual -> cobertura total en móvil y desktop sin crear capas gigantes en Safari iOS
const GALLERY_COPIES = 3
const GALLERY_GAP = 10
const GALLERY_AUTO_SPEED = 40 // px/s

const gallerySlots = Array.from({ length: GALLERY_COPIES }, (_, copyIndex) =>
  galleryPhotos.map((photo, photoIndex) => ({
    photo,
    photoIndex,
    copyIndex,
    slotIndex: copyIndex * galleryPhotos.length + photoIndex,
  }))
).flat()

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

export default function App() {
  useAnalytics()

  // Gallery refs (sin re-renders en cada frame)
  const galleryWindowRef = useRef<HTMLDivElement>(null)
  const galleryTrackRef = useRef<HTMLDivElement>(null)
  const galleryCardRefs = useRef<Array<HTMLButtonElement | null>>([])
  const galleryImgRefs = useRef<Array<HTMLImageElement | null>>([])
  const galleryRatiosRef = useRef<number[]>(galleryPhotos.map(() => 1.25))
  const galleryOffsetsRef = useRef<number[]>(gallerySlots.map(() => 0))
  const galleryCycleWidthRef = useRef(0)
  const galleryMaxCardWidthRef = useRef(260)
  const galleryScrollRef = useRef(0)
  const galleryInertiaVxRef = useRef(0)
  const galleryDragVxRef = useRef(0)
  const gallerySpringPosRef = useRef(0)
  const gallerySpringVelRef = useRef(0)
  const galleryDragIntentRef = useRef<'none' | 'pending' | 'horizontal' | 'vertical'>('none')
  const galleryClickBlockedUntilRef = useRef(0)
  const galleryPointerRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    lastX: number
    lastTime: number
  } | null>(null)
  const layoutGalleryRef = useRef<() => void>(() => {})

  // Lightbox modal state
  const [activePhoto, setActivePhoto] = useState<(typeof galleryPhotos)[number] | null>(null)
  const activePhotoOpenRef = useRef(false)
  const [isPhotoZoomed, setIsPhotoZoomed] = useState(false)
  const [isPhotoPanning, setIsPhotoPanning] = useState(false)
  const [photoScale, setPhotoScale] = useState(1)
  const [photoZoomOrigin, setPhotoZoomOrigin] = useState('50% 50%')
  const [photoPan, setPhotoPan] = useState({ x: 0, y: 0 })
  const photoImageRef = useRef<HTMLImageElement>(null)
  const photoViewportRef = useRef<HTMLDivElement>(null)
  const photoPanStart = useRef<{ pointerId: number; x: number; y: number; baseX: number; baseY: number } | null>(null)
  const photoDidPan = useRef(false)
  const photoPointers = useRef(new Map<number, { x: number; y: number }>())
  const photoPinchStart = useRef<{ distance: number; scale: number } | null>(null)

  const closeActivePhoto = useCallback(() => {
    setActivePhoto(null)
    setIsPhotoZoomed(false)
    setIsPhotoPanning(false)
    setPhotoScale(1)
    setPhotoZoomOrigin('50% 50%')
    setPhotoPan({ x: 0, y: 0 })
    photoPanStart.current = null
    photoPointers.current.clear()
    photoPinchStart.current = null
  }, [])

  const openGalleryPhoto = useCallback((photo: (typeof galleryPhotos)[number]) => {
    setActivePhoto(photo)
    setIsPhotoZoomed(false)
    setIsPhotoPanning(false)
    setPhotoScale(1)
    setPhotoPan({ x: 0, y: 0 })
    setPhotoZoomOrigin('50% 50%')
  }, [])

  // Bloquea el scroll del fondo cuando el modal está abierto y pausa el auto-play
  useEffect(() => {
    activePhotoOpenRef.current = Boolean(activePhoto)
    if (!activePhoto) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeActivePhoto()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [activePhoto, closeActivePhoto])

  // Motor principal del carrusel infinito con soporte nativo 4:5 y 16:9 + drag elástico
  useEffect(() => {
    const windowEl = galleryWindowRef.current
    const trackEl = galleryTrackRef.current
    if (!windowEl || !trackEl) return

    const paintCards = () => {
      const cycleWidth = galleryCycleWidthRef.current
      if (cycleWidth <= 0) return

      const wrapMargin = galleryMaxCardWidthRef.current + 48
      const scroll = galleryScrollRef.current
      const spring = gallerySpringPosRef.current
      const hasElastic = Math.abs(spring) > 0.06
      const skewDeg = clamp(-spring * 0.16, -3.2, 3.2)
      const stretchX = 1 + Math.min(0.048, Math.abs(spring) * 0.0024)
      const elasticGapDelta = clamp(Math.abs(spring) * 0.18, 0, 4)

      for (let i = 0; i < gallerySlots.length; i++) {
        const card = galleryCardRefs.current[i]
        if (!card) continue
        const baseOffset = galleryOffsetsRef.current[i]
        let x = ((baseOffset + scroll) % cycleWidth + cycleWidth) % cycleWidth
        if (x > cycleWidth - wrapMargin) {
          x -= cycleWidth
        }
        // Ligero desplazamiento extra según dirección del tirón para sensación elástica
        const elasticNudge = hasElastic ? Math.sign(spring) * elasticGapDelta * 0.25 : 0
        card.style.transform = hasElastic
          ? `translate3d(${(x + elasticNudge).toFixed(2)}px, 0, 0) skewX(${skewDeg.toFixed(2)}deg) scaleX(${stretchX.toFixed(4)})`
          : `translate3d(${x.toFixed(2)}px, 0, 0)`
      }
    }

    const layoutGallery = () => {
      const viewW = windowEl.clientWidth || window.innerWidth || 375
      const cardH = trackEl.clientHeight || 190
      // Espacio reservado para el caption + paddings verticales de la tarjeta
      const captionAndPadding = 40
      const mediaH = Math.max(96, cardH - captionAndPadding)
      const minCardW = Math.max(134, Math.round(mediaH * 0.8))
      const maxCardW = Math.max(minCardW + 40, Math.min(360, Math.round(viewW * 0.82)))

      let cursor = 0
      let maxW = minCardW
      const offsets: number[] = new Array(gallerySlots.length)

      for (let i = 0; i < gallerySlots.length; i++) {
        const { photoIndex } = gallerySlots[i]
        const ratio = galleryRatiosRef.current[photoIndex] || 1.25
        // Ancho exacto según formato real (4:5 o 16:9) + 12px de aire lateral
        const idealW = Math.round(mediaH * ratio) + 12
        const cardW = clamp(idealW, minCardW, maxCardW)

        const card = galleryCardRefs.current[i]
        if (card) {
          card.style.width = `${cardW}px`
        }
        offsets[i] = cursor
        cursor += cardW + GALLERY_GAP
        if (cardW > maxW) maxW = cardW
      }

      const prevCycle = galleryCycleWidthRef.current
      if (prevCycle > 0 && cursor > 0) {
        // Conserva la fase visual exacta al redimensionar o rotar pantalla
        const normalized = ((galleryScrollRef.current % prevCycle) + prevCycle) % prevCycle
        galleryScrollRef.current = (normalized / prevCycle) * cursor
      }

      galleryOffsetsRef.current = offsets
      galleryCycleWidthRef.current = cursor
      galleryMaxCardWidthRef.current = maxW
      paintCards()
    }

    layoutGalleryRef.current = layoutGallery

    // Leer dimensiones de imágenes que ya estuvieran cacheadas al montar
    for (let i = 0; i < galleryPhotos.length; i++) {
      const img = galleryImgRefs.current[i]
      if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
        galleryRatiosRef.current[i] = img.naturalWidth / img.naturalHeight
      }
    }

    layoutGallery()

    // Evita que Safari/Notion robe el gesto cuando ya confirmamos arrastre horizontal
    const preventHorizontalTouchScroll = (event: TouchEvent) => {
      if (galleryDragIntentRef.current === 'horizontal') {
        event.preventDefault()
      }
    }
    windowEl.addEventListener('touchmove', preventHorizontalTouchScroll, { passive: false })

    const handleWindowPointerMove = (event: PointerEvent) => {
      const pointer = galleryPointerRef.current
      if (!pointer || pointer.pointerId !== event.pointerId) return

      const dx = event.clientX - pointer.startX
      const dy = event.clientY - pointer.startY

      if (galleryDragIntentRef.current === 'pending') {
        if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx) * 1.15) {
          galleryDragIntentRef.current = 'vertical'
          galleryPointerRef.current = null
          windowEl.classList.remove('is-dragging')
          return
        }
        if (Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy)) {
          galleryDragIntentRef.current = 'horizontal'
          windowEl.classList.add('is-dragging')
          pointer.lastX = event.clientX
          pointer.lastTime = performance.now()
          return
        }
        return
      }

      if (galleryDragIntentRef.current !== 'horizontal') return

      const now = performance.now()
      const stepX = event.clientX - pointer.lastX
      const dtMs = Math.max(4, now - pointer.lastTime)
      pointer.lastX = event.clientX
      pointer.lastTime = now

      const instantVx = clamp((stepX / dtMs) * 1000, -2400, 2400)
      galleryDragVxRef.current = galleryDragVxRef.current * 0.45 + instantVx * 0.55
      galleryScrollRef.current += stepX
      paintCards()
    }

    const finishPointerDrag = (event: PointerEvent) => {
      const pointer = galleryPointerRef.current
      if (!pointer || pointer.pointerId !== event.pointerId) return

      const wasHorizontal = galleryDragIntentRef.current === 'horizontal'
      galleryPointerRef.current = null
      galleryDragIntentRef.current = 'none'
      windowEl.classList.remove('is-dragging')

      if (wasHorizontal) {
        galleryClickBlockedUntilRef.current = performance.now() + 260
        // Transfiere la velocidad del dedo a la inercia elástica al soltar
        galleryInertiaVxRef.current = clamp(galleryDragVxRef.current, -2200, 2200)
      }
      galleryDragVxRef.current = 0
    }

    window.addEventListener('pointermove', handleWindowPointerMove)
    window.addEventListener('pointerup', finishPointerDrag)
    window.addEventListener('pointercancel', finishPointerDrag)

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let animationFrame = 0
    let lastFrameTime = 0

    const animate = (time: number) => {
      if (lastFrameTime === 0) lastFrameTime = time
      const dt = Math.min(0.05, Math.max(0.001, (time - lastFrameTime) / 1000))
      lastFrameTime = time

      const isDraggingHorizontal = galleryDragIntentRef.current === 'horizontal'
      let targetElastic = 0

      if (isDraggingHorizontal) {
        // Estiramiento elástico proporcional a la fuerza del arrastre
        targetElastic = clamp(galleryDragVxRef.current * 0.015, -20, 20)
        // Decae suavemente si el usuario mantiene el dedo quieto apoyado
        galleryDragVxRef.current *= Math.exp(-10 * dt)
      } else {
        if (Math.abs(galleryInertiaVxRef.current) > 4) {
          galleryScrollRef.current += galleryInertiaVxRef.current * dt
          galleryInertiaVxRef.current *= Math.exp(-3.4 * dt)
          targetElastic = clamp(galleryInertiaVxRef.current * 0.006, -10, 10)
        } else {
          galleryInertiaVxRef.current = 0
          if (!prefersReducedMotion.matches && !activePhotoOpenRef.current && galleryCycleWidthRef.current > 0) {
            galleryScrollRef.current -= GALLERY_AUTO_SPEED * dt
          }
        }
      }

      // Resorte armónico amortiguado con sub-pasos estables para el rebote elástico
      const subSteps = Math.max(1, Math.ceil(dt / 0.016))
      const subDt = dt / subSteps
      const stiffness = 190
      const damping = 15
      for (let s = 0; s < subSteps; s++) {
        const force = (targetElastic - gallerySpringPosRef.current) * stiffness
        gallerySpringVelRef.current += (force - gallerySpringVelRef.current * damping) * subDt
        gallerySpringPosRef.current += gallerySpringVelRef.current * subDt
      }
      if (!isDraggingHorizontal && Math.abs(targetElastic) < 0.01 && Math.abs(gallerySpringPosRef.current) < 0.04 && Math.abs(gallerySpringVelRef.current) < 0.04) {
        gallerySpringPosRef.current = 0
        gallerySpringVelRef.current = 0
      }

      // Mantiene el acumulador numérico acotado
      const cycle = galleryCycleWidthRef.current
      if (cycle > 0 && Math.abs(galleryScrollRef.current) > cycle * 10) {
        galleryScrollRef.current = ((galleryScrollRef.current % cycle) + cycle) % cycle
      }

      paintCards()
      animationFrame = window.requestAnimationFrame(animate)
    }

    animationFrame = window.requestAnimationFrame(animate)

    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(layoutGallery) : undefined
    observer?.observe(windowEl)
    observer?.observe(trackEl)
    window.addEventListener('resize', layoutGallery)
    window.addEventListener('orientationchange', layoutGallery)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      observer?.disconnect()
      windowEl.removeEventListener('touchmove', preventHorizontalTouchScroll)
      window.removeEventListener('pointermove', handleWindowPointerMove)
      window.removeEventListener('pointerup', finishPointerDrag)
      window.removeEventListener('pointercancel', finishPointerDrag)
      window.removeEventListener('resize', layoutGallery)
      window.removeEventListener('orientationchange', layoutGallery)
    }
  }, [])

  const handleGalleryImageLoad = useCallback((photoIndex: number, img: HTMLImageElement) => {
    if (!img.naturalWidth || !img.naturalHeight) return
    const ratio = img.naturalWidth / img.naturalHeight
    const prev = galleryRatiosRef.current[photoIndex]
    if (!prev || Math.abs(prev - ratio) > 0.01) {
      galleryRatiosRef.current[photoIndex] = ratio
      layoutGalleryRef.current()
    }
  }, [])

  const startGalleryDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    galleryInertiaVxRef.current = 0
    galleryDragVxRef.current = 0
    galleryDragIntentRef.current = 'pending'
    galleryPointerRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: performance.now(),
    }
  }

  // Lightbox zoom & pan helpers
  const getPhotoPanBounds = (scale: number, origin = photoZoomOrigin) => {
    const image = photoImageRef.current
    const viewport = photoViewportRef.current
    if (!image || !viewport) return { minX: 0, maxX: 0, minY: 0, maxY: 0 }
    const [originX = 50, originY = 50] = origin.split(' ').map(value => Number.parseFloat(value))
    const axisBounds = (viewSize: number, imageSize: number, originPercent: number) => {
      const start = (viewSize - imageSize) / 2 + imageSize * (originPercent / 100) * (1 - scale)
      const scaledSize = imageSize * scale
      if (scaledSize <= viewSize) return { min: 0, max: 0 }
      return { min: viewSize - start - scaledSize, max: -start }
    }
    const x = axisBounds(viewport.clientWidth, image.offsetWidth, originX)
    const y = axisBounds(viewport.clientHeight, image.offsetHeight, originY)
    return { minX: x.min, maxX: x.max, minY: y.min, maxY: y.max }
  }

  const startPhotoPan = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    photoPointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    photoDidPan.current = false
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Ignore capture errors on synthetic pointers
    }

    if (photoPointers.current.size >= 2) {
      const [a, b] = Array.from(photoPointers.current.values()).slice(-2)
      const distance = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y))
      photoPinchStart.current = { distance, scale: photoScale }
      photoPanStart.current = null
      photoDidPan.current = true
      setIsPhotoPanning(true)
      if (photoScale <= 1.01) {
        const imageRect = photoImageRef.current?.getBoundingClientRect()
        if (imageRect) {
          const centerX = (a.x + b.x) / 2
          const centerY = (a.y + b.y) / 2
          const x = ((centerX - imageRect.left) / imageRect.width) * 100
          const y = ((centerY - imageRect.top) / imageRect.height) * 100
          setPhotoZoomOrigin(`${clamp(x, 0, 100)}% ${clamp(y, 0, 100)}%`)
        }
        setPhotoPan({ x: 0, y: 0 })
      }
      return
    }

    photoPinchStart.current = null
    if (isPhotoZoomed) {
      photoPanStart.current = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        baseX: photoPan.x,
        baseY: photoPan.y,
      }
      setIsPhotoPanning(true)
    } else {
      photoPanStart.current = null
    }
  }

  const movePhotoPan = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!photoPointers.current.has(event.pointerId)) return
    photoPointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })

    if (photoPointers.current.size >= 2 && photoPinchStart.current) {
      const [a, b] = Array.from(photoPointers.current.values()).slice(-2)
      const distance = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y))
      const nextScale = clamp((photoPinchStart.current.scale * distance) / photoPinchStart.current.distance, 1, 4)
      setPhotoScale(nextScale)
      setIsPhotoZoomed(nextScale > 1.01)
      photoDidPan.current = true
      if (nextScale <= 1.01) {
        setPhotoPan({ x: 0, y: 0 })
      } else {
        const bounds = getPhotoPanBounds(nextScale)
        setPhotoPan(current => ({
          x: clamp(current.x, bounds.minX, bounds.maxX),
          y: clamp(current.y, bounds.minY, bounds.maxY),
        }))
      }
      return
    }

    const start = photoPanStart.current
    if (!isPhotoZoomed || !start || start.pointerId !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) + Math.abs(dy) > 4) photoDidPan.current = true
    const bounds = getPhotoPanBounds(photoScale)
    setPhotoPan({
      x: clamp(start.baseX + dx, bounds.minX, bounds.maxX),
      y: clamp(start.baseY + dy, bounds.minY, bounds.maxY),
    })
  }

  const endPhotoPan = (event: React.PointerEvent<HTMLDivElement>) => {
    photoPointers.current.delete(event.pointerId)
    if (photoPinchStart.current) {
      photoPinchStart.current = null
      const remaining = Array.from(photoPointers.current.entries())[0]
      if (remaining && isPhotoZoomed) {
        photoPanStart.current = {
          pointerId: remaining[0],
          x: remaining[1].x,
          y: remaining[1].y,
          baseX: photoPan.x,
          baseY: photoPan.y,
        }
        setIsPhotoPanning(true)
      } else {
        photoPanStart.current = null
        setIsPhotoPanning(false)
      }
    } else if (photoPanStart.current?.pointerId === event.pointerId) {
      photoPanStart.current = null
      if (photoPointers.current.size === 0) setIsPhotoPanning(false)
    }
  }

  const togglePhotoZoomAt = (clientX?: number, clientY?: number) => {
    if (isPhotoZoomed) {
      setIsPhotoZoomed(false)
      setPhotoScale(1)
      setPhotoPan({ x: 0, y: 0 })
      setPhotoZoomOrigin('50% 50%')
      return
    }
    const rect = photoImageRef.current?.getBoundingClientRect()
    if (rect && clientX !== undefined && clientY !== undefined) {
      const x = ((clientX - rect.left) / rect.width) * 100
      const y = ((clientY - rect.top) / rect.height) * 100
      setPhotoZoomOrigin(`${clamp(x, 0, 100)}% ${clamp(y, 0, 100)}%`)
    } else {
      setPhotoZoomOrigin('50% 50%')
    }
    setPhotoPan({ x: 0, y: 0 })
    setIsPhotoZoomed(true)
    setPhotoScale(2.2)
  }

  const avatarStyle = { borderRadius: '1.5rem' }

  return (
    <div className="site-shell min-h-screen font-sans">
      <div className="ambient-light" aria-hidden="true" />
      <main className="page-main relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-4 py-10 sm:px-8 lg:px-12">
        <section className="bento-frame">
          <header className="profile-panel">
            <div className="profile-copy">
              <h1>{profile.name}</h1>
              <p>{profile.bio}</p>
              <div className="profile-meta">
                <span>SOFTWARE DE VENTAS</span>
                <span>MARKETING</span>
                <span>DISEÑO DE APPS</span>
                <span>DESARROLLO DE PRODUCTOS</span>
              </div>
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

          <span className="gallery-kicker">Ingresa en nuestras redes para ver cómo trabajamos día a día</span>

          <section className="gallery-section" aria-label="Galería de fotos">
            <div className="gallery-heading">
              <div>
                <h2>NUESTROS PRODUCTOS y SERVICIOS</h2>
                <p className="gallery-subtitle">Haz clic para más detalles</p>
              </div>
              <span className="gallery-count">ver {galleryPhotos.length}</span>
            </div>

            <div
              ref={galleryWindowRef}
              className="gallery-window"
              onPointerDown={startGalleryDrag}
            >
              <div className="gallery-track" ref={galleryTrackRef}>
                {gallerySlots.map(({ photo, photoIndex, copyIndex, slotIndex }) => (
                  <button
                    key={`${photo.local}-${copyIndex}`}
                    ref={el => { galleryCardRefs.current[slotIndex] = el }}
                    className="gallery-card"
                    type="button"
                    aria-hidden={copyIndex !== 0}
                    tabIndex={copyIndex === 0 ? 0 : -1}
                    aria-label={`Ampliar foto: ${photo.caption}`}
                    onClick={() => {
                      if (performance.now() >= galleryClickBlockedUntilRef.current) {
                        openGalleryPhoto(photo)
                      }
                    }}
                  >
                    <div className="gallery-media">
                      <img
                        ref={copyIndex === 0 ? (el => { galleryImgRefs.current[photoIndex] = el }) : undefined}
                        src={photo.local}
                        alt={photo.alt}
                        loading="eager"
                        decoding="async"
                        draggable={false}
                        onLoad={event => handleGalleryImageLoad(photoIndex, event.currentTarget)}
                      />
                    </div>
                    <span className="gallery-caption">{photo.caption}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </section>

        <a className="contact-download catalog-link" href="https://wa.me/c/5493878595719" target="_blank" rel="noopener noreferrer">
          <span>PERSONALICEMOS MI PRODUCTO</span>
        </a>

        {activePhoto && (
          <div
            className="photo-modal"
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.caption}
            onClick={closeActivePhoto}
          >
            <button
              className="photo-modal-close"
              type="button"
              aria-label="Cerrar foto"
              onClick={closeActivePhoto}
            >
              ×
            </button>

            <div className="photo-modal-content" onClick={event => event.stopPropagation()}>
              <div className="photo-modal-viewport" ref={photoViewportRef}>
                <div
                  role="button"
                  tabIndex={0}
                  className={`photo-modal-image${isPhotoZoomed ? ' is-zoomed' : ''}${isPhotoPanning ? ' is-panning' : ''}`}
                  aria-label={isPhotoZoomed ? 'Reducir imagen' : 'Ampliar imagen'}
                  onPointerDown={startPhotoPan}
                  onPointerMove={movePhotoPan}
                  onPointerUp={endPhotoPan}
                  onPointerCancel={endPhotoPan}
                  onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      togglePhotoZoomAt()
                    }
                  }}
                  onClick={event => {
                    if (photoDidPan.current) {
                      photoDidPan.current = false
                      return
                    }
                    const imageRect = photoImageRef.current?.getBoundingClientRect()
                    if (
                      event.detail !== 0 &&
                      imageRect &&
                      (event.clientX < imageRect.left ||
                        event.clientX > imageRect.right ||
                        event.clientY < imageRect.top ||
                        event.clientY > imageRect.bottom)
                    ) {
                      return
                    }
                    togglePhotoZoomAt(
                      event.detail === 0 ? undefined : event.clientX,
                      event.detail === 0 ? undefined : event.clientY
                    )
                  }}
                >
                  <img
                    ref={photoImageRef}
                    className={`photo-modal-photo${isPhotoPanning ? ' is-panning' : ''}`}
                    style={{
                      transformOrigin: photoZoomOrigin,
                      transform: `translate3d(${photoPan.x}px, ${photoPan.y}px, 0) scale(${photoScale})`,
                    }}
                    src={activePhoto.local}
                    alt={activePhoto.alt}
                    draggable={false}
                  />
                </div>
              </div>

              <div className="photo-modal-details">
                <div className="photo-modal-caption">{activePhoto.caption}</div>
                <p className="photo-modal-comment">{activePhoto.comment}</p>
              </div>
            </div>
          </div>
        )}

        <footer className="site-footer">
          <span>CONTACTANOS YA</span>
          <a className="footer-credit" href="https://juan-jesus-bento-vercel.vercel.app/">
            Desarrollado por {profile.name}
          </a>
        </footer>
      </main>
    </div>
  )
}