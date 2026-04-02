<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="所属客户" prop="customerId">
        <el-select v-model="formData.customerId" placeholder="请选择客户" filterable class="!w-1/1" @change="handleCustomerChange">
          <el-option v-for="c in customerList" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="所属科室" prop="departmentId">
        <el-select v-model="formData.departmentId" placeholder="请选择科室" filterable clearable class="!w-1/1">
          <el-option v-for="d in departmentList" :key="d.id" :label="d.name" :value="d.id" />
        </el-select>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="竞品品牌" prop="competitorBrand">
            <el-input v-model="formData.competitorBrand" placeholder="请输入竞品品牌" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="竞品产品" prop="competitorProduct">
            <el-input v-model="formData.competitorProduct" placeholder="请输入竞品产品名称" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="事件类型" prop="eventType">
            <el-select v-model="formData.eventType" placeholder="请选择事件类型" class="!w-1/1">
              <el-option label="竞品入驻" :value="1" />
              <el-option label="竞品降价" :value="2" />
              <el-option label="竞品学术活动" :value="3" />
              <el-option label="竞品中标" :value="4" />
              <el-option label="其他" :value="5" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="记录日期" prop="recordDate">
            <el-date-picker v-model="formData.recordDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="事件内容" prop="content">
        <el-input type="textarea" :rows="3" v-model="formData.content" placeholder="请输入事件内容详情" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { CompetitorRecordApi, CompetitorRecordVO } from '@/api/crm/competitorRecord'
import { CustomerDepartmentApi } from '@/api/crm/customerDepartment'
import * as CustomerApi from '@/api/crm/customer'

defineOptions({ name: 'CompetitorRecordForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, customerId: undefined, departmentId: undefined,
  competitorBrand: undefined, competitorProduct: undefined,
  eventType: undefined, content: undefined, recordDate: undefined
})
const formRules = reactive({
  customerId: [{ required: true, message: '客户不能为空', trigger: 'change' }],
  competitorBrand: [{ required: true, message: '竞品品牌不能为空', trigger: 'blur' }],
  eventType: [{ required: true, message: '事件类型不能为空', trigger: 'change' }],
  content: [{ required: true, message: '事件内容不能为空', trigger: 'blur' }]
})
const formRef = ref()
const customerList = ref<any[]>([])
const departmentList = ref<any[]>([])

const handleCustomerChange = async (customerId: number) => {
  formData.value.departmentId = undefined
  if (customerId) {
    try {
      const data = await CustomerDepartmentApi.getPage({ pageNo: 1, pageSize: 100, customerId })
      departmentList.value = data.list || []
    } catch { departmentList.value = [] }
  } else {
    departmentList.value = []
  }
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  try { customerList.value = await CustomerApi.getCustomerSimpleList() } catch {}
  if (id) {
    formLoading.value = true
    try {
      formData.value = await CompetitorRecordApi.get(id)
      if (formData.value.customerId) await handleCustomerChange(formData.value.customerId)
    } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as CompetitorRecordVO
    if (formType.value === 'create') {
      await CompetitorRecordApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await CompetitorRecordApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, customerId: undefined, departmentId: undefined,
    competitorBrand: undefined, competitorProduct: undefined,
    eventType: undefined, content: undefined, recordDate: undefined
  }
  departmentList.value = []
  formRef.value?.resetFields()
}
</script>
