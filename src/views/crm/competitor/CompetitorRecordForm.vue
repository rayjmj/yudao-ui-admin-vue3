<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('crm.competitor.customerName')" prop="customerId">
        <GenericRemoteIdSelect
          v-model="formData.customerId"
          :placeholder="t('crm.competitor.customerPlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="CustomerApi.getCustomerPage"
          :load-one="CustomerApi.getCustomer"
          :label-formatter="(c) => c.name"
          @update:model-value="(v) => handleCustomerChange(v)"
        />
      </el-form-item>
      <el-form-item :label="t('crm.competitor.departmentName')" prop="departmentId">
        <el-select v-model="formData.departmentId" :placeholder="t('crm.competitor.departmentPlaceholder')" filterable clearable class="!w-1/1">
          <el-option v-for="d in departmentList" :key="d.id" :label="d.name" :value="d.id" />
        </el-select>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.competitor.competitorBrand')" prop="competitorBrand">
            <el-input v-model="formData.competitorBrand" :placeholder="t('crm.competitor.competitorBrandPlaceholder')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.competitor.competitorProduct')" prop="competitorProduct">
            <el-input v-model="formData.competitorProduct" :placeholder="t('crm.competitor.competitorProductPlaceholder')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.competitor.eventType')" prop="eventType">
            <el-select v-model="formData.eventType" :placeholder="t('crm.competitor.eventTypePlaceholder')" class="!w-1/1">
              <el-option v-for="dict in getIntDictOptions(DICT_TYPE.CRM_COMPETITOR_EVENT_TYPE)" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.competitor.recordDate')" prop="recordDate">
            <el-date-picker v-model="formData.recordDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.competitor.content')" prop="content">
        <el-input type="textarea" :rows="3" v-model="formData.content" :placeholder="t('crm.competitor.contentPlaceholder')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { CompetitorRecordApi, CompetitorRecordVO } from '@/api/crm/competitorRecord'
import { CustomerDepartmentApi } from '@/api/crm/customerDepartment'
import * as CustomerApi from '@/api/crm/customer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'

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
  customerId: [{ required: true, message: t('crm.competitor.form.customerRequired'), trigger: 'change' }],
  competitorBrand: [{ required: true, message: t('crm.competitor.form.competitorBrandRequired'), trigger: 'blur' }],
  eventType: [{ required: true, message: t('crm.competitor.form.eventTypeRequired'), trigger: 'change' }],
  content: [{ required: true, message: t('crm.competitor.form.contentRequired'), trigger: 'blur' }]
})
const formRef = ref()
const departmentList = ref<any[]>([])

const handleCustomerChange = async (customerId: number | undefined) => {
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
