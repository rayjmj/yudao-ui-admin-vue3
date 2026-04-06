<template>
  <div class="cloud-drive-container">
    <!-- 左侧文件夹树 -->
    <div class="folder-tree-panel">
      <div class="panel-header">
        <span class="panel-title">{{ t('cloud.nav.enterpriseDrive') }}</span>
      </div>
      <div class="tree-wrapper">
        <div
          class="all-files-item"
          :class="{ active: !currentFolderId }"
          @click="handleSelectAllFiles"
        >
          <Icon icon="ep:files" class="item-icon" />
          <span>{{ t('cloud.nav.allFiles') }}</span>
        </div>
        <CloudFolderTree
          ref="folderTreeRef"
          :space-type="SPACE_TYPE.ENTERPRISE"
          :draggable="true"
          @node-click="handleFolderClick"
          @create-folder="handleCreateFolder"
          @rename-folder="handleRenameFolder"
          @delete-folder="handleDeleteFolder"
          @set-permission="handleSetPermission"
        />
      </div>
    </div>

    <!-- 右侧文件列表 -->
    <div class="file-list-panel">
      <CloudBreadcrumb
        :path="breadcrumbPath"
        :space-type="SPACE_TYPE.ENTERPRISE"
        :root-label="t('cloud.nav.enterpriseDrive')"
        @navigate="handleBreadcrumbNavigate"
      />

      <CloudFileList
        ref="fileListRef"
        :folders="folders"
        :files="files"
        :loading="loading"
        @upload="handleUpload"
        @new-folder="handleNewFolder"
        @open-folder="handleOpenFolder"
        @preview="handlePreview"
        @download="handleDownload"
        @share="handleShare"
        @rename="handleRename"
        @move="handleMove"
        @copy="handleCopy"
        @delete="handleDelete"
        @search="handleSearch"
      />
    </div>

    <!-- 对话框组件 -->
    <CloudUploadDialog
      ref="uploadDialogRef"
      :folder-id="currentFolderId"
      :space-type="SPACE_TYPE.ENTERPRISE"
      @success="refreshList"
    />
    <CloudFolderForm ref="folderFormRef" @success="handleFolderFormSuccess" />
    <CloudShareDialog ref="shareDialogRef" @success="refreshList" />
    <CloudFilePreview ref="filePreviewRef" />

    <!-- 权限设置对话框 -->
    <Dialog
      v-model="permissionDialogVisible"
      :title="t('cloud.folderForm.permissionTitle')"
      width="600px"
    >
      <div class="permission-dialog">
        <div class="permission-header">
          <el-button type="primary" size="small" @click="addPermission">
            <Icon icon="ep:plus" class="mr-5px" />
            {{ t('cloud.sharePermission.addButton') }}
          </el-button>
        </div>
        <el-table :data="permissionList" v-loading="permissionLoading">
          <el-table-column :label="t('cloud.sharePermission.targetColumn')" min-width="150">
            <template #default="{ row }">
              <span>{{ row.targetName }}</span>
              <el-tag size="small" class="ml-5px">
                {{ getTargetTypeLabel(row.targetType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="t('cloud.sharePermission.permissionColumn')" width="150">
            <template #default="{ row }">
              <el-select v-model="row.permission" size="small" @change="updatePermission(row)">
                <el-option
                  v-for="opt in PERMISSION_LEVEL_OPTIONS"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column :label="t('common.operate')" width="80">
            <template #default="{ row }">
              <el-button link type="danger" @click="deletePermission(row)">
                {{ t('common.delete') }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button @click="permissionDialogVisible = false">{{ t('pageLabels.p6c14bd7f6f') }}</el-button>
      </template>
    </Dialog>

    <!-- 移动对话框 -->
    <Dialog v-model="moveDialogVisible" :title="t('cloud.moveDialog.title')" width="400px">
      <div class="move-dialog">
        <el-tree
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
            v-model="renameForm.name"
            :placeholder="t('cloud.renameDialog.namePlaceholder')"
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
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessageBox, ElForm } from 'element-plus'
import type { CloudFolderVO, CloudFileVO, CloudListItemVO, CloudFolderPermissionVO } from '@/api/infra/cloud/types'
import * as CloudFolderApi from '@/api/infra/cloud/folder'
import * as CloudFileApi from '@/api/infra/cloud/file'
import * as CloudPermissionApi from '@/api/infra/cloud/permission'
import { SPACE_TYPE, PERMISSION_LEVEL_OPTIONS, PERMISSION_TARGET_TYPE } from '@/utils/cloudDrive/constants'
import { useCloudTransferStore } from '@/store/modules/cloudTransfer'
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

defineOptions({ name: 'CloudDriveEnterprise' })

const { t } = useI18n()

// 组件引用
const folderTreeRef = ref<InstanceType<typeof CloudFolderTree>>()
const fileListRef = ref<InstanceType<typeof CloudFileList>>()
const uploadDialogRef = ref<InstanceType<typeof CloudUploadDialog>>()
const folderFormRef = ref<InstanceType<typeof CloudFolderForm>>()
const shareDialogRef = ref<InstanceType<typeof CloudShareDialog>>()
const filePreviewRef = ref<InstanceType<typeof CloudFilePreview>>()

// 当前选中的文件夹
const currentFolderId = ref<number | null>(null)
const currentFolder = ref<CloudFolderVO | null>(null)
const breadcrumbPath = ref<CloudFolderVO[]>([])

// 文件列表
const loading = ref(false)
const folders = ref<CloudFolderVO[]>([])
const files = ref<CloudFileVO[]>([])

// 搜索状态
const isSearching = ref(false)
const searchKeyword = ref('')

// 权限对话框
const permissionDialogVisible = ref(false)
const permissionLoading = ref(false)
const permissionList = ref<CloudFolderPermissionVO[]>([])
const permissionFolderId = ref<number | null>(null)

// 移动对话框
const moveDialogVisible = ref(false)
const moveTreeData = ref<any[]>([])
const moveTargetFolderId = ref<number | null>(null)
const moveTargetSelected = ref(false) // 标记是否已选择目标
const moveLoading = ref(false)
const moveItems = ref<CloudListItemVO[]>([])
const moveAction = ref<'move' | 'copy'>('move')

// 重命名对话框
const renameDialogVisible = ref(false)
const renameFormRef = ref<InstanceType<typeof ElForm>>()
const renameForm = reactive({ name: '' })
const renameRules = {
  name: [{ required: true, message: t('cloud.folderForm.nameRequired'), trigger: 'blur' }]
}
const renameLoading = ref(false)
const renameItem = ref<CloudListItemVO | null>(null)

// 获取目标类型标签
const getTargetTypeLabel = (type: number) => {
  switch (type) {
    case PERMISSION_TARGET_TYPE.USER:
      return t('cloud.sharePermission.targetUser')
    case PERMISSION_TARGET_TYPE.ROLE:
      return t('cloud.sharePermission.targetRole')
    case PERMISSION_TARGET_TYPE.DEPARTMENT:
      return t('cloud.sharePermission.targetDept')
    default:
      return ''
  }
}

// 加载文件夹内容
const loadFolderContent = async () => {
  loading.value = true
  try {
    const data = await CloudFolderApi.getCloudFolderContent(currentFolderId.value, {
      spaceType: SPACE_TYPE.ENTERPRISE
    })
    folders.value = data.folders || []
    files.value = data.files || []
  } catch (error) {
    folders.value = []
    files.value = []
  } finally {
    loading.value = false
  }
}

// 加载面包屑
const loadBreadcrumbPath = async () => {
  if (!currentFolderId.value) {
    breadcrumbPath.value = []
    return
  }
  try {
    breadcrumbPath.value = await CloudFolderApi.getCloudFolderPath(currentFolderId.value) || []
  } catch {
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

// 点击文件夹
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
    handleSelectAllFiles()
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

// 上传
const handleUpload = () => uploadDialogRef.value?.open()

// 新建文件夹
const handleNewFolder = () => {
  folderFormRef.value?.openCreate(currentFolderId.value, SPACE_TYPE.ENTERPRISE)
}

const handleCreateFolder = (parentFolder: CloudFolderVO | null) => {
  folderFormRef.value?.openCreate(parentFolder?.id || currentFolderId.value, SPACE_TYPE.ENTERPRISE)
}

const handleRenameFolder = (folder: CloudFolderVO) => {
  folderFormRef.value?.openRename(folder)
}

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
    if (error !== 'cancel') console.error(error)
  }
}

const handleFolderFormSuccess = () => refreshList()

// 权限设置
const handleSetPermission = async (folder: CloudFolderVO) => {
  permissionFolderId.value = folder.id
  permissionDialogVisible.value = true
  permissionLoading.value = true
  try {
    permissionList.value = await CloudPermissionApi.getCloudFolderPermissionList(folder.id) || []
  } finally {
    permissionLoading.value = false
  }
}

const addPermission = () => {
  // TODO: 实现添加权限功能
  ElMessage.info(t('cloud.sharePermission.todoAdd'))
}

const updatePermission = async (row: CloudFolderPermissionVO) => {
  try {
    await CloudPermissionApi.setCloudFolderPermission({
      folderId: permissionFolderId.value!,
      targetType: row.targetType,
      targetId: row.targetId,
      permission: row.permission
    })
    ElMessage.success(t('cloud.sharePermission.updateSuccess'))
  } catch (error) {
    console.error(error)
  }
}

const deletePermission = async (row: CloudFolderPermissionVO) => {
  try {
    await ElMessageBox.confirm(
      t('cloud.sharePermission.deleteConfirm'),
      t('common.confirmTitle'),
      { type: 'warning' }
    )
    await CloudPermissionApi.deleteCloudFolderPermission(row.id)
    ElMessage.success(t('cloud.sharePermission.deleteSuccess'))
    permissionList.value = permissionList.value.filter((p) => p.id !== row.id)
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

// 预览
const handlePreview = (file: CloudFileVO) => filePreviewRef.value?.open(file)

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
  } catch {
    ElMessage.error(t('cloud.messages.downloadFail'))
  }
}

// 分享
const handleShare = (item: CloudListItemVO) => shareDialogRef.value?.open(item)

// 重命名
const handleRename = (item: CloudListItemVO) => {
  if (item.type === 'folder') {
    folderFormRef.value?.openRename(item.raw as CloudFolderVO)
  } else {
    renameItem.value = item
    renameForm.name = item.name
    renameDialogVisible.value = true
  }
}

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
    const treeData = await CloudFolderApi.getCloudFolderTree(SPACE_TYPE.ENTERPRISE)
    moveTreeData.value = [{ id: 0, name: '根目录', children: treeData }]
    moveDialogVisible.value = true
  } catch (error) {
    console.error(error)
  }
}

// 复制
const handleCopy = async (items: CloudListItemVO[]) => {
  moveItems.value = items.filter((i) => i.type === 'file')
  if (!moveItems.value.length) {
    ElMessage.warning(t('cloud.messages.copyFileOnly'))
    return
  }
  moveAction.value = 'copy'
  await handleMove(moveItems.value)
}

const handleMoveTargetClick = (data: any) => {
  moveTargetFolderId.value = data.id === 0 ? null : data.id
  moveTargetSelected.value = true
}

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
      if (fileIds.length) await CloudFileApi.moveCloudFile({ fileIds, targetFolderId: moveTargetFolderId.value })
      for (const id of folderIds) await CloudFolderApi.moveCloudFolder({ id, targetFolderId: moveTargetFolderId.value })
      ElMessage.success(t('cloud.messages.moveSuccess'))
    } else {
      if (fileIds.length) await CloudFileApi.copyCloudFile(fileIds, moveTargetFolderId.value || 0)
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
  if (!items.length) return
  try {
    await ElMessageBox.confirm(
      t('cloud.messages.deleteBatchConfirm', { count: items.length }),
      t('common.confirmTitle'),
      { type: 'warning' }
    )
    const fileIds = items.filter((i) => i.type === 'file').map((i) => i.id)
    const folderIds = items.filter((i) => i.type === 'folder').map((i) => i.id)
    if (fileIds.length) await CloudFileApi.batchDeleteCloudFile(fileIds)
    if (folderIds.length) await CloudFolderApi.deleteCloudFolderBatch(folderIds)
    ElMessage.success(t('common.delSuccess'))
    fileListRef.value?.clearSelection()
    refreshList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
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
  
  isSearching.value = true
  loading.value = true
  try {
    const result = await CloudFileApi.searchCloudFile({
      keyword: keyword.trim(),
      spaceType: SPACE_TYPE.ENTERPRISE
    })
    // 搜索结果只显示文件，不显示文件夹
    folders.value = []
    files.value = result || []
  } catch (error) {
    console.error('搜索失败:', error)
    ElMessage.error('搜索失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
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
  display: flex;
  width: 240px;
  border-right: 1px solid var(--el-border-color-lighter);
  flex-direction: column;

  .panel-header {
    padding: 16px;
    border-bottom: 1px solid var(--el-border-color-lighter);

    .panel-title {
      font-size: 16px;
      font-weight: 500;
    }
  }

  .tree-wrapper {
    padding: 8px;
    overflow-y: auto;
    flex: 1;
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
      color: var(--el-color-primary);
      background-color: var(--el-color-primary-light-9);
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

.permission-dialog {
  .permission-header {
    margin-bottom: 12px;
  }
}

.move-dialog {
  max-height: 400px;
  overflow-y: auto;
}
</style>
