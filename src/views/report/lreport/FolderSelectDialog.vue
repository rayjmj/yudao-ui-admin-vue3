<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="400px"
    align-center
    :close-on-click-modal="false"
  >
    <div class="folder-select-body">
      <!-- 根目录选项 -->
      <div
        class="folder-node"
        :class="{ selected: selectedId === null }"
        @click="selectedId = null"
      >
        <el-icon><House /></el-icon>
        <span>根目录</span>
        <el-icon v-if="selectedId === null" class="check-icon"><Check /></el-icon>
      </div>

      <!-- 树形文件夹 -->
      <el-tree
        :data="tree"
        node-key="id"
        :props="{ label: 'name', children: 'children' }"
        :highlight-current="false"
        :expand-on-click-node="false"
        default-expand-all
      >
        <template #default="{ data }">
          <div
            class="folder-node"
            :class="{ selected: selectedId === data.id }"
            @click="selectedId = data.id"
          >
            <el-icon><Folder /></el-icon>
            <span>{{ data.name }}</span>
            <el-icon v-if="selectedId === data.id" class="check-icon"><Check /></el-icon>
          </div>
        </template>
      </el-tree>

      <!-- 空状态 -->
      <div v-if="tree.length === 0" class="empty-tip">
        暂无文件夹，可先在左侧新建
      </div>
    </div>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { House, Folder, Check } from '@element-plus/icons-vue'
import { buildFolderTree, type FolderNode } from '@/api/databi/lreportFolder'

const props = defineProps<{
  folders: FolderNode[]
  title?: string
  // 排除某个文件夹自身（避免移动到自己）
  excludeId?: number | null
}>()

const emit = defineEmits<{
  confirm: [folderId: number | null]
}>()

const visible = defineModel<boolean>({ default: false })
const selectedId = ref<number | null>(null)

const tree = computed(() => {
  const filtered = props.folders.filter(f => f.id !== props.excludeId)
  return buildFolderTree(filtered)
})

const title = computed(() => props.title || '选择文件夹')

function handleConfirm() {
  emit('confirm', selectedId.value)
  visible.value = false
}
</script>

<style scoped lang="scss">
.folder-select-body {
  max-height: 360px;
  min-height: 120px;
  padding: 4px 0;
  overflow-y: auto;
}

.folder-node {
  display: flex;
  width: 100%;
  padding: 8px 12px;
  font-size: 13px;
  color: #303133;
  cursor: pointer;
  border-radius: 6px;
  box-sizing: border-box;
  align-items: center;
  gap: 8px;

  &:hover { background: #f5f7ff; }

  &.selected {
    font-weight: 500;
    color: #3370ff;
    background: #e8f0fe;
  }

  .check-icon {
    margin-left: auto;
    font-size: 14px;
    color: #3370ff;
  }
}

:deep(.el-tree) {
  background: transparent;

  .el-tree-node__content {
    height: auto;
    padding: 0;
    background: transparent !important;

    &:hover { background: transparent !important; }
  }

  .el-tree-node__expand-icon {
    color: #909399;
  }
}

.empty-tip {
  padding: 24px 0;
  font-size: 13px;
  color: #909399;
  text-align: center;
}
</style>
