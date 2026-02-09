/**
 * 云盘文件下载工具
 */

/**
 * 通过 fetch + blob 强制下载文件
 * 解决跨域CDN链接直接打开而非下载的问题
 * @param url 文件URL
 * @param filename 下载的文件名
 */
export const downloadFile = async (url: string, filename: string): Promise<void> => {
  try {
    ElMessage.info('正在准备下载...')
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const blob = await response.blob()
    const blobUrl = window.URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = blobUrl
    link.download = filename
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    
    // 清理
    document.body.removeChild(link)
    window.URL.revokeObjectURL(blobUrl)
    ElMessage.success('下载已开始')
  } catch (err) {
    console.error('Fetch 下载失败，尝试直接下载', err)
    // 降级方案：使用 a 标签 download 属性
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.target = '_blank'
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

/**
 * 批量下载文件
 * @param files 文件列表 [{url, name}]
 */
export const downloadFiles = async (files: { url: string; name: string }[]): Promise<void> => {
  if (files.length === 0) return
  
  if (files.length === 1) {
    await downloadFile(files[0].url, files[0].name)
    return
  }
  
  // 批量下载：逐个下载（间隔500ms避免浏览器拦截）
  ElMessage.info(`正在下载 ${files.length} 个文件...`)
  for (let i = 0; i < files.length; i++) {
    await downloadFile(files[i].url, files[i].name)
    if (i < files.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 500))
    }
  }
}
