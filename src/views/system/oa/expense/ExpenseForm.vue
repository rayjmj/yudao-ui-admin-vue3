<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="820px">
    <!-- OCR 批量收据识别 -->
    <OcrUpload
      accept=".jpg,.jpeg,.png,.pdf"
      :multiple="true"
      :parse-api="ExpenseOcrApi.parseBatchFiles"
      :tip="t('ocr.receiptTip')"
      @batch-parsed="handleBatchOcrResult"
    />
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px" v-loading="formLoading">
      <el-form-item :label="t('systemOa.expense.expenseType')" prop="expenseType">
        <el-select v-model="formData.expenseType" :placeholder="t('systemOa.common.pleaseSelect')" class="!w-full">
          <el-option v-for="opt in expenseTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('systemOa.expense.description')" prop="description">
        <el-input v-model="formData.description" type="textarea" :rows="2" :placeholder="t('systemOa.expense.placeholderDesc')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.expense.items')">
        <div class="w-full">
          <el-button type="primary" link @click="addItem">
            <Icon icon="ep:plus" class="mr-4px" />{{ t('systemOa.expense.addLine') }}
          </el-button>
          <el-table :data="formData.items" border class="mt-10px" size="small">
            <el-table-column :label="t('systemOa.expense.colDate')" min-width="140">
              <template #default="{ row }">
                <el-date-picker v-model="row.expenseDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
              </template>
            </el-table-column>
            <el-table-column :label="t('systemOa.expense.colCategory')" min-width="120">
              <template #default="{ row }">
                <el-input v-model="row.category" :placeholder="t('systemOa.expense.placeholderCategory')" />
              </template>
            </el-table-column>
            <el-table-column :label="t('systemOa.expense.amount')" width="140">
              <template #default="{ row }">
                <el-input-number v-model="row.amount" :min="0" :precision="2" controls-position="right" class="!w-full" />
              </template>
            </el-table-column>
            <el-table-column :label="t('systemOa.expense.remark')" min-width="100">
              <template #default="{ row }">
                <el-input v-model="row.remark" />
              </template>
            </el-table-column>
            <el-table-column :label="t('systemOa.common.action')" width="70" align="center" fixed="right">
              <template #default="{ $index }">
                <el-button
                  link
                  type="danger"
                  :disabled="(formData.items?.length ?? 0) <= 1"
                  @click="removeItem($index)"
                  >{{ t('systemOa.common.delete') }}</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('systemOa.common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('systemOa.common.confirm') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import {
  ExpenseReimbursementApi,
  BpmOaExpenseVO,
  BpmOaExpenseItemVO
} from '@/api/system/oa/expense'
import { ExpenseOcrApi, ReceiptOcrResultVO } from '@/api/system/oa/expenseOcr'
import OcrUpload from '@/components/OcrUpload/index.vue'

defineOptions({ name: 'ExpenseReimbursementForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')

function emptyItem(): BpmOaExpenseItemVO {
  return { expenseDate: undefined, category: '', amount: 0, remark: '' }
}

const formData = ref<BpmOaExpenseVO>({
  expenseType: undefined,
  description: '',
  items: [emptyItem()]
})

const formRules = computed(() => ({
  expenseType: [{ required: true, message: t('systemOa.expense.ruleExpenseType'), trigger: 'change' }],
  description: [{ required: true, message: t('systemOa.expense.ruleDesc'), trigger: 'blur' }]
}))

const formRef = ref()

const expenseTypeKeys = [
  'travel',
  'traffic',
  'meal',
  'officeSupply',
  'entertain',
  'comm',
  'other'
] as const
const expenseTypeOptions = computed(() =>
  expenseTypeKeys.map((key, i) => ({
    value: i + 1,
    label: t(`systemOa.expense.types.${key}`)
  }))
)

const addItem = () => {
  formData.value.items = [...(formData.value.items || []), emptyItem()]
}

const removeItem = (index: number) => {
  const items = [...(formData.value.items || [])]
  if (items.length <= 1) return
  items.splice(index, 1)
  formData.value.items = items
}

/** 批量 OCR 识别结果 → 自动添加为费用明细行 */
const handleBatchOcrResult = (results: ReceiptOcrResultVO[]) => {
  if (!results || results.length === 0) return
  // Remove the initial empty row if it's the only one and hasn't been filled
  const items = formData.value.items || []
  if (items.length === 1 && !items[0].category && (!items[0].amount || items[0].amount === 0)) {
    formData.value.items = []
  }
  // Append OCR results as new item rows
  results.forEach((item) => {
    formData.value.items!.push({
      expenseDate: item.expenseDate || undefined,
      category: item.category || '',
      amount: item.amount || 0,
      invoiceNo: item.invoiceNo || '',
      invoiceType: item.invoiceType,
      taxAmount: item.taxAmount,
      remark: item.remark || ''
    })
  })
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value =
    type === 'create' ? t('systemOa.expense.titleCreate') : t('systemOa.expense.titleEdit')
  formType.value = type
  formData.value = { expenseType: undefined, description: '', items: [emptyItem()] }
  if (id) {
    formLoading.value = true
    try {
      const data = await ExpenseReimbursementApi.get(id)
      formData.value = {
        ...data,
        items:
          data.items && data.items.length > 0
            ? data.items.map((it) => ({
                ...it,
                expenseDate: it.expenseDate as string | undefined
              }))
            : [emptyItem()]
      }
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  const rows = formData.value.items || []
  if (!rows.length) {
    message.warning(t('systemOa.expense.ruleItems'))
    return
  }
  for (const row of rows) {
    if (!row.expenseDate || !String(row.category || '').trim() || row.amount == null || row.amount <= 0) {
      message.warning(t('systemOa.expense.ruleItemFields'))
      return
    }
  }
  formLoading.value = true
  try {
    const payload = { ...formData.value }
    if (formType.value === 'create') {
      await ExpenseReimbursementApi.create(payload)
      message.success(t('common.createSuccess'))
    } else {
      await ExpenseReimbursementApi.update(payload)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>
