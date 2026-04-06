<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('crm.customerDepartment.customer')" prop="customerId">
        <GenericRemoteIdSelect
          v-model="formData.customerId"
          :placeholder="t('crm.customerDepartment.customerPlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="CustomerApi.getCustomerPage"
          :load-one="CustomerApi.getCustomer"
          :label-formatter="(c) => c.name"
        />
      </el-form-item>
      <el-form-item :label="t('crm.customerDepartment.name')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('crm.customerDepartment.namePlaceholder')" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.customerDepartment.contactPerson')" prop="contactPerson">
            <el-input v-model="formData.contactPerson" :placeholder="t('crm.customerDepartment.contactPersonPlaceholder')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.customerDepartment.contactMobile')" prop="contactMobile">
            <el-input v-model="formData.contactMobile" :placeholder="t('crm.customerDepartment.contactMobilePlaceholder')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.customerDepartment.installedDevices')" prop="installedDevices">
        <el-input type="textarea" v-model="formData.installedDevices" :placeholder="t('crm.customerDepartment.installedDevicesPlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('crm.customerDepartment.competitorInfo')" prop="competitorInfo">
        <el-input type="textarea" v-model="formData.competitorInfo" :placeholder="t('crm.customerDepartment.competitorInfoPlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('common.remark')" prop="remark">
        <el-input type="textarea" v-model="formData.remark" :placeholder="t('crm.customerDepartment.remarkPlaceholder')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { CustomerDepartmentApi, CustomerDepartmentVO } from '@/api/crm/customerDepartment'
import * as CustomerApi from '@/api/crm/customer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'DepartmentForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, customerId: undefined, name: undefined,
  contactPerson: undefined, contactMobile: undefined,
  installedDevices: undefined, competitorInfo: undefined, remark: undefined
})
const formRules = reactive({
  customerId: [{ required: true, message: t('crm.customerDepartment.form.customerRequired'), trigger: 'change' }],
  name: [{ required: true, message: t('crm.customerDepartment.form.nameRequired'), trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await CustomerDepartmentApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as CustomerDepartmentVO
    if (formType.value === 'create') {
      await CustomerDepartmentApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await CustomerDepartmentApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, customerId: undefined, name: undefined,
    contactPerson: undefined, contactMobile: undefined,
    installedDevices: undefined, competitorInfo: undefined, remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
