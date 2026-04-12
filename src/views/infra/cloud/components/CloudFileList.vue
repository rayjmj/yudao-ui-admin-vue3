<template>
  <div class="cloud-file-list">
    <!-- 工具栏 -->
    <div class="toolbar cloud-file-toolbar">
      <div class="toolbar-row">
        <div class="toolbar-start">
          <div class="toolbar-search-group">
            <el-input
              v-model="searchKeyword"
              class="toolbar-search-input"
              :placeholder="t('cloud.fileList.searchPlaceholder')"
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <Icon icon="ep:search" />
              </template>
            </el-input>
          </div>
          <div class="toolbar-actions-group">
            <el-button type="primary" @click="handleUpload" v-hasPermi="['infra:cloud:file:create']">
              <Icon icon="ep:upload" class="mr-5px" />
              {{ t('cloud.fileList.uploadFile') }}
            </el-button>
            <el-button @click="handleNewFolder" v-hasPermi="['infra:cloud:folder:create']">
              <Icon icon="ep:folder-add" class="mr-5px" />
              {{ t('cloud.fileList.newFolder') }}
            </el-button>
            <el-divider direction="vertical" class="toolbar-batch-divider" />
            <el-button
              v-hasPermi="['infra:cloud:file:query']"
              :disabled="selectedItems.length === 0"
              @click="handleBatchDownload"
            >
              <Icon icon="ep:download" class="mr-5px" />
              {{ t('cloud.fileList.download') }}
            </el-button>
            <el-button
              v-hasPermi="['infra:cloud:file:update', 'infra:cloud:folder:update']"
              :disabled="selectedItems.length === 0"
              @click="handleBatchMove"
            >
              <Icon icon="ep:rank" class="mr-5px" />
              {{ t('cloud.fileList.move') }}
            </el-button>
            <el-button
              v-hasPermi="['infra:cloud:file:delete', 'infra:cloud:folder:delete']"
              type="danger"
              :disabled="selectedItems.length === 0"
              @click="handleBatchDelete"
            >
              <Icon icon="ep:delete" class="mr-5px" />
              {{ t('cloud.fileList.delete') }}
            </el-button>
            <span class="selected-count">
              {{ t('cloud.fileList.selectedCount', { count: selectedItems.length }) }}
            </span>
          </div>
        </div>
        <div class="toolbar-view-group">
          <el-dropdown trigger="click" @command="handleSortChange">
            <el-button text>
              <Icon icon="ep:sort" class="mr-5px" />
              {{ currentSortLabel }}
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  v-for="item in sortOptions"
                  :key="item.value"
                  :command="item.value"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-radio-group v-model="viewMode" size="small" class="view-switch">
            <el-radio-button value="list">
              <Icon icon="ep:list" />
            </el-radio-button>
            <el-radio-button value="grid">
              <Icon icon="ep:grid" />
            </el-radio-button>
          </el-radio-group>
        </div>
      </div>
    </div>

    <!-- 列表视图 -->
    <div v-if="viewMode === 'list'" class="list-view" v-loading="loading">
      <div v-if="displayList.length === 0 && !loading" class="list-empty cloud-empty-state">
        <Icon icon="ep:folder-opened" :size="72" class="cloud-empty-state__icon" />
        <div class="cloud-empty-state__title">{{ t('cloud.fileList.empty') }}</div>
        <div class="cloud-empty-state__hint">{{ t('cloud.fileList.emptyHint') }}</div>
      </div>
      <div v-else class="cloud-table-shell cloud-table-shell--fill">
        <el-table
          ref="tableRef"
          class="cloud-file-list__table"
          :data="displayList"
          @selection-change="handleSelectionChange"
          @row-contextmenu="handleRowContextMenu"
          row-key="uniqueKey"
          height="100%"
        >
        <el-table-column type="selection" width="50" />
        <el-table-column
          :label="t('cloud.recycle.columns.name')"
          min-width="220"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <div class="file-name-cell" @click="handleItemClick(row)" @dblclick.stop>
              <Icon
                :icon="row.type === 'folder' ? 'ep:folder' : getFileIcon(row.extension)"
                :color="row.type === 'folder' ? '#E6A23C' : getFileColor(row.extension)"
                class="file-icon"
              />
              <span class="file-name">{{ row.name }}</span>
              <!-- 权限标识 -->
              <el-tooltip
                v-if="row.type === 'folder' && row.permission === 3"
                :content="t('cloud.fileList.onlySelfVisible')"
                placement="top"
              >
                <Icon icon="ep:lock" class="permission-icon" color="#909399" />
              </el-tooltip>
              <el-tooltip
                v-else-if="row.type === 'folder' && row.permission === 2"
                :content="t('cloud.fileList.customVisible')"
                placement="top"
              >
                <Icon icon="ep:user" class="permission-icon" color="#909399" />
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="t('cloud.recycle.columns.size')" width="120" align="right">
          <template #default="{ row }">
            {{ row.size ? formatFileSize(row.size) : '-' }}
          </template>
        </el-table-column>
        <el-table-column :label="t('cloud.transfer.columnTime')" min-width="170" width="180">
          <template #default="{ row }">
            <span class="cloud-file-list__cell-text">{{ formatDate(row.updateTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column
          :label="t('cloud.transfer.columnCreator')"
          min-width="100"
          width="120"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <span class="cloud-file-list__cell-text">{{ row.userName || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column
          :label="t('common.operate')"
          width="280"
          min-width="220"
          align="left"
          fixed="right"
        >
          <template #default="{ row }">
            <div class="cloud-file-list__row-ops">
              <template v-if="row.type === 'file'">
                <el-button v-hasPermi="['infra:cloud:file:query']" link type="primary" @click="handlePreview(row)">
                  {{ t('action.preview') }}
                </el-button>
                <el-button v-hasPermi="['infra:cloud:share:create']" link type="primary" @click="handleShare(row)">
                  {{ t('cloud.fileList.share') }}
                </el-button>
                <el-button v-hasPermi="['infra:cloud:file:update']" link type="primary" @click="handleRename(row)">
                  {{ t('cloud.fileList.rename') }}
                </el-button>
              </template>
              <template v-else>
                <el-button v-hasPermi="['infra:cloud:folder:update']" link type="primary" @click="handleRename(row)">
                  {{ t('cloud.fileList.rename') }}
                </el-button>
                <el-button
                  v-if="isDeptSpace"
                  v-hasPermi="['infra:cloud:permission:query', 'infra:cloud:permission:create']"
                  link
                  type="primary"
                  @click="handlePermission(row)"
                >
                  {{ t('cloud.fileList.permission') }}
                </el-button>
              </template>
            </div>
          </template>
        </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 网格视图 -->
    <div v-else class="grid-view" v-loading="loading">
      <div
        v-for="item in displayList"
        :key="item.id"
        class="file-card"
        :class="{ selected: isSelected(item) }"
        @click="handleCardClick($event, item)"
        @dblclick="handleItemClick(item)"
        @contextmenu.prevent="handleRowContextMenu($event, item)"
      >
        <div class="card-checkbox" @click.stop>
          <el-checkbox
            :model-value="isSelected(item)"
            @change="(val) => handleCheckboxChange(val, item)"
          />
        </div>
        <div class="card-icon">
          <el-image
            v-if="item.type === 'file' && isImageFile(item.extension)"
            :src="item.url"
            fit="cover"
            class="thumbnail"
          />
          <Icon
            v-else
            :icon="item.type === 'folder' ? 'ep:folder' : getFileIcon(item.extension)"
            :color="item.type === 'folder' ? '#E6A23C' : getFileColor(item.extension)"
            :size="48"
          />
          <!-- 权限标识（网格视图） -->
          <el-tooltip
            v-if="item.type === 'folder' && item.permission === 3"
            :content="t('cloud.fileList.onlySelfVisible')"
            placement="top"
          >
            <div class="permission-badge">
              <Icon icon="ep:lock" :size="12" color="#fff" />
            </div>
          </el-tooltip>
          <el-tooltip
            v-else-if="item.type === 'folder' && item.permission === 2"
            :content="t('cloud.fileList.customVisible')"
            placement="top"
          >
            <div class="permission-badge permission-badge-user">
              <Icon icon="ep:user" :size="12" color="#fff" />
            </div>
          </el-tooltip>
        </div>
        <div class="card-name" :title="item.name">{{ item.name }}</div>
        <div class="card-info">
          {{ item.size ? formatFileSize(item.size) : '' }}
        </div>
      </div>
      <!-- 空状态 -->
      <div v-if="displayList.length === 0 && !loading" class="grid-empty cloud-empty-state">
        <Icon icon="ep:folder-opened" :size="72" class="cloud-empty-state__icon" />
        <div class="cloud-empty-state__title">{{ t('cloud.fileList.empty') }}</div>
        <div class="cloud-empty-state__hint">{{ t('cloud.fileList.emptyHint') }}</div>
      </div>
    </div>

    <!-- 右键菜单 -->
    <div
      v-show="contextMenuVisible"
      ref="contextMenuRef"
      class="context-menu"
      :style="{ left: contextMenuPosition.x + 'px', top: contextMenuPosition.y + 'px' }"
    >
      <div
        v-if="contextMenuItem?.type === 'folder'"
        v-hasPermi="['infra:cloud:folder:query']"
        class="context-menu-item"
        @click="handleContextAction('open')"
      >
        <Icon icon="ep:folder-opened" class="menu-icon" />
        <span>{{ t('cloud.fileList.open') }}</span>
      </div>
      <div
        v-if="contextMenuItem?.type === 'file'"
        v-hasPermi="['infra:cloud:file:query']"
        class="context-menu-item"
        @click="handleContextAction('download')"
      >
        <Icon icon="ep:download" class="menu-icon" />
        <span>{{ t('cloud.fileList.download') }}</span>
      </div>
      <div
        v-if="contextMenuItem?.type === 'file'"
        v-hasPermi="['infra:cloud:share:create']"
        class="context-menu-item"
        @click="handleContextAction('share')"
      >
        <Icon icon="ep:share" class="menu-icon" />
        <span>{{ t('cloud.fileList.share') }}</span>
      </div>
      <div class="context-menu-divider"></div>
      <div
        v-if="contextMenuItem?.type === 'file'"
        v-hasPermi="['infra:cloud:file:update']"
        class="context-menu-item"
        @click="handleContextAction('rename')"
      >
        <Icon icon="ep:edit" class="menu-icon" />
        <span>{{ t('cloud.fileList.rename') }}</span>
      </div>
      <div
        v-if="contextMenuItem?.type === 'folder'"
        v-hasPermi="['infra:cloud:folder:update']"
        class="context-menu-item"
        @click="handleContextAction('rename')"
      >
        <Icon icon="ep:edit" class="menu-icon" />
        <span>{{ t('cloud.fileList.rename') }}</span>
      </div>
      <div
        v-if="contextMenuItem?.type === 'file'"
        v-hasPermi="['infra:cloud:file:update']"
        class="context-menu-item"
        @click="handleContextAction('move')"
      >
        <Icon icon="ep:rank" class="menu-icon" />
        <span>{{ t('cloud.fileList.moveTo') }}</span>
      </div>
      <div
        v-if="contextMenuItem?.type === 'folder'"
        v-hasPermi="['infra:cloud:folder:update']"
        class="context-menu-item"
        @click="handleContextAction('move')"
      >
        <Icon icon="ep:rank" class="menu-icon" />
        <span>{{ t('cloud.fileList.moveTo') }}</span>
      </div>
      <div
        v-if="contextMenuItem?.type === 'file'"
        v-hasPermi="['infra:cloud:file:delete']"
        class="context-menu-item"
        @click="handleContextAction('delete')"
      >
        <Icon icon="ep:delete" class="menu-icon text-danger" />
        <span class="text-danger">{{ t('cloud.fileList.delete') }}</span>
      </div>
      <div
        v-if="contextMenuItem?.type === 'folder'"
        v-hasPermi="['infra:cloud:folder:delete']"
        class="context-menu-item"
        @click="handleContextAction('delete')"
      >
        <Icon icon="ep:delete" class="menu-icon text-danger" />
        <span class="text-danger">{{ t('cloud.fileList.delete') }}</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { ElTable } from 'element-plus'
import type { CloudFolderVO, CloudFileVO, CloudListItemVO } from '@/api/infra/cloud/types'
import {
  formatFileSize,
  SORT_FIELD,
  SORT_FIELD_OPTIONS,
  isImageFile
} from '@/utils/cloudDrive/constants'
import { getFileIcon, getFileColor } from '@/utils/cloudDrive/icons'
import { formatDate } from '@/utils/formatTime'
import { useI18n } from '@/hooks/web/useI18n'

defineOptions({ name: 'CloudFileList' })

const { t } = useI18n()

const props = withDefaults(
  defineProps<{
    folders: CloudFolderVO[]
    files: CloudFileVO[]
    loading?: boolean
    spaceType?: number // 空间类型：1-个人 2-部门 3-企业
  }>(),
  {
    loading: false
  }
)

// 是否是部门云盘
const isDeptSpace = computed(() => props.spaceType === 2)

const emit = defineEmits<{
  (e: 'upload'): void
  (e: 'new-folder'): void
  (e: 'open-folder', folder: CloudFolderVO): void
  (e: 'preview', file: CloudFileVO): void
  (e: 'download', items: CloudListItemVO[]): void
  (e: 'share', item: CloudListItemVO): void
  (e: 'rename', item: CloudListItemVO): void
  (e: 'permission', folder: CloudFolderVO): void
  (e: 'move', items: CloudListItemVO[]): void
  (e: 'delete', items: CloudListItemVO[]): void
  (e: 'search', keyword: string): void
}>()

// 视图模式
const viewMode = ref<'list' | 'grid'>('list')

// 排序
const sortField = ref(SORT_FIELD.NAME)
const sortOrder = ref<'asc' | 'desc'>('asc')
const sortOptions = SORT_FIELD_OPTIONS

const currentSortLabel = computed(() => {
  const option = sortOptions.find((o) => o.value === sortField.value)
  if (option) return option.label
  return t('cloud.fileList.sortByName')
})

// 搜索
const searchKeyword = ref('')

// 选中项
const selectedItems = ref<CloudListItemVO[]>([])
const tableRef = ref<InstanceType<typeof ElTable>>()

// 右键菜单
const contextMenuVisible = ref(false)
const contextMenuRef = ref<HTMLDivElement>()
const contextMenuPosition = ref({ x: 0, y: 0 })
const contextMenuItem = ref<CloudListItemVO | null>(null)

// 合并文件夹和文件为统一列表
const displayList = computed<CloudListItemVO[]>(() => {
  const folders: CloudListItemVO[] = props.folders.map((f) => ({
    id: f.id,
    uniqueKey: `folder-${f.id}`, // 唯一键
    name: f.name,
    type: 'folder' as const,
    size: f.totalSize, // 文件夹总大小
    userId: f.userId || 0,
    userName: f.userName, // 创建者名称
    permission: f.permission, // 传递权限字段
    createTime: f.createTime,
    updateTime: f.updateTime,
    raw: f
  }))

  const files: CloudListItemVO[] = props.files.map((f) => ({
    id: f.id,
    uniqueKey: `file-${f.id}`, // 唯一键
    name: f.name,
    type: 'file' as const,
    size: f.size,
    fileType: f.type,
    extension: f.extension,
    url: f.url,
    userId: f.userId,
    userName: f.userName,
    createTime: f.createTime,
    updateTime: f.updateTime,
    raw: f
  }))

  // 合并并排序（文件夹在前）
  let result = [...folders, ...files]

  // 应用排序
  result.sort((a, b) => {
    // 文件夹始终在前
    if (a.type !== b.type) {
      return a.type === 'folder' ? -1 : 1
    }

    let compare = 0
    switch (sortField.value) {
      case SORT_FIELD.NAME:
        compare = a.name.localeCompare(b.name)
        break
      case SORT_FIELD.SIZE:
        compare = (a.size || 0) - (b.size || 0)
        break
      case SORT_FIELD.CREATE_TIME:
        compare = new Date(a.createTime).getTime() - new Date(b.createTime).getTime()
        break
      case SORT_FIELD.UPDATE_TIME:
        compare = new Date(a.updateTime).getTime() - new Date(b.updateTime).getTime()
        break
    }

    return sortOrder.value === 'asc' ? compare : -compare
  })

  return result
})

// 检查是否选中
const isSelected = (item: CloudListItemVO): boolean => {
  return selectedItems.value.some((i) => i.uniqueKey === item.uniqueKey)
}

// 处理上传
const handleUpload = () => {
  emit('upload')
}

// 处理新建文件夹
const handleNewFolder = () => {
  emit('new-folder')
}

// 处理项目点击（打开文件夹或预览文件）
const handleItemClick = (item: CloudListItemVO) => {
  if (item.type === 'folder') {
    emit('open-folder', item.raw as CloudFolderVO)
  } else {
    emit('preview', item.raw as CloudFileVO)
  }
}

// 处理行双击
const handleRowDblClick = (row: CloudListItemVO) => {
  handleItemClick(row)
}

// 处理表格选择变化
const handleSelectionChange = (selection: CloudListItemVO[]) => {
  selectedItems.value = selection
}

// 处理卡片点击
const handleCardClick = (event: MouseEvent, item: CloudListItemVO) => {
  if (event.ctrlKey || event.metaKey) {
    // Ctrl/Cmd + 点击：切换选中状态
    const index = selectedItems.value.findIndex((i) => i.uniqueKey === item.uniqueKey)
    if (index > -1) {
      selectedItems.value.splice(index, 1)
    } else {
      selectedItems.value.push(item)
    }
  } else {
    // 普通点击：单选
    selectedItems.value = [item]
  }
}

// 处理复选框变化
const handleCheckboxChange = (checked: boolean | string | number, item: CloudListItemVO) => {
  if (checked) {
    if (!isSelected(item)) {
      selectedItems.value.push(item)
    }
  } else {
    const index = selectedItems.value.findIndex((i) => i.uniqueKey === item.uniqueKey)
    if (index > -1) {
      selectedItems.value.splice(index, 1)
    }
  }
}

// 处理预览
const handlePreview = (item: CloudListItemVO) => {
  if (item.type === 'file') {
    emit('preview', item.raw as CloudFileVO)
  }
}

// 处理下载
const handleDownload = (item: CloudListItemVO) => {
  emit('download', [item])
}

// 处理分享
const handleShare = (item: CloudListItemVO) => {
  emit('share', item)
}

// 处理权限设置
const handlePermission = (item: CloudListItemVO) => {
  if (item.type === 'folder') {
    emit('permission', item.raw as CloudFolderVO)
  }
}

// 处理重命名
const handleRename = (item: CloudListItemVO) => {
  emit('rename', item)
}

// 处理移动
const handleMove = (item: CloudListItemVO) => {
  emit('move', [item])
}

// 处理更多操作
// 批量操作
const handleBatchDownload = () => {
  emit('download', selectedItems.value)
}

const handleBatchMove = () => {
  emit('move', selectedItems.value)
}

const handleBatchDelete = () => {
  emit('delete', selectedItems.value)
}

// 搜索
const handleSearch = () => {
  emit('search', searchKeyword.value)
}

// 排序变化
const handleSortChange = (field: string) => {
  if (sortField.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortOrder.value = 'asc'
  }
}

// 右键菜单
const handleRowContextMenu = (event: MouseEvent | Event, row: CloudListItemVO) => {
  const mouseEvent = event as MouseEvent
  mouseEvent.preventDefault()
  contextMenuItem.value = row
  contextMenuPosition.value = { x: mouseEvent.clientX, y: mouseEvent.clientY }
  contextMenuVisible.value = true
}

const handleContextAction = (action: string) => {
  contextMenuVisible.value = false
  if (!contextMenuItem.value) return

  switch (action) {
    case 'open':
      handleItemClick(contextMenuItem.value)
      break
    case 'download':
      handleDownload(contextMenuItem.value)
      break
    case 'share':
      handleShare(contextMenuItem.value)
      break
    case 'rename':
      emit('rename', contextMenuItem.value)
      break
    case 'move':
      emit('move', [contextMenuItem.value])
      break
    case 'delete':
      emit('delete', [contextMenuItem.value])
      break
  }
}

// 关闭右键菜单
const closeContextMenu = (event: MouseEvent) => {
  if (contextMenuRef.value && !contextMenuRef.value.contains(event.target as Node)) {
    contextMenuVisible.value = false
  }
}

// 清空选择
const clearSelection = () => {
  selectedItems.value = []
  tableRef.value?.clearSelection()
}

onMounted(() => {
  document.addEventListener('click', closeContextMenu)
})

onUnmounted(() => {
  document.removeEventListener('click', closeContextMenu)
})

// 暴露方法
defineExpose({
  clearSelection
})
</script>

<style lang="scss" src="../styles/cloud-drive-premium.scss"></style>

<style lang="scss" scoped>
.cloud-file-list {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.toolbar.cloud-file-toolbar {
  padding: 14px 18px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  background: linear-gradient(
    180deg,
    var(--el-fill-color-blank) 0%,
    var(--el-bg-color) 100%
  );

  .toolbar-row {
    display: flex;
    align-items: center;
    width: 100%;
    min-width: 0;
    flex-wrap: wrap;
    gap: 10px;
    row-gap: 10px;
  }

  .toolbar-start {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    row-gap: 10px;
    min-width: 0;
    flex: 1;
  }

  .toolbar-search-group {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
  }

  .toolbar-search-input {
    width: 200px;
  }

  .toolbar-actions-group {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    row-gap: 10px;
    min-height: 32px;
  }

  .toolbar-view-group {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 8px;
    margin-left: auto;
  }

  .toolbar-batch-divider {
    height: 28px;
    margin: 0 2px;
  }

  .selected-count {
    margin-left: 8px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  :deep(.el-input) {
    --el-input-border-radius: 10px;
  }
}

/* 列表与网格共用内容区内边距；顶部留白避免表头/网格区贴紧工具栏底边线 */
.list-view,
.grid-view {
  flex: 1;
  min-height: 0;
  padding: 14px 14px 14px;
  box-sizing: border-box;
}

.list-view {
  overflow: hidden;
  display: flex;
  flex-direction: column;

  :deep(.cloud-file-list__table.el-table) {
    width: 100%;
  }

  .cloud-file-list__cell-text {
    display: inline-block;
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: middle;
  }

  .cloud-file-list__row-ops {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-start;
    gap: 4px 8px;
  }

  .list-empty {
    flex: 1;
    min-height: 240px;
    align-self: stretch;
  }

  .cloud-table-shell--fill {
    flex: 1;
    min-height: 0;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-self: stretch;
  }

  .file-name-cell {
    display: flex;
    align-items: center;
    cursor: pointer;

    &:hover .file-name {
      color: var(--el-color-primary);
    }

    .file-icon {
      margin-right: 8px;
      font-size: 20px;
    }

    .file-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .permission-icon {
      margin-left: 6px;
      font-size: 14px;
    }
  }
}

.grid-view {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px;
  overflow-y: auto;
  align-content: start;

  .file-card {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16px 8px;
    cursor: pointer;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 12px;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      transform 0.2s ease;

    &:hover {
      border-color: var(--el-color-primary-light-5);
      box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
      transform: translateY(-1px);

      .card-checkbox {
        opacity: 1;
      }
    }

    &.selected {
      background-color: var(--el-color-primary-light-9);
      border-color: var(--el-color-primary);

      .card-checkbox {
        opacity: 1;
      }
    }

    .card-checkbox {
      position: absolute;
      top: 8px;
      left: 8px;
      opacity: 0;
      transition: opacity 0.2s;
    }

    .card-icon {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 64px;
      height: 64px;
      margin-bottom: 8px;

      .thumbnail {
        width: 100%;
        height: 100%;
        border-radius: 4px;
        object-fit: cover;
      }

      .permission-badge {
        position: absolute;
        right: -4px;
        bottom: -4px;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 20px;
        height: 20px;
        background-color: #909399;
        border-radius: 50%;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);

        &.permission-badge-user {
          background-color: #409eff;
        }
      }
    }

    .card-name {
      width: 100%;
      overflow: hidden;
      font-size: 13px;
      text-align: center;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .card-info {
      margin-top: 4px;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }
  }

  .grid-empty {
    grid-column: 1 / -1;
    min-height: 280px;
  }
}

.context-menu {
  position: fixed;
  z-index: 3000;
  min-width: 160px;
  padding: 4px 0;
  background: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color-light);
  border-radius: 4px;
  box-shadow: var(--el-box-shadow-light);

  .context-menu-item {
    display: flex;
    align-items: center;
    height: 36px;
    padding: 0 16px;
    font-size: 14px;
    color: var(--el-text-color-regular);
    cursor: pointer;

    &:hover {
      background-color: var(--el-fill-color-light);
    }

    .menu-icon {
      margin-right: 8px;
    }
  }

  .context-menu-divider {
    height: 1px;
    margin: 4px 0;
    background-color: var(--el-border-color-lighter);
  }
}

.text-danger {
  color: var(--el-color-danger);
}
</style>
