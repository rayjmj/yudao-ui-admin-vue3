<!-- ERP 生产工单 新建 -->
<template>
  <Dialog :title="t('erp.production.workOrder.form.titleCreate')" v-model="dialogVisible" width="920px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.production.workOrder.form.product')" prop="productId">
            <GenericRemoteIdSelect
              v-model="formData.productId"
              class="!w-1/1"
              :placeholder="t('erp.production.workOrder.form.productPlaceholder')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="ProductApi.getProductPage"
              :load-one="ProductApi.getProduct"
              :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
              @update:model-value="onProductChange"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.production.workOrder.form.bom')" prop="bomId">
            <el-select
              v-model="formData.bomId"
              filterable
              clearable
              :loading="bomLoading"
              :placeholder="t('erp.production.workOrder.form.bomPlaceholder')"
              class="!w-1/1"
            >
              <el-option v-for="b in bomOptions" :key="b.id" :label="bomLabel(b)" :value="b.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.production.workOrder.form.planQuantity')" prop="planQuantity">
            <el-input-number
              v-model="formData.planQuantity"
              :min="0.0001"
              :precision="4"
              controls-position="right"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.production.workOrder.form.warehouse')" prop="warehouseId">
            <GenericRemoteIdSelect
              v-model="formData.warehouseId"
              class="!w-1/1"
              :placeholder="t('erp.production.workOrder.form.warehousePlaceholder')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="WarehouseApi.getWarehousePage"
              :load-one="WarehouseApi.getWarehouse"
              :label-formatter="(w) => w.name"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.production.workOrder.form.planStartDate')" prop="planStartDate">
            <el-date-picker
              v-model="formData.planStartDate"
              type="date"
              value-format="YYYY-MM-DD"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.production.workOrder.form.planEndDate')" prop="planEndDate">
            <el-date-picker
              v-model="formData.planEndDate"
              type="date"
              value-format="YYYY-MM-DD"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item :label="t('erp.production.workOrder.form.remark')" prop="remark">
            <el-input
              type="textarea"
              v-model="formData.remark"
              :rows="2"
              :placeholder="t('erp.production.workOrder.form.remarkPlaceholder')"
            />
          </el-form-item>
        </el-col>
      </el-row>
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
import { ErpBomApi } from '@/api/erp/production/bom'
import { ErpWorkOrderApi, ErpWorkOrderVO } from '@/api/erp/production/workOrder'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'ErpWorkOrderForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const formLoading = ref(false)
const bomLoading = ref(false)
const bomOptions = ref<{ id: number; bomNo: string; version: string }[]>([])

const formRef = ref()
const formData = ref<ErpWorkOrderVO>({
  productId: undefined as any,
  bomId: undefined as any,
  planQuantity: 1,
  warehouseId: undefined,
  planStartDate: undefined,
  planEndDate: undefined,
  remark: ''
})

const formRules = reactive({
  productId: [{ required: true, message: () => t('erp.production.workOrder.form.productRequired'), trigger: 'change' }],
  bomId: [{ required: true, message: () => t('erp.production.workOrder.form.bomRequired'), trigger: 'change' }],
  planQuantity: [{ required: true, message: () => t('erp.production.workOrder.form.planQtyRequired'), trigger: 'change' }]
})

const bomLabel = (b: { bomNo: string; version: string }) => `${b.bomNo} / ${b.version}`

const loadBomOptions = async (productId?: number) => {
  bomOptions.value = []
  formData.value.bomId = undefined as any
  if (!productId) return
  bomLoading.value = true
  try {
    const res = await ErpBomApi.getBomPage({ pageNo: 1, pageSize: 100, productId })
    bomOptions.value = (res.list || []).map((r: any) => ({
      id: r.id,
      bomNo: r.bomNo,
      version: r.version
    }))
  } finally {
    bomLoading.value = false
  }
}

const onProductChange = (pid?: number) => {
  loadBomOptions(pid)
}

const resetForm = () => {
  formData.value = {
    productId: undefined as any,
    bomId: undefined as any,
    planQuantity: 1,
    warehouseId: undefined,
    planStartDate: undefined,
    planEndDate: undefined,
    remark: ''
  }
  bomOptions.value = []
  formRef.value?.resetFields()
}

const open = () => {
  dialogVisible.value = true
  resetForm()
}

defineExpose({ open })

const emit = defineEmits(['success'])

const submitForm = async () => {
  await formRef.value?.validate()
  formLoading.value = true
  try {
    await ErpWorkOrderApi.createWorkOrder(formData.value)
    message.success(t('common.createSuccess'))
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>
