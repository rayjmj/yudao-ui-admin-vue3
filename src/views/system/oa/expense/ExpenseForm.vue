<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="报销类型" prop="expenseType">
        <el-select v-model="formData.expenseType" placeholder="请选择">
          <el-option label="差旅" :value="1" />
          <el-option label="交通" :value="2" />
          <el-option label="餐饮" :value="3" />
          <el-option label="办公用品" :value="4" />
          <el-option label="业务招待" :value="5" />
          <el-option label="通讯" :value="6" />
          <el-option label="其他" :value="7" />
        </el-select>
      </el-form-item>
      <el-form-item label="报销金额" prop="totalAmount">
        <el-input-number v-model="formData.totalAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="事由说明" prop="description">
        <el-input type="textarea" v-model="formData.description" placeholder="请输入事由说明" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ExpenseApi, ExpenseVO } from '@/api/system/oa/expense'
defineOptions({ name: 'ExpenseForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<ExpenseVO>>({})
const formRules = reactive({
  expenseType: [{ required: true, message: '报销类型不能为空', trigger: 'change' }],
  totalAmount: [{ required: true, message: '报销金额不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? '新增费用报销' : '编辑费用报销'; formType.value = type
  formData.value = { totalAmount: 0, status: 0 }
  if (id) { formLoading.value = true; try { formData.value = await ExpenseApi.get(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await ExpenseApi.create(formData.value as ExpenseVO); message.success(t('common.createSuccess')) }
    else { await ExpenseApi.update(formData.value as ExpenseVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
