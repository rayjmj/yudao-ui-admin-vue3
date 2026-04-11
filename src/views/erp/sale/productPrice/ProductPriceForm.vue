<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('crm.ui.business.detail.list.chanPin')" prop="productId">
        <GenericRemoteIdSelect
          v-model="formData.productId"
          class="!w-1/1"
          :placeholder="t('crm.ui.business.components.businessProduct.qingXuanZeChanPin')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="ProductApi.getProductPage"
          :load-one="ProductApi.getProduct"
          :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
        />
      </el-form-item>
      <el-form-item :label="t('erp.ui.sale.productPrice.productPrice.jiaGeLeiXing')" prop="priceType">
        <el-select v-model="formData.priceType" :placeholder="t('common.selectText')" class="!w-1/1">
          <el-option :label="t('erp.ui.sale.productPrice.productPrice.chuChangJia')" :value="1" />
          <el-option :label="t('erp.ui.sale.productPrice.productPrice.zongDaiJia')" :value="2" />
          <el-option :label="t('erp.ui.sale.productPrice.productPrice.shengDaiJia')" :value="3" />
          <el-option :label="t('erp.ui.sale.productPrice.productPrice.shiDaiJia')" :value="4" />
          <el-option :label="t('erp.ui.sale.productPrice.productPrice.yiYuanZhiXiaoJia')" :value="5" />
        </el-select>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.product.product.jiaGe')" prop="price">
            <el-input-number v-model="formData.price" :min="0" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.ui.sale.productPrice.productPrice.diJia')" prop="floorPrice">
            <el-input-number v-model="formData.floorPrice" :min="0" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('common.status')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">启用</el-radio>
          <el-radio :value="1">停用</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark">
        <el-input type="textarea" v-model="formData.remark" :placeholder="t('crm.ui.business.business.qingShuRuBeiZhu')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ProductPriceApi, ProductPriceVO } from '@/api/erp/sale/productPrice'
import { ProductApi } from '@/api/erp/product/product'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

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
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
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
