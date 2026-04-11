<template>
  <div class="dept-tree-panel">
    <div class="dept-tree-panel__header">
      <span class="dept-tree-panel__title">{{ t('sys.user.dept') }}</span>
    </div>
    <el-input
      v-model="deptName"
      class="dept-tree-panel__search"
      clearable
      :placeholder="t('system.u.qingShuRuBuMenMingCheng')"
    >
      <template #prefix>
        <Icon icon="ep:search" class="dept-tree-panel__search-icon" />
      </template>
    </el-input>
    <div class="dept-tree-panel__tree">
      <el-tree
        ref="treeRef"
        :data="deptList"
        :expand-on-click-node="false"
        :filter-node-method="filterNode"
        :props="defaultProps"
        default-expand-all
        highlight-current
        node-key="id"
        @node-click="handleNodeClick"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ElTree } from 'element-plus'
import * as DeptApi from '@/api/system/dept'
import { defaultProps, handleTree } from '@/utils/tree'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineOptions({ name: 'SystemUserDeptTree' })

const deptName = ref('')
const deptList = ref<Tree[]>([]) // 树形结构
const treeRef = ref<InstanceType<typeof ElTree>>()

/** 获得部门树 */
const getTree = async () => {
  const res = await DeptApi.getSimpleDeptList()
  deptList.value = []
  deptList.value.push(...handleTree(res))
}

/** 基于名字过滤 */
const filterNode = (name: string, data: Tree) => {
  if (!name) return true
  return data.name.includes(name)
}

/** 处理部门被点击 */
let currentNode: any = {}
const handleNodeClick = async (row: { [key: string]: any }, treeNode: any) => {
  // 判断选中状态
  if (currentNode && currentNode.name === row.name) {
    treeNode.checked = !treeNode.checked
  } else {
    treeNode.checked = true
  }
  if (treeNode.checked) {
    // 选中
    currentNode = row
    emits('node-click', row)
  } else {
    // 取消选中
    treeRef.value!.setCurrentKey(undefined)
    emits('node-click', undefined)
    currentNode = null
  }
}
const emits = defineEmits(['node-click'])

/** 监听deptName */
watch(deptName, (val) => {
  treeRef.value!.filter(val)
})

/** 初始化 */
onMounted(async () => {
  await getTree()
})
</script>

<style lang="scss" scoped>
.dept-tree-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 240px;
}

.dept-tree-panel__header {
  margin-bottom: 12px;
}

.dept-tree-panel__title {
  position: relative;
  display: inline-flex;
  align-items: center;
  padding-left: 10px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--el-text-color-primary);

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    width: 3px;
    height: 14px;
    border-radius: 2px;
    background: var(--el-color-primary);
    transform: translateY(-50%);
  }
}

.dept-tree-panel__search {
  width: 100%;
  margin-bottom: 12px;

  :deep(.el-input__wrapper) {
    border-radius: 8px;
    box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.12) inset;
    transition:
      box-shadow 0.15s ease,
      background-color 0.15s ease;
  }

  :deep(.el-input__wrapper:hover) {
    box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.18) inset;
  }

  :deep(.el-input__wrapper.is-focus) {
    box-shadow: 0 0 0 1px var(--el-color-primary) inset;
  }
}

.dept-tree-panel__search-icon {
  color: var(--el-text-color-placeholder);
}

.dept-tree-panel__tree {
  flex: 1;
  min-height: 0;
  padding: 8px 6px 10px;
  overflow: auto;
  border-radius: 8px;
  background: color-mix(in srgb, rgb(15, 23, 42) 3.5%, var(--el-bg-color));
  box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.06) inset;

  :deep(.el-tree) {
    --el-tree-node-content-height: 34px;
    background: transparent;
    font-size: 13px;
    color: var(--el-text-color-regular);
  }

  :deep(.el-tree-node__content) {
    margin-bottom: 2px;
    border-radius: 6px;
    transition:
      background-color 0.15s ease,
      color 0.15s ease;
  }

  :deep(.el-tree-node__content:hover) {
    color: var(--el-text-color-primary);
    background-color: color-mix(in srgb, var(--el-color-primary) 9%, transparent) !important;
  }

  :deep(.el-tree-node.is-current > .el-tree-node__content) {
    font-weight: 600;
    color: var(--el-color-primary);
    background: color-mix(in srgb, var(--el-color-primary) 14%, transparent) !important;
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--el-color-primary) 28%, transparent);
  }

  :deep(.el-tree-node__expand-icon) {
    margin-right: 2px;
    padding: 4px;
    font-size: 14px;
    color: var(--el-text-color-secondary);
    border-radius: 4px;
    transition:
      transform 0.2s ease,
      color 0.15s ease,
      background-color 0.15s ease;
  }

  :deep(.el-tree-node__expand-icon:hover) {
    color: var(--el-color-primary);
    background: color-mix(in srgb, var(--el-color-primary) 8%, transparent);
  }

  :deep(.el-tree-node__expand-icon.is-leaf) {
    visibility: hidden;
    width: 14px;
    min-width: 14px;
    padding: 0;
    margin-right: 2px;
  }

  :deep(.el-tree-node__expand-icon.expanded) {
    transform: rotate(90deg);
  }
}
</style>
