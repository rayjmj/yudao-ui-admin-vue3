<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-form-item :label="t('crm.dealer.name')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('crm.dealer.namePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('crm.dealer.dealerNo')" prop="dealerNo">
        <el-input v-model="formData.dealerNo" :placeholder="t('crm.dealer.dealerNoPlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('crm.dealer.level')" prop="level">
        <el-radio-group v-model="formData.level">
          <el-radio v-for="dict in getIntDictOptions(DICT_TYPE.CRM_DEALER_LEVEL)" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.dealer.parentDealer')" prop="parentId">
        <GenericRemoteIdSelect
          v-model="formData.parentId"
          :placeholder="t('crm.dealer.parentDealerPlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="DealerApi.getDealerPage"
          :load-one="DealerApi.getDealer"
          :label-formatter="(d) => `${d.name}（${d.dealerNo}）`"
        />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.dealer.contactPerson')" prop="contactPerson">
            <el-input v-model="formData.contactPerson" :placeholder="t('crm.dealer.contactPersonPlaceholder')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.dealer.mobile')" prop="mobile">
            <el-input v-model="formData.mobile" :placeholder="t('crm.dealer.mobilePlaceholder')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.dealer.licenseNo')" prop="licenseNo">
            <el-input v-model="formData.licenseNo" :placeholder="t('crm.dealer.licenseNoPlaceholder')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.dealer.licenseExpireDate')" prop="licenseExpireDate">
            <el-date-picker v-model="formData.licenseExpireDate" type="date" value-format="YYYY-MM-DD" :placeholder="t('crm.dealer.licenseExpireDatePlaceholder')" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.dealer.regionIds')" prop="regionIds">
        <el-input v-model="formData.regionIds" :placeholder="t('crm.dealer.regionIdsPlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio v-for="dict in getIntDictOptions(DICT_TYPE.CRM_DEALER_STATUS)" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('common.remark')" prop="remark">
        <el-input type="textarea" v-model="formData.remark" :placeholder="t('crm.dealer.remarkPlaceholder')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DealerApi, DealerVO } from '@/api/crm/dealer'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'DealerForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, name: undefined, dealerNo: undefined, level: 1, parentId: undefined,
  regionIds: undefined, contactPerson: undefined, mobile: undefined,
  licenseNo: undefined, licenseExpireDate: undefined, status: 0, remark: undefined
})
const formRules = reactive({
  name: [{ required: true, message: t('crm.dealer.form.nameRequired'), trigger: 'blur' }],
  dealerNo: [{ required: true, message: t('crm.dealer.form.dealerNoRequired'), trigger: 'blur' }],
  level: [{ required: true, message: t('crm.dealer.form.levelRequired'), trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await DealerApi.getDealer(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as DealerVO
    if (formType.value === 'create') {
      await DealerApi.createDealer(data)
      message.success(t('common.createSuccess'))
    } else {
      await DealerApi.updateDealer(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, name: undefined, dealerNo: undefined, level: 1, parentId: undefined,
    regionIds: undefined, contactPerson: undefined, mobile: undefined,
    licenseNo: undefined, licenseExpireDate: undefined, status: 0, remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
