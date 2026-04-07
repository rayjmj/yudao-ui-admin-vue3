<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('systemOa.asset.assetName')" prop="assetName">
        <el-input v-model="formData.assetName" :placeholder="t('systemOa.asset.placeholderName')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.asset.assetNo')" prop="assetNo">
        <el-input v-model="formData.assetNo" :placeholder="t('systemOa.asset.placeholderNo')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.asset.category')" prop="category">
        <el-select v-model="formData.category" :placeholder="t('systemOa.common.pleaseSelect')">
          <el-option v-for="opt in categoryOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('systemOa.asset.originalValue')" prop="originalValue">
        <el-input-number v-model="formData.originalValue" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('systemOa.asset.netValue')" prop="netValue">
        <el-input-number v-model="formData.netValue" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('systemOa.asset.purchaseDate')" prop="purchaseDate">
        <el-date-picker v-model="formData.purchaseDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('systemOa.asset.usefulLife')" prop="usefulLife">
        <el-input-number v-model="formData.usefulLife" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('systemOa.asset.custodian')" prop="custodianId">
        <GenericRemoteIdSelect
          v-model="formData.custodianId"
          :placeholder="t('systemOa.common.pleaseSelect')"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="UserApi.getUserPage"
          :load-one="UserApi.getUser"
          :label-formatter="userLabel"
        />
      </el-form-item>
      <el-form-item :label="t('systemOa.asset.location')" prop="location">
        <el-input v-model="formData.location" :placeholder="t('systemOa.asset.placeholderLocation')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.common.status')" prop="status">
        <el-select v-model="formData.status" :placeholder="t('systemOa.common.pleaseSelect')">
          <el-option v-for="opt in assetStatusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('systemOa.common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('systemOa.common.confirm') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { FixedAssetApi, FixedAssetVO } from '@/api/system/oa/asset'
import * as UserApi from '@/api/system/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'AssetForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<FixedAssetVO>>({})
const formRules = computed(() => ({
  assetName: [{ required: true, message: t('systemOa.asset.ruleName'), trigger: 'blur' }]
}))
const formRef = ref()

const categoryKeys = ['electronic', 'furniture', 'vehicle', 'other'] as const
const categoryOptions = computed(() =>
  categoryKeys.map((key, i) => ({
    value: i + 1,
    label: t(`systemOa.asset.categories.${key}`)
  }))
)

const assetStatusOptions = computed(() => [
  { value: 0, label: t('systemOa.common.inUse') },
  { value: 1, label: t('systemOa.common.idle') },
  { value: 2, label: t('systemOa.common.scrapped') }
])

const userLabel = (u: { nickname?: string; username?: string }) =>
  `${u.nickname ?? ''}（${u.username ?? ''}）`

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? t('systemOa.asset.titleCreate') : t('systemOa.asset.titleEdit'); formType.value = type
  formData.value = { status: 0, originalValue: 0, netValue: 0 }
  if (id) {
    formLoading.value = true
    try {
      formData.value = await FixedAssetApi.get(id)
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
    if (formType.value === 'create') { await FixedAssetApi.create(formData.value as FixedAssetVO); message.success(t('common.createSuccess')) }
    else { await FixedAssetApi.update(formData.value as FixedAssetVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
