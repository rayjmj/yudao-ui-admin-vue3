<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="绩效方案ID" prop="schemeId">
        <el-input-number v-model="formData.schemeId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="被考核人ID" prop="userId">
        <el-input-number v-model="formData.userId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="考核期间" prop="periodValue">
        <el-input v-model="formData.periodValue" placeholder="如2026-Q1" />
      </el-form-item>
      <el-form-item label="总分" prop="totalScore">
        <el-input-number v-model="formData.totalScore" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="等级" prop="grade">
        <el-select v-model="formData.grade" placeholder="请选择">
          <el-option label="S" value="S" />
          <el-option label="A" value="A" />
          <el-option label="B" value="B" />
          <el-option label="C" value="C" />
          <el-option label="D" value="D" />
        </el-select>
      </el-form-item>
      <el-form-item label="自评" prop="selfComment">
        <el-input v-model="formData.selfComment" type="textarea" :rows="3" />
      </el-form-item>
      <el-form-item label="上级评语" prop="managerComment">
        <el-input v-model="formData.managerComment" type="textarea" :rows="3" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="formData.status" placeholder="请选择">
          <el-option label="待自评" :value="0" />
          <el-option label="待上级评" :value="1" />
          <el-option label="待HR确认" :value="2" />
          <el-option label="已完成" :value="3" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { PerformanceScoreApi, PerformanceScoreVO } from '@/api/system/hr/performance'
defineOptions({ name: 'ScoreForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<PerformanceScoreVO>>({})
const formRules = reactive({
  schemeId: [{ required: true, message: '绩效方案不能为空', trigger: 'blur' }],
  userId: [{ required: true, message: '被考核人不能为空', trigger: 'blur' }],
  periodValue: [{ required: true, message: '考核期间不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? '新增绩效评分' : '编辑绩效评分'; formType.value = type
  formData.value = { status: 0, totalScore: 0 }
  if (id) { formLoading.value = true; try { formData.value = await PerformanceScoreApi.get(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await PerformanceScoreApi.create(formData.value as PerformanceScoreVO); message.success(t('common.createSuccess')) }
    else { await PerformanceScoreApi.update(formData.value as PerformanceScoreVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
