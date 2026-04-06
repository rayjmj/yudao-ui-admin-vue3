<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('pageLabels.p2291e3c48d')" prop="sealType">
        <el-select v-model="formData.sealType" :placeholder="t('pageLabels.p382f4b5559')">
          <el-option :label="t('pageLabels.pd0ae6881ae')" :value="1" />
          <el-option :label="t('pageLabels.p53a19764c9')" :value="2" />
          <el-option :label="t('pageLabels.p7c3367a70f')" :value="3" />
          <el-option :label="t('pageLabels.pdabed2431c')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p572c5cd955')" prop="documentName">
        <el-input v-model="formData.documentName" :placeholder="t('pageLabels.p064cee1b51')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p4b9f375e50')" prop="copies">
        <el-input-number v-model="formData.copies" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p8129b038bf')" prop="usePurpose">
        <el-input type="textarea" v-model="formData.usePurpose" :placeholder="t('pageLabels.p3739adaf26')" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('pageLabels.pd54aeadcbe') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('pageLabels.p31f9d85693') }}</el-button>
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
const formRules = reactive({
  sealType: [{ required: true, message: '印章类型不能为空', trigger: 'change' }],
  documentName: [{ required: true, message: '文件名称不能为空', trigger: 'blur' }],
  usePurpose: [{ required: true, message: '用印目的不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? '新增用印申请' : '编辑用印申请'; formType.value = type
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
