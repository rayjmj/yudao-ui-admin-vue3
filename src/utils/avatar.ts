/** 内置企业风格默认头像（public/avatars/default/） */
export const DEFAULT_AVATAR_FILES = [
  'enterprise-01.svg',
  'enterprise-02.svg',
  'enterprise-03.svg',
  'enterprise-04.svg',
  'enterprise-05.svg',
  'enterprise-06.svg',
  'enterprise-07.svg',
  'enterprise-08.svg'
] as const

function joinPublicPath(base: string, relativePath: string): string {
  const p = relativePath.replace(/^\//, '')
  return `${base.replace(/\/$/, '')}/${p}`
}

/**
 * 将 public 目录下的资源转为可访问的绝对 URL（兼容 VITE_BASE_PATH 为子路径或完整 CDN 地址）
 */
export function resolvePublicAssetUrl(relativePath: string): string {
  const rawBase = import.meta.env.VITE_BASE_PATH || '/'
  const path = relativePath.replace(/^\//, '')
  if (rawBase.startsWith('http')) {
    return joinPublicPath(rawBase, path)
  }
  if (typeof window !== 'undefined') {
    const origin = window.location.origin
    const basePath = rawBase === '/' ? '' : rawBase.replace(/\/$/, '')
    return `${origin}${basePath}/${path}`
  }
  const basePath = rawBase === '/' ? '' : rawBase.replace(/\/$/, '')
  return basePath ? `${basePath}/${path}` : `/${path}`
}

export function getDefaultAvatarUrlList(): string[] {
  return DEFAULT_AVATAR_FILES.map((f) => resolvePublicAssetUrl(`avatars/default/${f}`))
}

export function getDeterministicDefaultAvatarUrl(seed: string): string {
  const list = getDefaultAvatarUrlList()
  if (!list.length) return ''
  const s = seed || '0'
  let h = 0
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  return list[Math.abs(h) % list.length]!
}

/** 无自定义头像时展示与种子用户稳定对应的默认头像 */
export function resolveUserAvatarUrl(
  avatar: string | undefined | null,
  seed: string
): string {
  const a = avatar?.trim()
  if (a) return a
  return getDeterministicDefaultAvatarUrl(seed)
}
