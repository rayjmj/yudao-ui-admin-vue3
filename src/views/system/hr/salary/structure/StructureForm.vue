<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('hr.salary.structure.structureName')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('hr.salary.structure.schemePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('hr.salary.structure.applyPost')" prop="applyPostIds">
        <el-input v-model="formData.applyPostIds" :placeholder="t('hr.salary.structure.applyPostPlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">{{ t('hr.salary.structure.statusEnabled') }}</el-radio>
          <el-radio :value="1">{{ t('hr.salary.structure.statusDisabled') }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('common.remark')" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { SalaryStructureApi, SalaryStructureVO } from '@/api/system/hr/salary'
defineOptions({ name: 'StructureForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<SalaryStructureVO>>({})
const formRules = reactive({ name: [{ required: true, message: t('hr.salary.structure.nameRequired'), trigger: 'blur' }] })
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? t('hr.salary.structure.createTitle') : t('hr.salary.structure.editTitle'); formType.value = type
  formData.value = { status: 0 }
  if (id) { formLoading.value = true; try { formData.value = await SalaryStructureApi.get(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await SalaryStructureApi.create(formData.value as SalaryStructureVO); message.success(t('common.createSuccess')) }
    else { await SalaryStructureApi.update(formData.value as SalaryStructureVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
