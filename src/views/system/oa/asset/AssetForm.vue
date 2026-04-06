<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('pageLabels.pf016adbb92')" prop="assetName">
        <el-input v-model="formData.assetName" :placeholder="t('pageLabels.p82c461b0ec')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p181c6cee0f')" prop="assetNo">
        <el-input v-model="formData.assetNo" :placeholder="t('pageLabels.pe10b2d4647')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p916e767214')" prop="category">
        <el-select v-model="formData.category" :placeholder="t('pageLabels.p382f4b5559')">
          <el-option :label="t('pageLabels.p67e605503b')" :value="1" />
          <el-option :label="t('pageLabels.p1fc4b50a17')" :value="2" />
          <el-option :label="t('pageLabels.pf2cc64df3b')" :value="3" />
          <el-option :label="t('pageLabels.p1a26edf94a')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.pefb4f37ed2')" prop="originalValue">
        <el-input-number v-model="formData.originalValue" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.pf6d0ec5a8f')" prop="netValue">
        <el-input-number v-model="formData.netValue" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p0881ce426c')" prop="purchaseDate">
        <el-date-picker v-model="formData.purchaseDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.pfb92e7af76')" prop="usefulLife">
        <el-input-number v-model="formData.usefulLife" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p819327eace')" prop="custodianId">
        <GenericRemoteIdSelect
          v-model="formData.custodianId"
          :placeholder="t('pageLabels.pc69c882e62')"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="UserApi.getUserPage"
          :load-one="UserApi.getUser"
          :label-formatter="(u) => `${u.nickname}（${u.username}）`"
        />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p011045d209')" prop="location">
        <el-input v-model="formData.location" :placeholder="t('pageLabels.p7d1fa5032c')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p62e951a692')" prop="status">
        <el-select v-model="formData.status" :placeholder="t('pageLabels.p382f4b5559')">
          <el-option :label="t('pageLabels.pae1de4ad1a')" :value="0" />
          <el-option :label="t('pageLabels.p54c4405a74')" :value="1" />
          <el-option :label="t('pageLabels.p11a1eb935d')" :value="2" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('pageLabels.pd54aeadcbe') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('pageLabels.p31f9d85693') }}</el-button>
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
const formRules = reactive({ assetName: [{ required: true, message: '资产名称不能为空', trigger: 'blur' }] })
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? '新增固定资产' : '编辑固定资产'; formType.value = type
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
