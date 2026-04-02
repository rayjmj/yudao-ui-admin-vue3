<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="经销商" prop="dealerId">
        <el-select v-model="formData.dealerId" placeholder="请选择经销商" filterable class="!w-1/1">
          <el-option v-for="d in dealerList" :key="d.id" :label="d.name" :value="d.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="目标医院" prop="customerId">
        <el-select v-model="formData.customerId" placeholder="请选择目标医院" filterable class="!w-1/1">
          <el-option v-for="c in customerList" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="产品" prop="productId">
        <el-select v-model="formData.productId" placeholder="请选择产品" filterable class="!w-1/1">
          <el-option v-for="p in productList" :key="p.id" :label="p.name" :value="p.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="报备编号" prop="filingNo">
        <el-input v-model="formData.filingNo" placeholder="请输入报备编号" />
      </el-form-item>
      <el-form-item label="保护期截止" prop="protectEndDate">
        <el-date-picker v-model="formData.protectEndDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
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
import { DealerProjectFilingApi, DealerProjectFilingVO } from '@/api/crm/dealerProjectFiling'
import { DealerApi } from '@/api/crm/dealer'
import { ProductApi } from '@/api/erp/product/product'
import * as CustomerApi from '@/api/crm/customer'

defineOptions({ name: 'ProjectFilingForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, dealerId: undefined, customerId: undefined, productId: undefined,
  filingNo: undefined, protectEndDate: undefined, remark: undefined
})
const formRules = reactive({
  dealerId: [{ required: true, message: '经销商不能为空', trigger: 'change' }],
  customerId: [{ required: true, message: '目标医院不能为空', trigger: 'change' }],
  productId: [{ required: true, message: '产品不能为空', trigger: 'change' }],
  filingNo: [{ required: true, message: '报备编号不能为空', trigger: 'blur' }]
})
const formRef = ref()
const dealerList = ref<any[]>([])
const customerList = ref<any[]>([])
const productList = ref<any[]>([])

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  dealerList.value = await DealerApi.getDealerSimpleList()
  productList.value = await ProductApi.getProductSimpleList()
  try { customerList.value = await CustomerApi.getCustomerSimpleList() } catch {}
  if (id) {
    formLoading.value = true
    try { formData.value = await DealerProjectFilingApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as DealerProjectFilingVO
    if (formType.value === 'create') {
      await DealerProjectFilingApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await DealerProjectFilingApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, dealerId: undefined, customerId: undefined, productId: undefined,
    filingNo: undefined, protectEndDate: undefined, remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
