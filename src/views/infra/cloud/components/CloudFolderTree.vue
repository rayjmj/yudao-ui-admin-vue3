<template>
  <div class="cloud-folder-tree">
    <!-- 树形控件 -->
    <el-tree
      ref="treeRef"
      :data="treeData"
      :props="treeProps"
      node-key="id"
      :default-expanded-keys="expandedKeys"
      :highlight-current="true"
      :expand-on-click-node="false"
      :draggable="draggable"
      :allow-drop="allowDrop"
      :allow-drag="allowDrag"
      @node-click="handleNodeClick"
      @node-drop="handleNodeDrop"
      @node-contextmenu="handleContextMenu"
    >
      <template #default="{ node, data }">
        <span class="tree-node" :class="{ 'is-root': !data.parentId }">
          <Icon
            :icon="node.expanded ? 'ep:folder-opened' : 'ep:folder'"
            :color="getNodeColor(data)"
            class="node-icon"
          />
          <span class="node-label">{{ node.label }}</span>
          <span v-if="showCount && data.fileCount !== undefined" class="node-count">
            ({{ data.fileCount }})
          </span>
        </span>
      </template>
    </el-tree>

    <!-- 右键菜单 -->
    <div
      v-show="contextMenuVisible"
      ref="contextMenuRef"
      class="context-menu"
      :style="{ left: contextMenuPosition.x + 'px', top: contextMenuPosition.y + 'px' }"
    >
      <div
        v-for="item in contextMenuItems"
        :key="item.action"
        class="context-menu-item"
        :class="{ disabled: item.disabled }"
        @click="handleContextMenuClick(item)"
      >
        <Icon :icon="item.icon" class="menu-icon" />
        <span>{{ item.label }}</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { ElTree } from 'element-plus'
import type { CloudFolderVO } from '@/api/infra/cloud/types'
import * as CloudFolderApi from '@/api/infra/cloud/folder'
import { SPACE_TYPE } from '@/utils/cloudDrive/constants'
import { useI18n } from '@/hooks/web/useI18n'
import { checkPermi } from '@/utils/permission'

defineOptions({ name: 'CloudFolderTree' })

const { t } = useI18n()

const props = withDefaults(
  defineProps<{
    spaceType: number
    deptId?: number
    draggable?: boolean
    showCount?: boolean
    showContextMenu?: boolean
  }>(),
  {
    draggable: false,
    showCount: false,
    showContextMenu: true
  }
)

const emit = defineEmits<{
  (e: 'node-click', folder: CloudFolderVO | null): void
  (e: 'node-drop', draggingNode: any, dropNode: any, dropType: string): void
  (e: 'create-folder', parentFolder: CloudFolderVO | null): void
  (e: 'rename-folder', folder: CloudFolderVO): void
  (e: 'delete-folder', folder: CloudFolderVO): void
  (e: 'set-permission', folder: CloudFolderVO): void
}>()

// 树形控件引用
const treeRef = ref<InstanceType<typeof ElTree>>()

// 树形数据
const treeData = ref<CloudFolderVO[]>([])
const expandedKeys = ref<number[]>([])

// 树形控件配置
const treeProps = {
  label: 'name',
  children: 'children',
  isLeaf: (data: CloudFolderVO) => data.isLeaf
}

// 当前选中的节点
const currentNode = ref<CloudFolderVO | null>(null)

// 右键菜单
const contextMenuVisible = ref(false)
const contextMenuRef = ref<HTMLDivElement>()
const contextMenuPosition = ref({ x: 0, y: 0 })
const contextMenuNode = ref<CloudFolderVO | null>(null)

// 右键菜单项（与后端 CloudFolderController / CloudPermissionController @PreAuthorize 一致）
const contextMenuItems = computed(() => {
  const items: {
    action: string
    label: string
    icon: string
    disabled: boolean
    perm?: string[]
  }[] = [
    {
      action: 'create',
      label: t('cloud.folderTree.contextNewFolder'),
      icon: 'ep:folder-add',
      disabled: false,
      perm: ['infra:cloud:folder:create']
    },
    {
      action: 'rename',
      label: t('cloud.folderTree.contextRename'),
      icon: 'ep:edit',
      disabled: !contextMenuNode.value,
      perm: ['infra:cloud:folder:update']
    },
    {
      action: 'delete',
      label: t('cloud.folderTree.contextDelete'),
      icon: 'ep:delete',
      disabled: !contextMenuNode.value || !contextMenuNode.value.parentId,
      perm: ['infra:cloud:folder:delete']
    },
    {
      action: 'permission',
      label: t('cloud.folderTree.contextPermission'),
      icon: 'ep:setting',
      disabled: !contextMenuNode.value || props.spaceType === SPACE_TYPE.PERSONAL,
      perm: ['infra:cloud:permission:query', 'infra:cloud:permission:create']
    }
  ]
  return items
    .filter((item) => !item.perm || checkPermi(item.perm))
    .map(({ perm: _p, ...rest }) => rest)
})

// 获取节点颜色
const getNodeColor = (data: CloudFolderVO): string => {
  if (!data.parentId) {
    // 根节点颜色
    switch (props.spaceType) {
      case SPACE_TYPE.PERSONAL:
        return '#409EFF'
      case SPACE_TYPE.DEPARTMENT:
        return '#67C23A'
      case SPACE_TYPE.ENTERPRISE:
        return '#E6A23C'
      default:
        return '#909399'
    }
  }
  return '#909399'
}

// 加载树形数据
const loadTreeData = async () => {
  try {
    const data = await CloudFolderApi.getCloudFolderTree(props.spaceType, props.deptId)
    treeData.value = data || []
    // 默认展开根节点
    if (data && data.length > 0) {
      expandedKeys.value = [data[0].id]
    }
  } catch (error) {
    console.error('加载文件夹树失败:', error)
  }
}

// 刷新树形数据
const refresh = () => {
  loadTreeData()
}

// 节点点击
const handleNodeClick = (data: CloudFolderVO) => {
  currentNode.value = data
  emit('node-click', data)
}

// 选中根节点（全部文件）
const selectRoot = () => {
  currentNode.value = null
  emit('node-click', null)
  treeRef.value?.setCurrentKey(null as any)
}

// 拖拽相关
const allowDrop = (draggingNode: any, dropNode: any, type: string): boolean => {
  // 不允许拖拽到根节点之前或之后
  if (!dropNode.data.parentId && type !== 'inner') {
    return false
  }
  return true
}

const allowDrag = (draggingNode: any): boolean => {
  // 根节点不允许拖拽
  return !!draggingNode.data.parentId
}

const handleNodeDrop = (draggingNode: any, dropNode: any, dropType: string) => {
  emit('node-drop', draggingNode, dropNode, dropType)
}

// 右键菜单
const handleContextMenu = (event: MouseEvent, data: CloudFolderVO) => {
  if (!props.showContextMenu) return

  event.preventDefault()
  contextMenuNode.value = data
  contextMenuPosition.value = { x: event.clientX, y: event.clientY }
  contextMenuVisible.value = true
}

const handleContextMenuClick = (item: { action: string; disabled: boolean }) => {
  if (item.disabled) return

  contextMenuVisible.value = false
  const folder = contextMenuNode.value

  switch (item.action) {
    case 'create':
      emit('create-folder', folder)
      break
    case 'rename':
      if (folder) emit('rename-folder', folder)
      break
    case 'delete':
      if (folder) emit('delete-folder', folder)
      break
    case 'permission':
      if (folder) emit('set-permission', folder)
      break
  }
}

// 点击其他地方关闭右键菜单
const closeContextMenu = (event: MouseEvent) => {
  if (contextMenuRef.value && !contextMenuRef.value.contains(event.target as Node)) {
    contextMenuVisible.value = false
  }
}

// 设置当前选中节点
const setCurrentKey = (key: number | null) => {
  if (key === null) {
    treeRef.value?.setCurrentKey(null as any)
  } else {
    treeRef.value?.setCurrentKey(key)
  }
}

// 获取当前选中节点
const getCurrentNode = () => currentNode.value

// 监听属性变化 - 分开监听确保每个变化都能触发刷新
watch(
  () => props.spaceType,
  () => {
    loadTreeData()
  }
)

watch(
  () => props.deptId,
  () => {
    loadTreeData()
  }
)

onMounted(() => {
  loadTreeData()
  document.addEventListener('click', closeContextMenu)
})

onUnmounted(() => {
  document.removeEventListener('click', closeContextMenu)
})

// 暴露方法
defineExpose({
  refresh,
  selectRoot,
  setCurrentKey,
  getCurrentNode
})
</script>

<style lang="scss" scoped>
.cloud-folder-tree {
  height: 100%;
  overflow-y: auto;

  :deep(.el-tree) {
    background: transparent;

    .el-tree-node__content {
      height: 38px;
      margin-bottom: 2px;
      border-radius: 8px;
      transition: background 0.15s ease;

      &:hover {
        background-color: var(--el-fill-color-light);
      }
    }

    .el-tree-node.is-current > .el-tree-node__content {
      background-color: var(--el-color-primary-light-9);
      font-weight: 500;
    }
  }

  .tree-node {
    display: flex;
    align-items: center;
    font-size: 14px;

    &.is-root {
      font-weight: 500;
    }

    .node-icon {
      margin-right: 6px;
      font-size: 16px;
    }

    .node-label {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .node-count {
      margin-left: 4px;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }
  }
}

.context-menu {
  position: fixed;
  z-index: 3000;
  min-width: 140px;
  padding: 4px 0;
  background: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color-light);
  border-radius: 4px;
  box-shadow: var(--el-box-shadow-light);

  .context-menu-item {
    display: flex;
    align-items: center;
    height: 32px;
    padding: 0 16px;
    font-size: 14px;
    color: var(--el-text-color-regular);
    cursor: pointer;

    &:hover:not(.disabled) {
      background-color: var(--el-fill-color-light);
    }

    &.disabled {
      color: var(--el-text-color-placeholder);
      cursor: not-allowed;
    }

    .menu-icon {
      margin-right: 8px;
    }
  }
}
</style>
