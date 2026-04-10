<template>
  <div class="cloud-drive-container">
    <!-- 左侧面板 -->
    <div class="folder-tree-panel">
      <!-- 部门选择（仅管理员可见） -->
      <div v-if="canManageAllDepts" class="dept-selector">
        <el-select
          v-model="currentDeptId"
          :placeholder="t('cloud.folderForm.selectDeptPlaceholder')"
          clearable
          filterable
          @change="handleDeptChange"
        >
          <el-option
            v-for="dept in deptList"
            :key="dept.id"
            :label="dept.name"
            :value="dept.id"
          />
        </el-select>
      </div>

      <div class="panel-header">
        <span class="panel-title">{{ t('cloud.nav.deptDrive') }}</span>
      </div>
      <div class="tree-wrapper">
        <!-- 全部文件按钮 -->
        <div
          class="all-files-item"
          :class="{ active: !currentFolderId }"
          @click="handleSelectAllFiles"
        >
          <Icon icon="ep:files" class="item-icon" />
          <span>{{ t('cloud.nav.allFiles') }}</span>
        </div>
        <!-- 文件夹树 -->
        <CloudFolderTree
          ref="folderTreeRef"
          :space-type="SPACE_TYPE.DEPARTMENT"
          :dept-id="currentDeptId"
          :draggable="true"
          @node-click="handleFolderClick"
          @create-folder="handleCreateFolder"
          @rename-folder="handleRenameFolder"
          @delete-folder="handleDeleteFolder"
        />
      </div>
    </div>

    <!-- 右侧文件列表 -->
    <div class="file-list-panel">
      <!-- 面包屑导航 -->
        <CloudBreadcrumb
          :path="breadcrumbPath"
          :space-type="SPACE_TYPE.DEPARTMENT"
          :root-label="t('cloud.nav.deptDrive')"
          @navigate="handleBreadcrumbNavigate"
        />

      <!-- 文件列表 -->
      <CloudFileList
        ref="fileListRef"
        :folders="folders"
        :files="files"
        :loading="loading"
        :space-type="SPACE_TYPE.DEPARTMENT"
        @upload="handleUpload"
        @new-folder="handleNewFolder"
        @open-folder="handleOpenFolder"
        @preview="handlePreview"
        @download="handleDownload"
        @share="handleShare"
        @rename="handleRename"
        @permission="handlePermission"
        @move="handleMove"
        @copy="handleCopy"
        @delete="handleDelete"
        @search="handleSearch"
      />
    </div>

    <!-- 上传对话框 -->
    <CloudUploadDialog
      ref="uploadDialogRef"
      :folder-id="currentFolderId"
      :space-type="SPACE_TYPE.DEPARTMENT"
      :dept-id="currentDeptId"
      @success="refreshList"
    />

    <!-- 文件夹表单 -->
    <CloudFolderForm ref="folderFormRef" @success="handleFolderFormSuccess" />

    <!-- 分享对话框 -->
    <CloudShareDialog ref="shareDialogRef" @success="refreshList" />

    <!-- 文件预览 -->
    <CloudFilePreview ref="filePreviewRef" />

    <!-- 移动对话框 -->
    <Dialog v-model="moveDialogVisible" :title="t('cloud.moveDialog.title')" width="400px">
      <div class="move-dialog">
        <el-tree
          ref="moveTreeRef"
          :data="moveTreeData"
          :props="{ label: 'name', children: 'children' }"
          node-key="id"
          highlight-current
          default-expand-all
          :expand-on-click-node="false"
          @node-click="handleMoveTargetClick"
        />
      </div>
      <template #footer>
        <el-button @click="moveDialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="moveLoading" @click="confirmMove">
          {{ t('common.ok') }}
        </el-button>
      </template>
    </Dialog>

    <!-- 重命名对话框 -->
    <Dialog v-model="renameDialogVisible" :title="t('cloud.renameDialog.title')" width="400px">
      <el-form ref="renameFormRef" :model="renameForm" :rules="renameRules" label-width="0">
        <el-form-item prop="name">
          <el-input
            ref="renameInputRef"
            v-model="renameForm.name"
            :placeholder="t('cloud.renameDialog.namePlaceholder')"
            maxlength="100"
            @keyup.enter="confirmRename"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="renameDialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="renameLoading" @click="confirmRename">
          {{ t('common.ok') }}
        </el-button>
      </template>
    </Dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, nextTick, computed } from 'vue'
import { ElMessageBox, ElTree, ElForm, ElInput } from 'element-plus'
import type { CloudFolderVO, CloudFileVO, CloudListItemVO } from '@/api/infra/cloud/types'
import * as CloudFolderApi from '@/api/infra/cloud/folder'
import * as CloudFileApi from '@/api/infra/cloud/file'
import * as DeptApi from '@/api/system/dept'
import { SPACE_TYPE } from '@/utils/cloudDrive/constants'
import { useUserStore } from '@/store/modules/user'
import { useCloudTransferStore } from '@/store/modules/cloudTransfer'
import { checkPermi } from '@/utils/permission'
import {
  CloudFolderTree,
  CloudFileList,
  CloudBreadcrumb,
  CloudUploadDialog,
  CloudFolderForm,
  CloudShareDialog,
  CloudFilePreview
} from '../components'
import { useI18n } from '@/hooks/web/useI18n'

defineOptions({ name: 'CloudDriveDept' })

const { t } = useI18n()

const userStore = useUserStore()

// 是否有管理所有部门的权限（管理员）
const canManageAllDepts = computed(() => {
  return checkPermi(['system:dept:query'])
})

// 组件引用
const folderTreeRef = ref<InstanceType<typeof CloudFolderTree>>()
const fileListRef = ref<InstanceType<typeof CloudFileList>>()
const uploadDialogRef = ref<InstanceType<typeof CloudUploadDialog>>()
const folderFormRef = ref<InstanceType<typeof CloudFolderForm>>()
const shareDialogRef = ref<InstanceType<typeof CloudShareDialog>>()
const filePreviewRef = ref<InstanceType<typeof CloudFilePreview>>()

// 部门相关
const deptList = ref<any[]>([])
const currentDeptId = ref<number | undefined>(undefined)

// 当前选中的文件夹
const currentFolderId = ref<number | null>(null)
const currentFolder = ref<CloudFolderVO | null>(null)

// 面包屑路径
const breadcrumbPath = ref<CloudFolderVO[]>([])

// 文件列表数据
const loading = ref(false)
const folders = ref<CloudFolderVO[]>([])
const files = ref<CloudFileVO[]>([])

// 搜索状态
const isSearching = ref(false)
const searchKeyword = ref('')

// 移动对话框
const moveDialogVisible = ref(false)
const moveTreeRef = ref<InstanceType<typeof ElTree>>()
const moveTreeData = ref<CloudFolderVO[]>([])
const moveTargetFolderId = ref<number | null>(null)
const moveTargetSelected = ref(false) // 标记是否已选择目标
const moveLoading = ref(false)
const moveItems = ref<CloudListItemVO[]>([])
const moveAction = ref<'move' | 'copy'>('move')

// 重命名对话框
const renameDialogVisible = ref(false)
const renameFormRef = ref<InstanceType<typeof ElForm>>()
const renameInputRef = ref<InstanceType<typeof ElInput>>()
const renameForm = reactive({ name: '' })
const renameRules = {
  name: [{ required: true, message: t('cloud.folderForm.nameRequired'), trigger: 'blur' }]
}
const renameLoading = ref(false)
const renameItem = ref<CloudListItemVO | null>(null)

// 加载部门列表
const loadDeptList = async () => {
  try {
    // 管理员可以看到所有部门，普通用户只能看到自己所在部门
    if (canManageAllDepts.value) {
      const data = await DeptApi.getSimpleDeptList()
      deptList.value = data || []
    } else {
      // 普通用户只显示自己所在部门
      deptList.value = []
    }
    
    // 默认选中当前用户所在部门
    if (userStore.getUser?.deptId) {
      currentDeptId.value = userStore.getUser.deptId
    } else if (deptList.value.length > 0) {
      currentDeptId.value = deptList.value[0].id
    }
  } catch (error) {
    console.error('加载部门列表失败:', error)
  }
}

// 部门变化
const handleDeptChange = async () => {
  currentFolderId.value = null
  currentFolder.value = null
  breadcrumbPath.value = []
  // 等待 props 更新后再刷新树
  await nextTick()
  // 显式刷新文件夹树
  folderTreeRef.value?.refresh()
  folderTreeRef.value?.selectRoot()
  loadFolderContent()
}

// 加载文件夹内容
const loadFolderContent = async () => {
  if (!currentDeptId.value) {
    folders.value = []
    files.value = []
    return
  }

  loading.value = true
  try {
    const data = await CloudFolderApi.getCloudFolderContent(currentFolderId.value, {
      spaceType: SPACE_TYPE.DEPARTMENT,
      deptId: currentDeptId.value
    })
    folders.value = data.folders || []
    files.value = data.files || []
  } catch (error) {
    console.error('加载文件夹内容失败:', error)
    folders.value = []
    files.value = []
  } finally {
    loading.value = false
  }
}

// 加载面包屑路径
const loadBreadcrumbPath = async () => {
  if (!currentFolderId.value) {
    breadcrumbPath.value = []
    return
  }
  try {
    const path = await CloudFolderApi.getCloudFolderPath(currentFolderId.value)
    breadcrumbPath.value = path || []
  } catch (error) {
    breadcrumbPath.value = []
  }
}

// 刷新列表
const refreshList = () => {
  loadFolderContent()
  folderTreeRef.value?.refresh()
}

// 选择全部文件
const handleSelectAllFiles = () => {
  currentFolderId.value = null
  currentFolder.value = null
  breadcrumbPath.value = []
  folderTreeRef.value?.selectRoot()
  loadFolderContent()
}

// 点击文件夹树节点
const handleFolderClick = (folder: CloudFolderVO | null) => {
  if (folder) {
    currentFolderId.value = folder.id
    currentFolder.value = folder
    loadBreadcrumbPath()
  } else {
    currentFolderId.value = null
    currentFolder.value = null
    breadcrumbPath.value = []
  }
  loadFolderContent()
}

// 面包屑导航
const handleBreadcrumbNavigate = (folder: CloudFolderVO | null) => {
  if (folder) {
    currentFolderId.value = folder.id
    currentFolder.value = folder
    folderTreeRef.value?.setCurrentKey(folder.id)
    loadBreadcrumbPath()
  } else {
    currentFolderId.value = null
    currentFolder.value = null
    folderTreeRef.value?.selectRoot()
    breadcrumbPath.value = []
  }
  loadFolderContent()
}

// 打开文件夹
const handleOpenFolder = (folder: CloudFolderVO) => {
  currentFolderId.value = folder.id
  currentFolder.value = folder
  folderTreeRef.value?.setCurrentKey(folder.id)
  loadBreadcrumbPath()
  loadFolderContent()
}

// 上传文件
const handleUpload = () => {
  uploadDialogRef.value?.open()
}

// 新建文件夹
const handleNewFolder = () => {
  folderFormRef.value?.openCreate(currentFolderId.value, SPACE_TYPE.DEPARTMENT, currentDeptId.value)
}

// 创建文件夹
const handleCreateFolder = (parentFolder: CloudFolderVO | null) => {
  folderFormRef.value?.openCreate(
    parentFolder?.id || currentFolderId.value,
    SPACE_TYPE.DEPARTMENT,
    currentDeptId.value
  )
}

// 重命名文件夹
const handleRenameFolder = (folder: CloudFolderVO) => {
  folderFormRef.value?.openRename(folder)
}

// 删除文件夹
const handleDeleteFolder = async (folder: CloudFolderVO) => {
  try {
    await ElMessageBox.confirm(
      t('cloud.messages.deleteFolderConfirm', { name: folder.name }),
      t('common.confirmTitle'),
      { type: 'warning' }
    )
    await CloudFolderApi.deleteCloudFolder(folder.id)
    ElMessage.success(t('common.delSuccess'))
    refreshList()
  } catch (error: any) {
    if (error !== 'cancel') console.error('删除失败:', error)
  }
}

// 文件夹表单成功
const handleFolderFormSuccess = () => {
  refreshList()
}

// 预览文件
const handlePreview = (file: CloudFileVO) => {
  filePreviewRef.value?.open(file)
}

// 下载
const handleDownload = async (items: CloudListItemVO[]) => {
  if (items.length === 0) return

  // 检查是否包含文件夹
  const folders = items.filter((i) => i.type === 'folder')
  const files = items.filter((i) => i.type === 'file')

  if (folders.length > 0 && files.length === 0) {
    ElMessage.warning(t('cloud.messages.downloadFolderNotSupported'))
    return
  }

  if (folders.length > 0 && files.length > 0) {
    ElMessage.info(t('cloud.messages.downloadFolderSkipped'))
  }

  if (files.length === 0) return

  const transferStore = useCloudTransferStore()
  try {
    if (files.length === 1) {
      const taskId = transferStore.addDownloadTask(
        files[0].id,
        files[0].name,
        (files[0].raw as CloudFileVO)?.size,
        (files[0].raw as CloudFileVO)?.userName
      )
      await CloudFileApi.downloadCloudFile(files[0].id, files[0].name)
      transferStore.updateDownloadTask(taskId, { status: 'done' })
    } else {
      for (const f of files) {
        const taskId = transferStore.addDownloadTask(f.id, f.name, (f.raw as CloudFileVO)?.size, (f.raw as CloudFileVO)?.userName)
        await CloudFileApi.downloadCloudFile(f.id, f.name)
        transferStore.updateDownloadTask(taskId, { status: 'done' })
        await new Promise((r) => setTimeout(r, 300))
      }
    }
    ElMessage.success(t('cloud.messages.downloadStart'))
  } catch (error) {
    ElMessage.error(t('cloud.messages.downloadFail'))
  }
}

// 分享
const handleShare = (item: CloudListItemVO) => {
  shareDialogRef.value?.open(item)
}

// 重命名
const handleRename = (item: CloudListItemVO) => {
  if (item.type === 'folder') {
    folderFormRef.value?.openRename(item.raw as CloudFolderVO)
  } else {
    renameItem.value = item
    renameForm.name = item.name
    renameDialogVisible.value = true
    nextTick(() => {
      renameInputRef.value?.focus()
    })
  }
}

// 权限设置
const handlePermission = (folder: CloudFolderVO) => {
  folderFormRef.value?.openEditPermission(folder)
}

// 确认重命名
const confirmRename = async () => {
  if (!renameItem.value) return
  const valid = await renameFormRef.value?.validate().catch(() => false)
  if (!valid) return

  renameLoading.value = true
  try {
    await CloudFileApi.renameCloudFile({ id: renameItem.value.id, name: renameForm.name })
    ElMessage.success('重命名成功')
    renameDialogVisible.value = false
    refreshList()
  } finally {
    renameLoading.value = false
  }
}

// 移动
const handleMove = async (items: CloudListItemVO[]) => {
  moveItems.value = items
  moveAction.value = 'move'
  moveTargetFolderId.value = null
  moveTargetSelected.value = false

  try {
    const treeData = await CloudFolderApi.getCloudFolderTree(SPACE_TYPE.DEPARTMENT, currentDeptId.value)
    moveTreeData.value = [{ id: 0, name: '根目录', children: treeData } as any]
    moveDialogVisible.value = true
  } catch (error) {
    console.error('加载失败:', error)
  }
}

// 复制
const handleCopy = async (items: CloudListItemVO[]) => {
  moveItems.value = items.filter((i) => i.type === 'file')
  if (moveItems.value.length === 0) {
    ElMessage.warning(t('cloud.messages.copyFileOnly'))
    return
  }
  moveAction.value = 'copy'
  await handleMove(moveItems.value)
}

// 选择移动目标
const handleMoveTargetClick = (data: CloudFolderVO) => {
  moveTargetFolderId.value = data.id === 0 ? null : data.id
  moveTargetSelected.value = true
}

// 确认移动
const confirmMove = async () => {
  if (!moveTargetSelected.value) {
    ElMessage.warning(t('cloud.moveDialog.selectTarget'))
    return
  }

  moveLoading.value = true
  try {
    const fileIds = moveItems.value.filter((i) => i.type === 'file').map((i) => i.id)
    const folderIds = moveItems.value.filter((i) => i.type === 'folder').map((i) => i.id)

    if (moveAction.value === 'move') {
      // 校验：不能将文件夹移动到自身或其子文件夹内
      if (folderIds.includes(moveTargetFolderId.value as number)) {
        ElMessage.error(t('cloud.messages.moveCannotToSelf'))
        return
      }
      
      if (fileIds.length > 0) {
        await CloudFileApi.moveCloudFile({ fileIds, targetFolderId: moveTargetFolderId.value })
      }
      for (const folderId of folderIds) {
        await CloudFolderApi.moveCloudFolder({ id: folderId, targetFolderId: moveTargetFolderId.value })
      }
      ElMessage.success(t('cloud.messages.moveSuccess'))
    } else {
      if (fileIds.length > 0) {
        await CloudFileApi.copyCloudFile(fileIds, moveTargetFolderId.value || 0)
      }
      ElMessage.success(t('cloud.messages.copySuccess'))
    }

    moveDialogVisible.value = false
    refreshList()
  } finally {
    moveLoading.value = false
  }
}

// 删除
const handleDelete = async (items: CloudListItemVO[]) => {
  if (items.length === 0) return

  try {
    const names = items.map((i) => i.name).join('、')
    await ElMessageBox.confirm(
      t('cloud.messages.deleteItemsConfirm', { names }),
      t('common.confirmTitle'),
      { type: 'warning' }
    )

    const fileIds = items.filter((i) => i.type === 'file').map((i) => i.id)
    const folderIds = items.filter((i) => i.type === 'folder').map((i) => i.id)

    if (fileIds.length > 0) await CloudFileApi.batchDeleteCloudFile(fileIds)
    if (folderIds.length > 0) await CloudFolderApi.deleteCloudFolderBatch(folderIds)

    ElMessage.success(t('common.delSuccess'))
    fileListRef.value?.clearSelection()
    refreshList()
  } catch (error: any) {
    if (error !== 'cancel') console.error('删除失败:', error)
  }
}

// 搜索
const handleSearch = async (keyword: string) => {
  searchKeyword.value = keyword
  if (!keyword || keyword.trim() === '') {
    // 清空搜索，恢复正常浏览
    isSearching.value = false
    loadFolderContent()
    return
  }
  
  if (!currentDeptId.value) {
    ElMessage.warning('请先选择部门')
    return
  }
  
  isSearching.value = true
  loading.value = true
  try {
    const result = await CloudFileApi.searchCloudFile({
      keyword: keyword.trim(),
      spaceType: SPACE_TYPE.DEPARTMENT,
      deptId: currentDeptId.value
    })
    // 搜索结果只显示文件，不显示文件夹
    folders.value = []
    files.value = result || []
  } catch (error) {
    console.error('搜索失败:', error)
    ElMessage.error(t('cloud.messages.searchFail'))
  } finally {
    loading.value = false
  }
}

// 初始化
onMounted(async () => {
  await loadDeptList()
  loadFolderContent()
})
</script>

<style lang="scss" scoped>
.cloud-drive-container {
  display: flex;
  height: calc(100vh - 120px);
  background: var(--el-bg-color);
  border-radius: 4px;
  box-shadow: var(--el-box-shadow-light);
}

.folder-tree-panel {
  width: 260px;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--el-border-color-lighter);

  .dept-selector {
    padding: 12px;
    border-bottom: 1px solid var(--el-border-color-lighter);

    .el-select {
      width: 100%;
    }
  }

  .panel-header {
    padding: 12px 16px;
    border-bottom: 1px solid var(--el-border-color-lighter);

    .panel-title {
      font-size: 15px;
      font-weight: 500;
    }
  }

  .tree-wrapper {
    flex: 1;
    overflow-y: auto;
    padding: 8px;
  }

  .all-files-item {
    display: flex;
    align-items: center;
    height: 36px;
    padding: 0 12px;
    margin-bottom: 4px;
    cursor: pointer;
    border-radius: 4px;

    &:hover {
      background-color: var(--el-fill-color-light);
    }

    &.active {
      background-color: var(--el-color-primary-light-9);
      color: var(--el-color-primary);
    }

    .item-icon {
      margin-right: 8px;
    }
  }
}

.file-list-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.move-dialog {
  max-height: 400px;
  overflow-y: auto;
}
</style>
