/**
 * 云盘传输任务 Store（上传/下载列表，与 App 端传输列表一致）
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'

export type UploadTask = {
  id: string
  fileName: string
  status: 'uploading' | 'done' | 'failed'
  progress?: number
  error?: string
  addTime: number
  fileId?: number
  fileSize?: number
  createTime?: number
  creator?: string
}

export type DownloadTask = {
  id: string
  fileId: number
  fileName: string
  fileSize?: number
  status: 'pending' | 'downloading' | 'done' | 'failed'
  progress?: number
  error?: string
  addTime: number
  creator?: string
}

export const useCloudTransferStore = defineStore('cloudTransfer', () => {
  const uploadTasks = ref<UploadTask[]>([])
  const downloadTasks = ref<DownloadTask[]>([])
  let uploadIdCounter = 0
  let downloadIdCounter = 0

  const addUploadTask = (fileName: string): string => {
    const id = `upload-${Date.now()}-${++uploadIdCounter}`
    uploadTasks.value = [
      { id, fileName, status: 'uploading', progress: 0, addTime: Date.now() },
      ...uploadTasks.value
    ].slice(0, 50)
    return id
  }

  const updateUploadTask = (
    id: string,
    updates: Partial<Pick<UploadTask, 'status' | 'progress' | 'error' | 'fileId' | 'fileSize' | 'createTime' | 'creator'>>
  ) => {
    const task = uploadTasks.value.find((t) => t.id === id)
    if (task) Object.assign(task, updates)
  }

  const removeUploadTask = (id: string) => {
    uploadTasks.value = uploadTasks.value.filter((t) => t.id !== id)
  }

  const clearUploadTasks = () => {
    uploadTasks.value = []
  }

  const addDownloadTask = (fileId: number, fileName: string, fileSize?: number, creator?: string): string => {
    const id = `download-${fileId}-${Date.now()}-${++downloadIdCounter}`
    downloadTasks.value = [
      {
        id,
        fileId,
        fileName,
        fileSize,
        creator,
        status: 'downloading',
        progress: 0,
        addTime: Date.now()
      },
      ...downloadTasks.value
    ].slice(0, 50)
    return id
  }

  const updateDownloadTask = (
    id: string,
    updates: Partial<Pick<DownloadTask, 'status' | 'progress' | 'error' | 'creator'>>
  ) => {
    const task = downloadTasks.value.find((t) => t.id === id)
    if (task) Object.assign(task, updates)
  }

  const removeDownloadTask = (id: string) => {
    downloadTasks.value = downloadTasks.value.filter((t) => t.id !== id)
  }

  const clearDownloadTasks = () => {
    downloadTasks.value = []
  }

  return {
    uploadTasks,
    downloadTasks,
    addUploadTask,
    updateUploadTask,
    removeUploadTask,
    clearUploadTasks,
    addDownloadTask,
    updateDownloadTask,
    removeDownloadTask,
    clearDownloadTasks
  }
})
