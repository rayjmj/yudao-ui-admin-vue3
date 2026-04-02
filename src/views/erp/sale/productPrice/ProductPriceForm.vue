<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="产品" prop="productId">
        <el-select v-model="formData.productId" placeholder="请选择产品" filterable class="!w-1/1">
          <el-option v-for="p in productList" :key="p.id" :label="p.name" :value="p.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="价格类型" prop="priceType">
        <el-select v-model="formData.priceType" placeholder="请选择" class="!w-1/1">
          <el-option label="出厂价" :value="1" />
          <el-option label="总代价" :value="2" />
          <el-option label="省代价" :value="3" />
          <el-option label="市代价" :value="4" />
          <el-option label="医院直销价" :value="5" />
        </el-select>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="价格" prop="price">
            <el-input-number v-model="formData.price" :min="0" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="底价" prop="floorPrice">
            <el-input-number v-model="formData.floorPrice" :min="0" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">启用</el-radio>
          <el-radio :value="1">停用</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input type="textarea" v-model="formData.remark" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ProductPriceApi, ProductPriceVO } from '@/api/erp/sale/productPrice'
import { ProductApi } from '@/api/erp/product'

defineOptions({ name: 'ProductPriceForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, productId: undefined, priceType: undefined,
  price: undefined, floorPrice: undefined, status: 0, remark: undefined
})
const formRules = reactive({
  productId: [{ required: true, message: '产品不能为空', trigger: 'change' }],
  priceType: [{ required: true, message: '价格类型不能为空', trigger: 'change' }],
  price: [{ required: true, message: '价格不能为空', trigger: 'blur' }]
})
const formRef = ref()
const productList = ref<any[]>([])

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  productList.value = await ProductApi.getProductSimpleList()
  if (id) {
    formLoading.value = true
    try { formData.value = await ProductPriceApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as ProductPriceVO
    if (formType.value === 'create') {
      await ProductPriceApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await ProductPriceApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, productId: undefined, priceType: undefined,
    price: undefined, floorPrice: undefined, status: 0, remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
