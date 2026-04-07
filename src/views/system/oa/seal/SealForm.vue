<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('systemOa.seal.sealType')" prop="sealType">
        <el-select v-model="formData.sealType" :placeholder="t('systemOa.common.pleaseSelect')">
          <el-option v-for="opt in sealTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('systemOa.seal.documentName')" prop="documentName">
        <el-input v-model="formData.documentName" :placeholder="t('systemOa.seal.placeholderDoc')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.seal.copies')" prop="copies">
        <el-input-number v-model="formData.copies" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('systemOa.seal.usePurpose')" prop="usePurpose">
        <el-input type="textarea" v-model="formData.usePurpose" :placeholder="t('systemOa.seal.placeholderPurpose')" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('systemOa.common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('systemOa.common.confirm') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { SealApi, SealVO } from '@/api/system/oa/seal'
defineOptions({ name: 'SealForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<SealVO>>({})
const formRules = computed(() => ({
  sealType: [{ required: true, message: t('systemOa.seal.ruleSealType'), trigger: 'change' }],
  documentName: [{ required: true, message: t('systemOa.seal.ruleDocumentName'), trigger: 'blur' }],
  usePurpose: [{ required: true, message: t('systemOa.seal.rulePurpose'), trigger: 'blur' }]
}))
const formRef = ref()

const sealTypeKeys = ['company', 'contract', 'finance', 'legal'] as const
const sealTypeOptions = computed(() =>
  sealTypeKeys.map((key, i) => ({
    value: i + 1,
    label: t(`systemOa.seal.types.${key}`)
  }))
)

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? t('systemOa.seal.titleCreate') : t('systemOa.seal.titleEdit'); formType.value = type
  formData.value = { copies: 1, status: 0 }
  if (id) { formLoading.value = true; try { formData.value = await SealApi.get(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await SealApi.create(formData.value as SealVO); message.success(t('common.createSuccess')) }
    else { await SealApi.update(formData.value as SealVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
