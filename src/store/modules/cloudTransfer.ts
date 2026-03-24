/**
 * 云盘传输任务 Store（上传/下载列表，与 App 端传输列表一致）
 *
 * 持久化策略：
 * - 任务完成（done/failed）时自动调 API 写入后端
 * - 页面加载时从后端拉取历史记录
 * - 进行中的任务仅在内存中管理（实时进度）
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as TransferRecordApi from '@/api/infra/cloud/transfer'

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

/** 后端状态映射 */
const STATUS_MAP_TO_BACKEND = { done: 2, failed: 3 } as const

export const useCloudTransferStore = defineStore('cloudTransfer', () => {
  const uploadTasks = ref<UploadTask[]>([])
  const downloadTasks = ref<DownloadTask[]>([])
  let uploadIdCounter = 0
  let downloadIdCounter = 0
  let historyLoaded = false

  /** 从后端加载历史记录（只加载已完成的） */
  const loadHistory = async () => {
    if (historyLoaded) return
    historyLoaded = true
    try {
      const [dlRes, ulRes] = await Promise.all([
        TransferRecordApi.getTransferRecordMyPage({ pageNo: 1, pageSize: 50, type: 1 }),
        TransferRecordApi.getTransferRecordMyPage({ pageNo: 1, pageSize: 50, type: 2 })
      ])
      const dlList = (dlRes?.list || []).map((r: TransferRecordApi.CloudTransferRecordVO) => ({
        id: `db-dl-${r.id}`,
        fileId: r.fileId || 0,
        fileName: r.fileName,
        fileSize: r.fileSize,
        status: r.status === 3 ? 'failed' : 'done',
        error: r.errorMsg,
        addTime: new Date(r.createTime).getTime(),
        creator: ''
      })) as DownloadTask[]
      const ulList = (ulRes?.list || []).map((r: TransferRecordApi.CloudTransferRecordVO) => ({
        id: `db-ul-${r.id}`,
        fileName: r.fileName,
        fileId: r.fileId,
        fileSize: r.fileSize,
        status: r.status === 3 ? 'failed' : 'done',
        error: r.errorMsg,
        addTime: new Date(r.createTime).getTime(),
        createTime: new Date(r.createTime).getTime(),
        creator: ''
      })) as UploadTask[]

      // 合并：内存中进行中的任务 + 后端历史记录
      const activeDownloads = downloadTasks.value.filter(
        (t) => t.status === 'downloading' || t.status === 'pending'
      )
      downloadTasks.value = [...activeDownloads, ...dlList].slice(0, 50)

      const activeUploads = uploadTasks.value.filter((t) => t.status === 'uploading')
      uploadTasks.value = [...activeUploads, ...ulList].slice(0, 50)
    } catch {
      // 静默失败，回退到纯内存模式
      historyLoaded = false
    }
  }

  /** 将完成/失败的任务持久化到后端 */
  const persistRecord = (
    type: 1 | 2,
    fileName: string,
    status: 'done' | 'failed',
    fileId?: number,
    fileSize?: number,
    error?: string
  ) => {
    TransferRecordApi.createTransferRecord({
      type,
      fileName,
      fileId,
      fileSize,
      status: STATUS_MAP_TO_BACKEND[status],
      errorMsg: error
    }).catch(() => {
      // 静默失败
    })
  }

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
    if (!task) return
    const prevStatus = task.status
    Object.assign(task, updates)
    // 状态变为终态时持久化
    if (prevStatus === 'uploading' && (task.status === 'done' || task.status === 'failed')) {
      persistRecord(2, task.fileName, task.status, task.fileId, task.fileSize, task.error)
    }
  }

  const removeUploadTask = (id: string) => {
    uploadTasks.value = uploadTasks.value.filter((t) => t.id !== id)
  }

  const clearUploadTasks = async () => {
    uploadTasks.value = []
    try {
      await TransferRecordApi.clearTransferRecords(2)
    } catch {
      // 静默失败
    }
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
    if (!task) return
    const prevStatus = task.status
    Object.assign(task, updates)
    // 状态变为终态时持久化
    if (
      (prevStatus === 'downloading' || prevStatus === 'pending') &&
      (task.status === 'done' || task.status === 'failed')
    ) {
      persistRecord(1, task.fileName, task.status, task.fileId, task.fileSize, task.error)
    }
  }

  const removeDownloadTask = (id: string) => {
    downloadTasks.value = downloadTasks.value.filter((t) => t.id !== id)
  }

  const clearDownloadTasks = async () => {
    downloadTasks.value = []
    try {
      await TransferRecordApi.clearTransferRecords(1)
    } catch {
      // 静默失败
    }
  }

  return {
    uploadTasks,
    downloadTasks,
    loadHistory,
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
