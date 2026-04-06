<!-- ERP 产品批次表单 -->
<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item :label="t('erp.stockBatch.batchNo')" prop="batchNo">
        <el-input v-model="formData.batchNo" :placeholder="t('erp.stockBatch.batchNoPlaceholder')">
          <template #append>
            <el-button @click="handleGenerateBatchNo">{{ t('erp.stockBatch.autoGenerate') }}</el-button>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item :label="t('erp.stockBatch.product')" prop="productId">
        <GenericRemoteIdSelect
          v-model="formData.productId"
          class="!w-1/1"
          :placeholder="t('erp.stockBatch.productPlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="ProductApi.getProductPage"
          :load-one="ProductApi.getProduct"
          :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
        />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.stockBatch.manufactureDate')" prop="manufactureDate">
            <el-date-picker
              v-model="formData.manufactureDate"
              type="date"
              value-format="YYYY-MM-DD"
              :placeholder="t('erp.stockBatch.manufactureDatePlaceholder')"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.stockBatch.expiryDate')" prop="expiryDate">
            <el-date-picker
              v-model="formData.expiryDate"
              type="date"
              value-format="YYYY-MM-DD"
              :placeholder="t('erp.stockBatch.expiryDatePlaceholder')"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.stockBatch.totalCount')" prop="totalCount">
            <el-input-number
              v-model="formData.totalCount"
              :placeholder="t('erp.stockBatch.totalCountPlaceholder')"
              :min="0"
              :precision="2"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.stockBatch.remainCount')" prop="remainCount">
            <el-input-number
              v-model="formData.remainCount"
              :placeholder="t('erp.stockBatch.remainCountPlaceholder')"
              :min="0"
              :precision="2"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('erp.stockBatch.batchStatus')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">{{ t('erp.stockBatch.statusNormal') }}</el-radio>
          <el-radio :value="1">{{ t('erp.stockBatch.statusLocked') }}</el-radio>
          <el-radio :value="2">{{ t('erp.stockBatch.statusDepleted') }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('erp.stockBatch.supplier')" prop="supplierId">
        <GenericRemoteIdSelect
          v-model="formData.supplierId"
          class="!w-1/1"
          :placeholder="t('erp.stockBatch.supplierPlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="SupplierApi.getSupplierPage"
          :load-one="SupplierApi.getSupplier"
          :label-formatter="(s) => s.name"
        />
      </el-form-item>
      <el-form-item :label="t('common.remark')" prop="remark">
        <el-input type="textarea" v-model="formData.remark" :placeholder="t('common.inputText')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('erp.stockBatch.confirm') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('erp.stockBatch.cancel') }}</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { ProductBatchApi, ProductBatchVO } from '@/api/erp/stock/batch'
import { ProductApi } from '@/api/erp/product/product'
import { SupplierApi } from '@/api/erp/purchase/supplier'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

/** ERP 产品批次表单 */
defineOptions({ name: 'ProductBatchForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined,
  batchNo: undefined,
  productId: undefined,
  manufactureDate: undefined,
  expiryDate: undefined,
  totalCount: undefined,
  remainCount: undefined,
  status: 0,
  supplierId: undefined,
  remark: undefined
})
const formRules = reactive({
  batchNo: [{ required: true, message: t('erp.stockBatch.form.batchNoRequired'), trigger: 'blur' }],
  productId: [{ required: true, message: t('erp.stockBatch.form.productRequired'), trigger: 'change' }],
  manufactureDate: [{ required: true, message: t('erp.stockBatch.form.manufactureDateRequired'), trigger: 'change' }],
  expiryDate: [{ required: true, message: t('erp.stockBatch.form.expiryDateRequired'), trigger: 'change' }],
  totalCount: [{ required: true, message: t('erp.stockBatch.form.totalCountRequired'), trigger: 'blur' }],
  status: [{ required: true, message: t('erp.stockBatch.form.statusRequired'), trigger: 'change' }]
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
      formData.value = await ProductBatchApi.getProductBatch(id)
    } finally {
      formLoading.value = false
    }
  } else {
    try {
      formData.value.batchNo = await ProductBatchApi.generateBatchNo()
    } catch (e) {
      // 生成失败不影响主流程
    }
  }
}
defineExpose({ open })

/** 自动生成批次号 */
const handleGenerateBatchNo = async () => {
  try {
    formData.value.batchNo = await ProductBatchApi.generateBatchNo()
  } catch (e) {
    message.error(t('erp.stockBatch.generateFailed'))
  }
}

/** 提交表单 */
const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as ProductBatchVO
    if (formType.value === 'create') {
      await ProductBatchApi.createProductBatch(data)
      message.success(t('common.createSuccess'))
    } else {
      await ProductBatchApi.updateProductBatch(data)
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
    batchNo: undefined,
    productId: undefined,
    manufactureDate: undefined,
    expiryDate: undefined,
    totalCount: undefined,
    remainCount: undefined,
    status: 0,
    supplierId: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
