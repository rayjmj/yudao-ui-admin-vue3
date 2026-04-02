<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="产品ID" prop="productId">
            <el-input-number v-model="formData.productId" :min="1" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="召回批次" prop="batchNo">
            <el-input v-model="formData.batchNo" placeholder="请输入召回批次号" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="召回原因" prop="reason">
        <el-input type="textarea" v-model="formData.reason" placeholder="请输入召回原因" :rows="3" />
      </el-form-item>
      <el-form-item label="不良事件ID" prop="adverseEventId">
        <el-input-number v-model="formData.adverseEventId" :min="1" class="!w-240px" placeholder="关联不良事件" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="应回收数量" prop="recallCount">
            <el-input-number v-model="formData.recallCount" :min="0" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="已回收数量" prop="returnedCount">
            <el-input-number v-model="formData.returnedCount" :min="0" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="通知状态" prop="notifyStatus">
            <el-radio-group v-model="formData.notifyStatus">
              <el-radio :value="0">未通知</el-radio>
              <el-radio :value="1">已通知</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="召回状态" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio :value="0">进行中</el-radio>
              <el-radio :value="1">已完成</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="涉及经销商" prop="affectedDealerIds">
        <el-input v-model="formData.affectedDealerIds" placeholder="JSON格式经销商ID列表" />
      </el-form-item>
      <el-form-item label="涉及医院" prop="affectedCustomerIds">
        <el-input v-model="formData.affectedCustomerIds" placeholder="JSON格式医院ID列表" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ProductRecallApi, ProductRecallVO } from '@/api/crm/serviceQuality/recall'

defineOptions({ name: 'RecallForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, productId: undefined, batchNo: undefined, reason: undefined,
  adverseEventId: undefined, affectedDealerIds: undefined, affectedCustomerIds: undefined,
  notifyStatus: 0, recallCount: 0, returnedCount: 0, status: 0
})
const formRules = reactive({
  productId: [{ required: true, message: '产品不能为空', trigger: 'blur' }],
  batchNo: [{ required: true, message: '召回批次不能为空', trigger: 'blur' }],
  reason: [{ required: true, message: '召回原因不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await ProductRecallApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as ProductRecallVO
    if (formType.value === 'create') {
      await ProductRecallApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await ProductRecallApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, productId: undefined, batchNo: undefined, reason: undefined,
    adverseEventId: undefined, affectedDealerIds: undefined, affectedCustomerIds: undefined,
    notifyStatus: 0, recallCount: 0, returnedCount: 0, status: 0
  }
  formRef.value?.resetFields()
}
</script>
