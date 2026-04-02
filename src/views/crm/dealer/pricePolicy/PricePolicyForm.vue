<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="经销商" prop="dealerId">
        <el-select v-model="formData.dealerId" placeholder="请选择经销商" filterable class="!w-1/1">
          <el-option v-for="d in dealerList" :key="d.id" :label="d.name" :value="d.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="产品" prop="productId">
        <el-select v-model="formData.productId" placeholder="请选择产品" filterable class="!w-1/1">
          <el-option v-for="p in productList" :key="p.id" :label="p.name" :value="p.id" />
        </el-select>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="供货价" prop="dealerPrice">
            <el-input-number v-model="formData.dealerPrice" :min="0" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="返利比例(%)" prop="rebatePercent">
            <el-input-number v-model="formData.rebatePercent" :min="0" :max="100" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="生效日期" prop="effectiveDate">
            <el-date-picker v-model="formData.effectiveDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="失效日期" prop="expiryDate">
            <el-date-picker v-model="formData.expiryDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DealerPricePolicyApi, DealerPricePolicyVO } from '@/api/crm/dealerPricePolicy'
import { DealerApi } from '@/api/crm/dealer'
import { ProductApi } from '@/api/erp/product/product'

defineOptions({ name: 'PricePolicyForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, dealerId: undefined, productId: undefined,
  dealerPrice: undefined, rebatePercent: undefined, effectiveDate: undefined, expiryDate: undefined
})
const formRules = reactive({
  dealerId: [{ required: true, message: '经销商不能为空', trigger: 'change' }],
  productId: [{ required: true, message: '产品不能为空', trigger: 'change' }],
  dealerPrice: [{ required: true, message: '供货价不能为空', trigger: 'blur' }]
})
const formRef = ref()
const dealerList = ref<any[]>([])
const productList = ref<any[]>([])

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  dealerList.value = await DealerApi.getDealerSimpleList()
  productList.value = await ProductApi.getProductSimpleList()
  if (id) {
    formLoading.value = true
    try { formData.value = await DealerPricePolicyApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as DealerPricePolicyVO
    if (formType.value === 'create') {
      await DealerPricePolicyApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await DealerPricePolicyApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, dealerId: undefined, productId: undefined,
    dealerPrice: undefined, rebatePercent: undefined, effectiveDate: undefined, expiryDate: undefined
  }
  formRef.value?.resetFields()
}
</script>
