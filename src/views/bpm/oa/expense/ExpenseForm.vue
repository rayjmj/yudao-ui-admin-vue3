<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="800px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading"
             :disabled="formType === 'detail'">
      <el-form-item label="报销类型" prop="expenseType">
        <el-select v-model="formData.expenseType" placeholder="请选择报销类型">
          <el-option label="差旅" :value="1" />
          <el-option label="交通" :value="2" />
          <el-option label="餐饮" :value="3" />
          <el-option label="办公用品" :value="4" />
          <el-option label="业务招待" :value="5" />
          <el-option label="通讯" :value="6" />
          <el-option label="其他" :value="7" />
        </el-select>
      </el-form-item>
      <el-form-item label="事由说明" prop="description">
        <el-input v-model="formData.description" type="textarea" placeholder="请输入事由说明" :rows="3" />
      </el-form-item>
      <el-form-item label="费用归属部门" prop="deptId">
        <el-input-number v-model="formData.deptId" :min="0" placeholder="部门ID" controls-position="right" />
      </el-form-item>
      <el-form-item label="附件" prop="attachmentUrls">
        <el-input v-model="formData.attachmentUrls" placeholder="附件URL（多个用逗号分隔）" />
      </el-form-item>

      <!-- 报销明细 -->
      <el-divider content-position="left">报销明细</el-divider>
      <el-button v-if="formType !== 'detail'" type="primary" plain size="small" @click="addItem" class="mb-10px">
        <Icon icon="ep:plus" class="mr-5px" /> 添加明细
      </el-button>
      <el-table :data="formData.items" border>
        <el-table-column label="费用日期" width="170">
          <template #default="{ row, $index }">
            <el-date-picker v-model="row.expenseDate" type="date" value-format="YYYY-MM-DD"
                            placeholder="选择日期" style="width: 100%" :disabled="formType === 'detail'" />
          </template>
        </el-table-column>
        <el-table-column label="费用类别" width="130">
          <template #default="{ row }">
            <el-input v-model="row.category" placeholder="类别" :disabled="formType === 'detail'" />
          </template>
        </el-table-column>
        <el-table-column label="金额" width="120">
          <template #default="{ row }">
            <el-input-number v-model="row.amount" :precision="2" :min="0" size="small"
                             :disabled="formType === 'detail'" controls-position="right" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column label="发票号码" width="150">
          <template #default="{ row }">
            <el-input v-model="row.invoiceNo" placeholder="发票号" :disabled="formType === 'detail'" />
          </template>
        </el-table-column>
        <el-table-column label="发票类型" width="140">
          <template #default="{ row }">
            <el-select v-model="row.invoiceType" placeholder="类型" :disabled="formType === 'detail'" clearable>
              <el-option label="增值税专用" :value="1" />
              <el-option label="增值税普通" :value="2" />
              <el-option label="电子发票" :value="3" />
              <el-option label="其他" :value="4" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="税额" width="100">
          <template #default="{ row }">
            <el-input-number v-model="row.taxAmount" :precision="2" :min="0" size="small"
                             :disabled="formType === 'detail'" controls-position="right" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column label="备注">
          <template #default="{ row }">
            <el-input v-model="row.remark" placeholder="备注" :disabled="formType === 'detail'" />
          </template>
        </el-table-column>
        <el-table-column v-if="formType !== 'detail'" label="操作" width="60">
          <template #default="{ $index }">
            <el-button link type="danger" @click="removeItem($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="mt-10px text-right" v-if="formData.items && formData.items.length > 0">
        <strong>合计金额: ¥{{ totalAmount }}</strong>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading" v-if="formType !== 'detail'">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import * as ExpenseApi from '@/api/bpm/oa/expense'
import type { ExpenseVO, ExpenseItemVO } from '@/api/bpm/oa/expense'

defineOptions({ name: 'ExpenseForm' })

const message = useMessage()
const { t } = useI18n()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<ExpenseVO>>({ items: [] })
const formRules = reactive({
  expenseType: [{ required: true, message: '请选择报销类型', trigger: 'change' }],
  description: [{ required: true, message: '请输入事由说明', trigger: 'blur' }]
})
const formRef = ref()

const totalAmount = computed(() => {
  if (!formData.value.items) return '0.00'
  return formData.value.items
    .reduce((sum: number, item: ExpenseItemVO) => sum + (Number(item.amount) || 0), 0)
    .toFixed(2)
})

const addItem = () => {
  if (!formData.value.items) formData.value.items = []
  formData.value.items.push({
    expenseDate: '',
    category: '',
    amount: 0,
    invoiceNo: '',
    invoiceType: undefined,
    taxAmount: 0,
    remark: ''
  } as ExpenseItemVO)
}

const removeItem = (index: number) => {
  formData.value.items?.splice(index, 1)
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  formType.value = type
  dialogTitle.value = type === 'create' ? '新建费用报销' : type === 'update' ? '编辑费用报销' : '费用报销详情'
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ExpenseApi.getExpense(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const submitForm = async () => {
  await formRef.value.validate()
  if (!formData.value.items || formData.value.items.length === 0) {
    message.warning('请至少添加一条报销明细')
    return
  }
  formLoading.value = true
  try {
    const data = formData.value as ExpenseVO
    if (formType.value === 'create') {
      await ExpenseApi.createExpense(data)
    } else {
      await ExpenseApi.updateExpense(data)
    }
    message.success(t('common.operationSuccess'))
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const resetForm = () => {
  formData.value = { items: [] }
}
const emit = defineEmits(['success'])
</script>
