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
      <el-form-item label="批次号" prop="batchNo">
        <el-input v-model="formData.batchNo" placeholder="请输入批次号">
          <template #append>
            <el-button @click="handleGenerateBatchNo">自动生成</el-button>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="产品" prop="productId">
        <el-select
          v-model="formData.productId"
          placeholder="请选择产品"
          filterable
          class="!w-1/1"
        >
          <el-option
            v-for="product in productList"
            :key="product.id"
            :label="product.name"
            :value="product.id"
          />
        </el-select>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="生产日期" prop="manufactureDate">
            <el-date-picker
              v-model="formData.manufactureDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="请选择生产日期"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="有效期至" prop="expiryDate">
            <el-date-picker
              v-model="formData.expiryDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="请选择有效期至"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="入库总数量" prop="totalCount">
            <el-input-number
              v-model="formData.totalCount"
              placeholder="请输入入库总数量"
              :min="0"
              :precision="2"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="剩余数量" prop="remainCount">
            <el-input-number
              v-model="formData.remainCount"
              placeholder="默认等于入库总数量"
              :min="0"
              :precision="2"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="批次状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">正常</el-radio>
          <el-radio :value="1">已锁定</el-radio>
          <el-radio :value="2">已耗尽</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="供应商" prop="supplierId">
        <el-select
          v-model="formData.supplierId"
          placeholder="请选择供应商"
          filterable
          clearable
          class="!w-1/1"
        >
          <el-option
            v-for="supplier in supplierList"
            :key="supplier.id"
            :label="supplier.name"
            :value="supplier.id"
          />
        </el-select>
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
import { ProductBatchApi, ProductBatchVO } from '@/api/erp/stock/batch'
import { ProductApi } from '@/api/erp/product'
import { SupplierApi } from '@/api/erp/purchase/supplier'

/** ERP 产品批次表单 */
defineOptions({ name: 'ProductBatchForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中
const formType = ref('') // 表单的类型：create - 新增；update - 修改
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
  batchNo: [{ required: true, message: '批次号不能为空', trigger: 'blur' }],
  productId: [{ required: true, message: '产品不能为空', trigger: 'change' }],
  manufactureDate: [{ required: true, message: '生产日期不能为空', trigger: 'change' }],
  expiryDate: [{ required: true, message: '有效期至不能为空', trigger: 'change' }],
  totalCount: [{ required: true, message: '入库总数量不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '批次状态不能为空', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref
const productList = ref<any[]>([]) // 产品列表
const supplierList = ref<any[]>([]) // 供应商列表

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 加载产品和供应商列表
  productList.value = await ProductApi.getProductSimpleList()
  try {
    supplierList.value = await SupplierApi.getSupplierSimpleList()
  } catch (e) {
    // 供应商列表加载失败不影响主流程
  }
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ProductBatchApi.getProductBatch(id)
    } finally {
      formLoading.value = false
    }
  } else {
    // 新增时自动生成批次号
    try {
      formData.value.batchNo = await ProductBatchApi.generateBatchNo()
    } catch (e) {
      // 生成失败不影响主流程
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 自动生成批次号 */
const handleGenerateBatchNo = async () => {
  try {
    formData.value.batchNo = await ProductBatchApi.generateBatchNo()
  } catch (e) {
    message.error('生成批次号失败')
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
