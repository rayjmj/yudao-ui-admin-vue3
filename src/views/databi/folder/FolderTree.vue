<template>
  <div class="folder-tree">
    <div class="folder-header">
      <span class="folder-title">文件夹</span>
      <el-button link type="primary" size="small" @click="handleAdd" v-hasPermi="['databi:folder:create']">
        <Icon icon="ep:plus" />
      </el-button>
    </div>
    <div class="folder-item" :class="{ active: !modelValue }" @click="emit('update:modelValue', undefined)">
      全部
    </div>
    <el-tree
:data="treeData" :props="{ label: 'name', children: 'children' }" node-key="id"
      :current-node-key="modelValue" highlight-current @node-click="handleNodeClick"
      :expand-on-click-node="false" default-expand-all v-loading="loading">
      <template #default="{ node, data }">
        <div class="folder-node">
          <Icon icon="ep:folder" class="mr-4px" />
          <span>{{ node.label }}</span>
          <span class="folder-actions">
            <el-button link size="small" @click.stop="handleEdit(data)"><Icon icon="ep:edit" /></el-button>
            <el-button link size="small" type="danger" @click.stop="handleDelete(data)"><Icon icon="ep:delete" /></el-button>
          </span>
        </div>
      </template>
    </el-tree>
    <el-dialog v-model="formVisible" :title="formData.id ? '编辑文件夹' : '新建文件夹'" width="400px" append-to-body>
      <el-form :model="formData" label-width="80px">
        <el-form-item label="名称" required>
          <el-input v-model="formData.name" placeholder="文件夹名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { FolderApi } from '@/api/databi/folder'
import { useMessage } from '@/hooks/web/useMessage'

const props = defineProps<{ resourceType: number; modelValue?: number }>()
const emit = defineEmits(['update:modelValue'])
const message = useMessage()
const treeData = ref<any[]>([])
const loading = ref(false)
const formVisible = ref(false)
const submitting = ref(false)
const formData = ref<any>({ name: '', parentId: 0 })

const loadTree = async () => {
  loading.value = true
  try { treeData.value = await FolderApi.getFolderTree(props.resourceType) } finally { loading.value = false }
}

const handleNodeClick = (data: any) => emit('update:modelValue', data.id)
const handleAdd = () => { formData.value = { name: '', parentId: 0, resourceType: props.resourceType }; formVisible.value = true }
const handleEdit = (data: any) => { formData.value = { ...data }; formVisible.value = true }
const handleDelete = async (data: any) => {
  await FolderApi.deleteFolder(data.id)
  message.success('已删除')
  await loadTree()
}
const handleSubmit = async () => {
  submitting.value = true
  try {
    if (formData.value.id) await FolderApi.updateFolder(formData.value)
    else await FolderApi.createFolder({ ...formData.value, resourceType: props.resourceType })
    message.success('保存成功')
    formVisible.value = false
    await loadTree()
  } finally { submitting.value = false }
}

onMounted(loadTree)
watch(() => props.resourceType, loadTree)
</script>

<style scoped lang="scss">
.folder-tree { padding: 10px; }
.folder-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.folder-title { font-weight: 600; font-size: 14px; }
.folder-item { padding: 6px 12px; cursor: pointer; border-radius: 4px; font-size: 13px;
  &:hover, &.active { background: var(--el-color-primary-light-9); color: var(--el-color-primary); }
}
.folder-node { display: flex; align-items: center; flex: 1; font-size: 13px;
  .folder-actions { margin-left: auto; display: none; }
  &:hover .folder-actions { display: inline-flex; }
}
</style>
