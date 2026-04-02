<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="来源类型" prop="sourceType">
            <el-radio-group v-model="formData.sourceType">
              <el-radio :value="1">经销商</el-radio>
              <el-radio :value="2">医院</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="来源ID" prop="sourceId">
            <el-input-number v-model="formData.sourceId" :min="1" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="产品ID" prop="productId">
            <el-input-number v-model="formData.productId" :min="1" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="批次号" prop="batchNo">
            <el-input v-model="formData.batchNo" placeholder="请输入批次号" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="投诉类型" prop="complaintType">
        <el-radio-group v-model="formData.complaintType">
          <el-radio :value="1">产品质量</el-radio>
          <el-radio :value="2">包装问题</el-radio>
          <el-radio :value="3">运输损坏</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="问题描述" prop="description">
        <el-input type="textarea" v-model="formData.description" placeholder="请详细描述问题" :rows="4" />
      </el-form-item>
      <el-form-item label="附件地址" prop="fileUrls">
        <el-input v-model="formData.fileUrls" placeholder="JSON格式附件URL列表" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="处理结果" prop="handleResult">
            <el-select v-model="formData.handleResult" placeholder="请选择" clearable class="!w-1/1">
              <el-option label="换货" :value="1" />
              <el-option label="退款" :value="2" />
              <el-option label="赔偿" :value="3" />
              <el-option label="无效投诉" :value="4" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态" prop="status">
            <el-select v-model="formData.status" placeholder="请选择" class="!w-1/1">
              <el-option label="待处理" :value="0" />
              <el-option label="处理中" :value="1" />
              <el-option label="已关闭" :value="2" />
            </el-select>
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
import { QualityComplaintApi, QualityComplaintVO } from '@/api/crm/serviceQuality/complaint'

defineOptions({ name: 'ComplaintForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, sourceType: 1, sourceId: undefined, productId: undefined,
  batchNo: undefined, complaintType: undefined, description: undefined,
  fileUrls: undefined, handleResult: undefined, erpReturnId: undefined,
  erpPaymentId: undefined, status: 0
})
const formRules = reactive({
  sourceType: [{ required: true, message: '来源类型不能为空', trigger: 'change' }],
  complaintType: [{ required: true, message: '投诉类型不能为空', trigger: 'change' }],
  description: [{ required: true, message: '问题描述不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await QualityComplaintApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as QualityComplaintVO
    if (formType.value === 'create') {
      await QualityComplaintApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await QualityComplaintApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, sourceType: 1, sourceId: undefined, productId: undefined,
    batchNo: undefined, complaintType: undefined, description: undefined,
    fileUrls: undefined, handleResult: undefined, erpReturnId: undefined,
    erpPaymentId: undefined, status: 0
  }
  formRef.value?.resetFields()
}
</script>
