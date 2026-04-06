<!-- ERP 仓库库位表单 -->
<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item :label="t('erp.stockLocation.belongWarehouse')" prop="warehouseId">
        <GenericRemoteIdSelect
          v-model="formData.warehouseId"
          class="!w-1/1"
          :placeholder="t('erp.stockLocation.warehousePlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="WarehouseApi.getWarehousePage"
          :load-one="WarehouseApi.getWarehouse"
          :label-formatter="(w) => w.name"
        />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.stockLocation.locationCode')" prop="locationCode">
            <el-input v-model="formData.locationCode" :placeholder="t('erp.stockLocation.locationCodePlaceholder')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.stockLocation.locationName')" prop="locationName">
            <el-input v-model="formData.locationName" :placeholder="t('erp.stockLocation.locationNamePlaceholder')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item :label="t('erp.stockLocation.areaCode')" prop="areaCode">
            <el-input v-model="formData.areaCode" placeholder="A" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.stockLocation.shelfCode')" prop="shelfCode">
            <el-input v-model="formData.shelfCode" placeholder="01" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.stockLocation.level')" prop="level">
            <el-input-number
              v-model="formData.level"
              :min="1"
              :precision="0"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('erp.stockLocation.temperatureType')" prop="temperature">
        <el-radio-group v-model="formData.temperature">
          <el-radio :value="1">{{ t('erp.stockLocation.tempNormal') }}</el-radio>
          <el-radio :value="2">{{ t('erp.stockLocation.tempCool') }}</el-radio>
          <el-radio :value="3">{{ t('erp.stockLocation.tempCold') }}</el-radio>
          <el-radio :value="4">{{ t('erp.stockLocation.tempFrozen') }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.stockLocation.maxCapacity')" prop="capacity">
            <el-input-number
              v-model="formData.capacity"
              :placeholder="t('erp.stockLocation.maxCapacityPlaceholder')"
              :min="0"
              :precision="2"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('common.status')" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio :value="0">{{ t('erp.stockLocation.enabled') }}</el-radio>
              <el-radio :value="1">{{ t('erp.stockLocation.disabled') }}</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('common.remark')" prop="remark">
        <el-input type="textarea" v-model="formData.remark" :placeholder="t('common.inputText')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('erp.stockLocation.confirm') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('erp.stockLocation.cancel') }}</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { WarehouseLocationApi, WarehouseLocationVO } from '@/api/erp/stock/location'
import { WarehouseApi } from '@/api/erp/stock/warehouse'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

/** ERP 仓库库位表单 */
defineOptions({ name: 'WarehouseLocationForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined,
  warehouseId: undefined,
  locationCode: undefined,
  locationName: undefined,
  areaCode: undefined,
  shelfCode: undefined,
  level: undefined,
  temperature: 1,
  capacity: undefined,
  status: 0,
  remark: undefined
})
const formRules = reactive({
  warehouseId: [{ required: true, message: t('erp.stockLocation.form.warehouseRequired'), trigger: 'change' }],
  locationCode: [{ required: true, message: t('erp.stockLocation.form.locationCodeRequired'), trigger: 'blur' }],
  locationName: [{ required: true, message: t('erp.stockLocation.form.locationNameRequired'), trigger: 'blur' }],
  temperature: [{ required: true, message: t('erp.stockLocation.form.temperatureRequired'), trigger: 'change' }],
  status: [{ required: true, message: t('erp.stockLocation.form.statusRequired'), trigger: 'change' }]
})
const formRef = ref()

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await WarehouseLocationApi.getWarehouseLocation(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

/** 提交表单 */
const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as WarehouseLocationVO
    if (formType.value === 'create') {
      await WarehouseLocationApi.createWarehouseLocation(data)
      message.success(t('common.createSuccess'))
    } else {
      await WarehouseLocationApi.updateWarehouseLocation(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    warehouseId: undefined,
    locationCode: undefined,
    locationName: undefined,
    areaCode: undefined,
    shelfCode: undefined,
    level: undefined,
    temperature: 1,
    capacity: undefined,
    status: 0,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
