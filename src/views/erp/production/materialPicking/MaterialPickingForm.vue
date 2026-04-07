<!-- ERP 领料出库 新建 -->
<template>
  <Dialog :title="t('erp.production.materialPicking.form.titleCreate')" v-model="dialogVisible" width="1040px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.production.materialPicking.form.workOrder')" prop="workOrderId">
            <GenericRemoteIdSelect
              v-model="formData.workOrderId"
              class="!w-1/1"
              :placeholder="t('erp.production.materialPicking.form.workOrderPlaceholder')"
              :build-params="(kw) => ({ workOrderNo: kw || undefined })"
              :load-page="ErpWorkOrderApi.getWorkOrderPage"
              :load-one="ErpWorkOrderApi.getWorkOrder"
              :label-formatter="(w) => w.workOrderNo"
              @update:model-value="onWorkOrderChange"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.production.materialPicking.form.warehouse')" prop="warehouseId">
            <GenericRemoteIdSelect
              v-model="formData.warehouseId"
              class="!w-1/1"
              :placeholder="t('erp.production.materialPicking.form.warehousePlaceholder')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="WarehouseApi.getWarehousePage"
              :load-one="WarehouseApi.getWarehouse"
              :label-formatter="(w) => w.name"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.production.materialPicking.form.pickDate')" prop="pickDate">
            <el-date-picker
              v-model="formData.pickDate"
              type="date"
              value-format="YYYY-MM-DD"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item :label="t('erp.production.materialPicking.form.remark')" prop="remark">
            <el-input
              type="textarea"
              v-model="formData.remark"
              :rows="2"
              :placeholder="t('erp.production.materialPicking.form.remarkPlaceholder')"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <ContentWrap>
        <div class="mb-10px">
          <el-button type="primary" plain @click="addItemRow">
            <Icon icon="ep:plus" class="mr-5px" />
            {{ t('erp.production.materialPicking.form.addItem') }}
          </el-button>
        </div>
        <el-table :data="formData.items" border table-layout="auto">
          <el-table-column type="index" width="50" align="center" />
          <el-table-column :label="t('erp.production.materialPicking.form.material')" min-width="220">
            <template #default="{ row }">
              <GenericRemoteIdSelect
                v-model="row.materialId"
                class="!w-1/1"
                :placeholder="t('erp.production.materialPicking.form.materialPlaceholder')"
                :build-params="(kw) => ({ name: kw || undefined })"
                :load-page="ProductApi.getProductPage"
                :load-one="ProductApi.getProduct"
                :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
              />
            </template>
          </el-table-column>
          <el-table-column :label="t('erp.production.materialPicking.form.requiredQty')" width="140">
            <template #default="{ row }">
              <el-input-number
                v-model="row.requiredQty"
                :min="0"
                :precision="4"
                controls-position="right"
                class="!w-1/1"
              />
            </template>
          </el-table-column>
          <el-table-column :label="t('erp.production.materialPicking.form.pickedQty')" width="140">
            <template #default="{ row }">
              <el-input-number
                v-model="row.pickedQty"
                :min="0.0001"
                :precision="4"
                controls-position="right"
                class="!w-1/1"
              />
            </template>
          </el-table-column>
          <el-table-column :label="t('common.operate')" width="90" align="center" fixed="right">
            <template #default="{ $index }">
              <el-button link type="danger" @click="removeItemRow($index)">
                {{ t('action.del') }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </ContentWrap>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" :loading="formLoading" @click="submitForm">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ProductApi } from '@/api/erp/product/product'
import { WarehouseApi } from '@/api/erp/stock/warehouse'
import { ErpWorkOrderApi } from '@/api/erp/production/workOrder'
import { ErpMaterialPickingApi, ErpMaterialPickingVO } from '@/api/erp/production/materialPicking'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'ErpMaterialPickingForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const formLoading = ref(false)
const formRef = ref()

const formData = ref<ErpMaterialPickingVO>({
  workOrderId: undefined as any,
  warehouseId: undefined as any,
  pickDate: undefined,
  remark: '',
  items: []
})

const formRules = reactive({
  workOrderId: [{ required: true, message: () => t('erp.production.materialPicking.form.workOrderRequired'), trigger: 'change' }],
  warehouseId: [{ required: true, message: () => t('erp.production.materialPicking.form.warehouseRequired'), trigger: 'change' }]
})

const resetForm = () => {
  formData.value = {
    workOrderId: undefined as any,
    warehouseId: undefined as any,
    pickDate: undefined,
    remark: '',
    items: []
  }
  formRef.value?.resetFields()
}

const addItemRow = () => {
  if (!formData.value.items) formData.value.items = []
  formData.value.items.push({
    materialId: undefined as any,
    requiredQty: undefined,
    pickedQty: undefined as any
  })
}

const removeItemRow = (index: number) => {
  formData.value.items?.splice(index, 1)
}

const onWorkOrderChange = async (id?: number) => {
  if (!id) {
    formData.value.items = []
    return
  }
  formLoading.value = true
  try {
    const wo = await ErpWorkOrderApi.getWorkOrder(id)
    formData.value.items = (wo.items || []).map((it: any) => ({
      materialId: it.materialId,
      requiredQty: it.requiredQuantity,
      pickedQty: it.requiredQuantity
    }))
    if (!formData.value.items.length) addItemRow()
  } finally {
    formLoading.value = false
  }
}

const open = () => {
  dialogVisible.value = true
  resetForm()
  addItemRow()
}

defineExpose({ open })

const emit = defineEmits(['success'])

const submitForm = async () => {
  await formRef.value?.validate()
  if (!formData.value.items?.length) {
    message.warning(t('erp.production.materialPicking.form.itemsRequired'))
    return
  }
  for (const row of formData.value.items) {
    if (!row.materialId || row.pickedQty == null) {
      message.warning(t('erp.production.materialPicking.form.itemLineInvalid'))
      return
    }
  }
  formLoading.value = true
  try {
    await ErpMaterialPickingApi.createPicking({
      workOrderId: formData.value.workOrderId,
      warehouseId: formData.value.warehouseId,
      pickDate: formData.value.pickDate,
      remark: formData.value.remark,
      items: formData.value.items!.map((it) => ({
        materialId: it.materialId,
        requiredQty: it.requiredQty,
        pickedQty: it.pickedQty,
        batchId: it.batchId,
        locationId: it.locationId
      }))
    })
    message.success(t('common.createSuccess'))
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>
