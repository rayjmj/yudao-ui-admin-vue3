<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.employeeSalary.employee')" prop="employeeId">
            <GenericRemoteIdSelect
              v-model="formData.employeeId"
              :placeholder="t('hr.salary.employeeSalary.employeeSearchCombinedPlaceholder')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="HrEmployeeApi.getPage"
              :load-one="HrEmployeeApi.get"
              :label-formatter="(e) => `${e.name}（${e.employeeNo}）`"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.employeeSalary.structure')">
            <GenericRemoteIdSelect
              v-model="formData.structureId"
              :placeholder="t('hr.salary.employeeSalary.structureSearchPlaceholder')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="SalaryStructureApi.getPage"
              :load-one="SalaryStructureApi.get"
              :label-formatter="(s) => s.name"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.employeeSalary.insuranceScheme')">
            <GenericRemoteIdSelect
              v-model="formData.insuranceSchemeId"
              :placeholder="t('hr.salary.employeeSalary.schemeSearchPlaceholder')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="SocialInsuranceSchemeApi.getPage"
              :load-one="SocialInsuranceSchemeApi.get"
              :label-formatter="(sch) => `${sch.name}（${sch.city}）`"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.employeeSalary.effectiveDate')">
            <el-date-picker v-model="formData.effectiveDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.employeeSalary.baseSalary')">
            <el-input-number v-model="formData.baseSalary" :precision="2" :min="0" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.employeeSalary.postSalary')">
            <el-input-number v-model="formData.postSalary" :precision="2" :min="0" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.employeeSalary.performanceSalary')">
            <el-input-number v-model="formData.performanceSalary" :precision="2" :min="0" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.employeeSalary.socialInsuranceBase')">
            <el-input-number v-model="formData.insuranceBase" :precision="2" :min="0" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.employeeSalary.housingFundPayBase')">
            <el-input-number v-model="formData.housingFundBase" :precision="2" :min="0" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.employeeSalary.bankName')">
            <el-input v-model="formData.bankName" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('hr.salary.employeeSalary.bankAccount')">
        <el-input v-model="formData.bankAccount" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import {
  EmployeeSalaryApi,
  EmployeeSalaryVO,
  SalaryStructureApi,
  SocialInsuranceSchemeApi
} from '@/api/system/hr/salary'
import { HrEmployeeApi } from '@/api/system/hr/employee'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'EmployeeSalaryForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<EmployeeSalaryVO>>({})
const formRules = computed(() => ({
  employeeId: [{ required: true, message: t('hr.salary.employeeSalary.employeeRequired'), trigger: 'change' }]
}))
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? t('hr.salary.employeeSalary.createTitle') : t('hr.salary.employeeSalary.editTitle'); formType.value = type
  formData.value = { baseSalary: 0, postSalary: 0, performanceSalary: 0, insuranceBase: 0, housingFundBase: 0 }
  if (id) {
    formLoading.value = true
    try {
      formData.value = await EmployeeSalaryApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await EmployeeSalaryApi.create(formData.value as EmployeeSalaryVO); message.success(t('common.createSuccess')) }
    else { await EmployeeSalaryApi.update(formData.value as EmployeeSalaryVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
