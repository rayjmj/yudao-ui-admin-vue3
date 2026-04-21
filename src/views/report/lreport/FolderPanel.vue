<template>
  <div class="folder-panel">
    <div class="folder-panel-header">
      <span class="folder-panel-title">文件夹</span>
      <el-tooltip content="新建文件夹">
        <el-button link :icon="FolderAdd" @click="openCreateDialog" />
      </el-tooltip>
    </div>

    <!-- 根目录 -->
    <div
      class="folder-item"
      :class="{ active: modelValue === null }"
      @click="handleRootClick"
    >
      <el-icon><Files /></el-icon>
      <span>全部报表</span>
      <span class="folder-count">{{ totalCount }}</span>
    </div>

    <!-- 文件夹树 -->
    <el-tree
      ref="treeRef"
      :data="tree"
      node-key="id"
      :props="{ label: 'name', children: 'children' }"
      :highlight-current="modelValue !== null"
      :current-node-key="modelValue ?? undefined"
      :expand-on-click-node="false"
      @node-click="handleNodeClick"
    >
      <template #default="{ data }">
        <div class="folder-tree-node" @contextmenu.prevent="showMenu($event, data)">
          <el-icon><Folder /></el-icon>
          <span class="node-label">{{ data.name }}</span>
        </div>
      </template>
    </el-tree>

    <!-- 右键菜单 -->
    <div
      v-if="menu.visible"
      class="folder-context-menu"
      :style="{ top: menu.y + 'px', left: menu.x + 'px' }"
      @mouseleave="menu.visible = false"
    >
      <div class="menu-item" @click="openCreateDialogWithParent(menu.data?.id)">
        <el-icon><FolderAdd /></el-icon> 新建子文件夹
      </div>
      <div class="menu-item" @click="handleRename(menu.data)">
        <el-icon><Edit /></el-icon> 重命名
      </div>
      <div class="menu-item danger" @click="handleDelete(menu.data)">
        <el-icon><Delete /></el-icon> 删除
      </div>
    </div>
  </div>

  <!-- 新建文件夹对话框 -->
  <el-dialog v-model="createDialog.visible" title="新建文件夹" width="360px" align-center :close-on-click-modal="false">
    <el-form label-width="80px">
      <el-form-item label="名称">
        <el-input v-model="createDialog.name" placeholder="请输入文件夹名称" clearable @keyup.enter="confirmCreate" />
      </el-form-item>
      <el-form-item label="上级目录">
        <el-tree-select
          v-model="createDialog.parentId"
          :data="[{ id: null, name: '根目录', children: folderTreeWithRoot }]"
          :props="{ label: 'name', children: 'children', value: 'id' }"
          placeholder="选择上级目录（默认根目录）"
          clearable
          check-strictly
          class="!w-full"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="createDialog.visible = false">取消</el-button>
      <el-button type="primary" @click="confirmCreate">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Folder, FolderAdd, Files, Edit, Delete } from '@element-plus/icons-vue'
import { LreportFolderApi, buildFolderTree, type FolderNode } from '@/api/databi/lreportFolder'

const props = defineProps<{ modelValue: number | null; totalCount?: number }>()
const emit = defineEmits(['update:modelValue', 'change'])

const treeRef = ref()
const folders = ref<FolderNode[]>([])
const tree = computed(() => buildFolderTree(folders.value))
// 用于 tree-select 的树（包含根目录节点）
const folderTreeWithRoot = computed(() => buildFolderTree(folders.value))
const menu = ref({ visible: false, x: 0, y: 0, data: null as FolderNode | null })

async function loadFolders() {
  folders.value = await LreportFolderApi.list() || []
}

function handleRootClick() {
  emit('update:modelValue', null)
  // 清除 el-tree 的高亮选中
  treeRef.value?.setCurrentKey(null)
}

function handleNodeClick(data: FolderNode) {
  emit('update:modelValue', data.id)
}

function showMenu(e: MouseEvent, data: FolderNode) {
  menu.value = { visible: true, x: e.clientX, y: e.clientY, data }
}

// 新建文件夹 — 嵌入式对话框
const createDialog = reactive({
  visible: false,
  name: '',
  parentId: null as number | null  // null = 根目录
})

function openCreateDialog() {
  createDialog.name = ''
  createDialog.parentId = null
  createDialog.visible = true
}

function openCreateDialogWithParent(parentId?: number) {
  createDialog.name = ''
  createDialog.parentId = parentId ?? null
  createDialog.visible = true
}

async function confirmCreate() {
  if (!createDialog.name.trim()) {
    ElMessage.warning('请输入文件夹名称')
    return
  }
  await LreportFolderApi.create({
    name: createDialog.name.trim(),
    parentId: createDialog.parentId ?? 0
  })
  ElMessage.success('创建成功')
  createDialog.visible = false
  await loadFolders()
  emit('change')
}

async function handleRename(data: FolderNode | null) {
  if (!data) return
  menu.value.visible = false
  try {
    const { value: name } = await ElMessageBox.prompt('请输入新名称', '重命名', {
      confirmButtonText: '确定', cancelButtonText: '取消',
      inputValue: data.name,
      inputValidator: v => !!v?.trim() || '名称不能为空'
    })
    await LreportFolderApi.rename(data.id, name.trim())
    await loadFolders()
  } catch {}
}

async function handleDelete(data: FolderNode | null) {
  if (!data) return
  menu.value.visible = false
  await ElMessageBox.confirm(
    `确定删除文件夹「${data.name}」？文件夹内的报表将移至根目录。`,
    '删除确认', { type: 'warning' }
  )
  await LreportFolderApi.delete(data.id)
  ElMessage.success('删除成功')
  if (props.modelValue === data.id) emit('update:modelValue', null)
  await loadFolders()
  emit('change')
}

onMounted(loadFolders)
defineExpose({ reload: loadFolders })
</script>

<style scoped lang="scss">
.folder-panel {
  position: relative;
  padding: 8px 0;
}

.folder-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 12px 8px;

  .folder-panel-title {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.5px;
    color: #909399;
    text-transform: uppercase;
  }
}

.folder-item {
  display: flex;
  padding: 7px 12px;
  margin: 0 6px 2px;
  font-size: 13px;
  color: #606266;
  cursor: pointer;
  border-radius: 6px;
  transition: background 0.15s;
  align-items: center;
  gap: 6px;

  &:hover { background: #f5f7ff; }

  &.active { 
    font-weight: 500;
    color: #3370ff;
    background: #e8f0fe;
  }

  .folder-count {
    padding: 1px 5px;
    margin-left: auto;
    font-size: 11px;
    color: #c0c4cc;
    background: #f0f0f0;
    border-radius: 8px;
  }
}

:deep(.el-tree) {
  background: transparent;

  .el-tree-node__content {
    height: 32px;
    margin: 0 6px 2px;
    border-radius: 6px;

    &:hover { background: #f5f7ff; }
  }

  .is-current > .el-tree-node__content {
    color: #3370ff;
    background: #e8f0fe;
  }
}

.folder-tree-node {
  display: flex;
  width: 100%;
  font-size: 13px;
  align-items: center;
  gap: 6px;

  .node-label {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.folder-context-menu {
  position: fixed;
  z-index: 9999;
  min-width: 150px;
  padding: 4px;
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgb(0 0 0 / 12%);

  .menu-item {
    display: flex;
    padding: 8px 12px;
    font-size: 13px;
    color: #303133;
    cursor: pointer;
    border-radius: 4px;
    align-items: center;
    gap: 8px;

    &:hover { background: #f5f7ff; }

    &.danger { color: #f56c6c;

 &:hover { background: #fff1f0; } }
  }
}
</style>
