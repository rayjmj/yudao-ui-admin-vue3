/**
 * 云盘管理 - 文件图标映射
 */

/** 文件扩展名到图标的映射 */
export const FILE_ICONS: Record<string, string> = {
  // 文档类
  doc: 'mdi:file-word',
  docx: 'mdi:file-word',
  xls: 'mdi:file-excel',
  xlsx: 'mdi:file-excel',
  ppt: 'mdi:file-powerpoint',
  pptx: 'mdi:file-powerpoint',
  pdf: 'mdi:file-pdf-box',
  txt: 'mdi:file-document',
  rtf: 'mdi:file-document',
  odt: 'mdi:file-document',
  ods: 'mdi:file-document',
  odp: 'mdi:file-document',

  // 图片类
  jpg: 'mdi:file-image',
  jpeg: 'mdi:file-image',
  png: 'mdi:file-image',
  gif: 'mdi:file-image',
  bmp: 'mdi:file-image',
  webp: 'mdi:file-image',
  svg: 'mdi:file-image',
  ico: 'mdi:file-image',
  psd: 'mdi:file-image',
  ai: 'mdi:file-image',

  // 视频类
  mp4: 'mdi:file-video',
  avi: 'mdi:file-video',
  mov: 'mdi:file-video',
  wmv: 'mdi:file-video',
  flv: 'mdi:file-video',
  mkv: 'mdi:file-video',
  webm: 'mdi:file-video',

  // 音频类
  mp3: 'mdi:file-music',
  wav: 'mdi:file-music',
  ogg: 'mdi:file-music',
  flac: 'mdi:file-music',
  aac: 'mdi:file-music',
  wma: 'mdi:file-music',

  // 压缩包
  zip: 'mdi:folder-zip',
  rar: 'mdi:folder-zip',
  '7z': 'mdi:folder-zip',
  tar: 'mdi:folder-zip',
  gz: 'mdi:folder-zip',
  bz2: 'mdi:folder-zip',

  // 代码类
  js: 'mdi:language-javascript',
  ts: 'mdi:language-typescript',
  vue: 'mdi:vuejs',
  jsx: 'mdi:react',
  tsx: 'mdi:react',
  html: 'mdi:language-html5',
  css: 'mdi:language-css3',
  scss: 'mdi:sass',
  less: 'mdi:sass',
  json: 'mdi:code-json',
  xml: 'mdi:file-xml-box',
  yaml: 'mdi:file-code',
  yml: 'mdi:file-code',
  md: 'mdi:language-markdown',
  py: 'mdi:language-python',
  java: 'mdi:language-java',
  go: 'mdi:language-go',
  rs: 'mdi:language-rust',
  c: 'mdi:language-c',
  cpp: 'mdi:language-cpp',
  cs: 'mdi:language-csharp',
  php: 'mdi:language-php',
  rb: 'mdi:language-ruby',
  swift: 'mdi:language-swift',
  kt: 'mdi:language-kotlin',
  sql: 'mdi:database',
  sh: 'mdi:bash',
  bat: 'mdi:console',

  // 可执行文件
  exe: 'mdi:application',
  msi: 'mdi:application',
  dmg: 'mdi:apple',
  apk: 'mdi:android',
  ipa: 'mdi:apple-ios',

  // 字体文件
  ttf: 'mdi:format-font',
  otf: 'mdi:format-font',
  woff: 'mdi:format-font',
  woff2: 'mdi:format-font',

  // 其他
  log: 'mdi:file-document',
  csv: 'mdi:file-delimited',
  ini: 'mdi:file-cog',
  config: 'mdi:file-cog',
  env: 'mdi:file-cog'
}

/** 默认文件图标 */
export const DEFAULT_FILE_ICON = 'mdi:file'

/** 文件夹图标 */
export const FOLDER_ICON = 'ep:folder'
export const FOLDER_OPEN_ICON = 'ep:folder-opened'

/** 根据扩展名获取图标 */
export const getFileIcon = (extension: string): string => {
  const ext = extension.toLowerCase().replace('.', '')
  return FILE_ICONS[ext] || DEFAULT_FILE_ICON
}

/** 文件类型颜色映射 */
export const FILE_TYPE_COLORS: Record<string, string> = {
  // 文档
  doc: '#2b579a',
  docx: '#2b579a',
  xls: '#217346',
  xlsx: '#217346',
  ppt: '#d24726',
  pptx: '#d24726',
  pdf: '#f40f02',

  // 图片
  jpg: '#4caf50',
  jpeg: '#4caf50',
  png: '#4caf50',
  gif: '#4caf50',

  // 视频
  mp4: '#ff5722',
  avi: '#ff5722',
  mov: '#ff5722',

  // 音频
  mp3: '#9c27b0',
  wav: '#9c27b0',

  // 压缩包
  zip: '#ffc107',
  rar: '#ffc107',
  '7z': '#ffc107',

  // 代码
  js: '#f7df1e',
  ts: '#3178c6',
  vue: '#42b883',
  html: '#e34f26',
  css: '#1572b6'
}

/** 默认颜色 */
export const DEFAULT_FILE_COLOR = '#909399'

/** 根据扩展名获取颜色 */
export const getFileColor = (extension: string): string => {
  const ext = extension.toLowerCase().replace('.', '')
  return FILE_TYPE_COLORS[ext] || DEFAULT_FILE_COLOR
}
