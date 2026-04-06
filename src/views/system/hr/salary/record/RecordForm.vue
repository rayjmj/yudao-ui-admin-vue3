<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px" v-loading="formLoading">
      <el-form-item :label="t('hr.salary.salaryMonth')" prop="salaryMonth">
        <el-input v-model="formData.salaryMonth" :placeholder="t('hr.salary.salaryMonthPlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('hr.salary.dept')">
        <el-tree-select
          v-model="formData.deptId"
          :data="deptTree"
          :props="defaultProps"
          check-strictly
          clearable
          filterable
          node-key="id"
          :placeholder="t('hr.salary.deptPlaceholder')"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item :label="t('hr.salary.totalEmployees')">
        <el-input-number v-model="formData.totalEmployees" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('hr.salary.totalGross')">
        <el-input-number v-model="formData.totalGross" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('hr.salary.totalDeduction')">
        <el-input-number v-model="formData.totalDeduction" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('hr.salary.totalNet')">
        <el-input-number v-model="formData.totalNet" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('hr.salary.totalCompanyCostLabel')">
        <el-input-number v-model="formData.totalCompanyCost" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="formData.status" :placeholder="t('common.selectText')">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.HR_SALARY_STATUS)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { SalaryRecordApi, SalaryRecordVO } from '@/api/system/hr/salary'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { useDeptTree } from '@/hooks/web/useDeptTree'
import { defaultProps } from '@/utils/tree'
defineOptions({ name: 'RecordForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<SalaryRecordVO>>({})
const formRules = reactive({ salaryMonth: [{ required: true, message: t('hr.salary.form.salaryMonthRequired'), trigger: 'blur' }] })
const formRef = ref()
const { deptTree, loadDeptTree } = useDeptTree()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? t('hr.salary.form.createTitle') : t('hr.salary.form.editTitle'); formType.value = type
  formData.value = { status: 0, totalEmployees: 0, totalGross: 0, totalDeduction: 0, totalNet: 0, totalCompanyCost: 0 }
  formLoading.value = true
  try {
    await loadDeptTree()
    if (id) {
      formData.value = await SalaryRecordApi.get(id)
    }
  } finally {
    formLoading.value = false
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await SalaryRecordApi.create(formData.value as SalaryRecordVO); message.success(t('common.createSuccess')) }
    else { await SalaryRecordApi.update(formData.value as SalaryRecordVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
