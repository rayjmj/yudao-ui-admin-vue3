<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="800px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="培训名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入培训课程名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="培训类型" prop="trainingType">
            <el-select v-model="formData.trainingType" placeholder="请选择" class="!w-1/1">
              <el-option label="OK镜验配" :value="1" />
              <el-option label="RGP验配" :value="2" />
              <el-option label="护理指导" :value="3" />
              <el-option label="其他" :value="4" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="开始时间" prop="startTime">
            <el-date-picker v-model="formData.startTime" type="datetime" placeholder="选择开始时间" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结束时间" prop="endTime">
            <el-date-picker v-model="formData.endTime" type="datetime" placeholder="选择结束时间" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="地点" prop="location">
            <el-input v-model="formData.location" placeholder="请输入培训地点" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="培训费用" prop="budgetAmount">
            <el-input-number v-model="formData.budgetAmount" :min="0" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="备注" prop="remark">
        <el-input type="textarea" v-model="formData.remark" placeholder="请输入备注" />
      </el-form-item>
      <!-- 培训记录 -->
      <el-divider content-position="left">培训记录</el-divider>
      <el-button type="primary" plain size="small" class="mb-10px" @click="addRecord">
        <Icon icon="ep:plus" class="mr-5px" /> 添加学员
      </el-button>
      <el-table :data="formData.records" border>
        <el-table-column label="医师ID" min-width="100">
          <template #default="{ row }">
            <el-input-number v-model="row.doctorId" :min="1" controls-position="right" size="small" class="!w-1/1" />
          </template>
        </el-table-column>
        <el-table-column label="考核结果" width="130">
          <template #default="{ row }">
            <el-select v-model="row.examResult" size="small">
              <el-option label="未参考" :value="0" />
              <el-option label="通过" :value="1" />
              <el-option label="未通过" :value="2" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="授予资格" width="90" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.certified" />
          </template>
        </el-table-column>
        <el-table-column label="认证编号" min-width="120">
          <template #default="{ row }">
            <el-input v-model="row.certNo" placeholder="请输入" size="small" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="70" align="center">
          <template #default="{ $index }">
            <el-button link type="danger" @click="formData.records.splice($index, 1)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { TrainingApi, TrainingVO } from '@/api/crm/marketing/training'

defineOptions({ name: 'TrainingForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, name: undefined, trainingType: undefined,
  startTime: undefined, endTime: undefined, location: undefined,
  budgetAmount: undefined, ownerUserId: undefined, remark: undefined,
  records: [] as any[]
})
const formRules = reactive({
  name: [{ required: true, message: '培训名称不能为空', trigger: 'blur' }],
  trainingType: [{ required: true, message: '培训类型不能为空', trigger: 'change' }]
})
const formRef = ref()

const addRecord = () => {
  formData.value.records.push({ doctorId: undefined, examResult: 0, certified: false, certNo: '', remark: '' })
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await TrainingApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as TrainingVO
    if (formType.value === 'create') {
      await TrainingApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await TrainingApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, name: undefined, trainingType: undefined,
    startTime: undefined, endTime: undefined, location: undefined,
    budgetAmount: undefined, ownerUserId: undefined, remark: undefined,
    records: []
  }
  formRef.value?.resetFields()
}
</script>
