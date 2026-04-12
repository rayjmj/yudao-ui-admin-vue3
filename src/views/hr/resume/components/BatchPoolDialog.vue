<template>
  <Dialog title="批量加入人才库" v-model="dialogVisible" width="500px">
    <el-form label-width="100px">
      <el-form-item label="已选简历">
        <el-tag type="info">{{ ids.length }} 份</el-tag>
      </el-form-item>
      <el-form-item label="人才库分组">
        <el-tree-select
v-model="selectedPoolId" :data="poolTree"
          :props="{ label: 'name', value: 'id', children: 'children' }"
          check-strictly node-key="id" placeholder="请选择人才库分组" class="!w-full" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">确认</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ResumeApi } from '@/api/hr/resume'
import { TalentPoolApi, TalentPoolVO } from '@/api/hr/talentPool'

const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const ids = ref<number[]>([])
const selectedPoolId = ref<number>()
const poolTree = ref<TalentPoolVO[]>([])

const open = async (resumeIds: number[]) => {
  dialogVisible.value = true
  ids.value = resumeIds
  selectedPoolId.value = undefined
  try {
    poolTree.value = await TalentPoolApi.getTree()
  } catch {}
}
defineExpose({ open })

const handleSubmit = async () => {
  if (!selectedPoolId.value) {
    message.warning('请选择人才库分组')
    return
  }
  loading.value = true
  try {
    await ResumeApi.moveToTalentPool({ ids: ids.value, talentPoolId: selectedPoolId.value })
    message.success('已加入人才库')
    dialogVisible.value = false
    emit('success')
  } finally {
    loading.value = false
  }
}

const emit = defineEmits(['success'])
</script>
