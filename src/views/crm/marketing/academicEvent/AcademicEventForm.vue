<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="800px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="活动名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入活动名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="活动类型" prop="eventType">
            <el-select v-model="formData.eventType" placeholder="请选择" class="!w-1/1">
              <el-option label="全国年会" :value="1" />
              <el-option label="区域沙龙" :value="2" />
              <el-option label="科室会" :value="3" />
              <el-option label="手术演示" :value="4" />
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
      <el-form-item label="地点" prop="location">
        <el-input v-model="formData.location" placeholder="请输入活动地点" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="预算金额" prop="budgetAmount">
            <el-input-number v-model="formData.budgetAmount" :min="0" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="实际费用" prop="actualCost">
            <el-input-number v-model="formData.actualCost" :min="0" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="状态" prop="status">
        <el-select v-model="formData.status" placeholder="请选择" class="!w-240px">
          <el-option label="筹备中" :value="0" />
          <el-option label="进行中" :value="1" />
          <el-option label="已结束" :value="2" />
          <el-option label="已取消" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input type="textarea" v-model="formData.remark" placeholder="请输入备注" />
      </el-form-item>
      <!-- 参会人员 -->
      <el-divider content-position="left">参会人员</el-divider>
      <el-button type="primary" plain size="small" class="mb-10px" @click="addParticipant">
        <Icon icon="ep:plus" class="mr-5px" /> 添加参会人员
      </el-button>
      <el-table :data="formData.participants" border>
        <el-table-column label="医师ID" min-width="120">
          <template #default="{ row }">
            <el-input-number v-model="row.doctorId" :min="1" controls-position="right" class="!w-1/1" />
          </template>
        </el-table-column>
        <el-table-column label="邀请状态" width="140">
          <template #default="{ row }">
            <el-select v-model="row.inviteStatus" size="small">
              <el-option label="已邀请" :value="0" />
              <el-option label="已确认" :value="1" />
              <el-option label="已拒绝" :value="2" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="备注" min-width="120">
          <template #default="{ row }">
            <el-input v-model="row.remark" placeholder="请输入" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="70" align="center">
          <template #default="{ $index }">
            <el-button link type="danger" @click="formData.participants.splice($index, 1)">删除</el-button>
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
import { AcademicEventApi, AcademicEventVO } from '@/api/crm/marketing/academicEvent'

defineOptions({ name: 'AcademicEventForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, name: undefined, eventType: undefined, status: 0,
  startTime: undefined, endTime: undefined, location: undefined,
  budgetAmount: undefined, actualCost: undefined, ownerUserId: undefined,
  remark: undefined, participants: [] as any[]
})
const formRules = reactive({
  name: [{ required: true, message: '活动名称不能为空', trigger: 'blur' }],
  eventType: [{ required: true, message: '活动类型不能为空', trigger: 'change' }]
})
const formRef = ref()

const addParticipant = () => {
  formData.value.participants.push({ doctorId: undefined, inviteStatus: 0, remark: '' })
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await AcademicEventApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as AcademicEventVO
    if (formType.value === 'create') {
      await AcademicEventApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await AcademicEventApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, name: undefined, eventType: undefined, status: 0,
    startTime: undefined, endTime: undefined, location: undefined,
    budgetAmount: undefined, actualCost: undefined, ownerUserId: undefined,
    remark: undefined, participants: []
  }
  formRef.value?.resetFields()
}
</script>
