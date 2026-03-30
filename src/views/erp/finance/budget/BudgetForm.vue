<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading" :disabled="disabled">
      <el-form-item label="预算名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入预算名称" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="会计年度" prop="fiscalYearId">
            <el-select v-model="formData.fiscalYearId" placeholder="请选择会计年度" class="!w-full">
              <el-option v-for="item in yearList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="预算金额" prop="budgetAmount">
            <el-input-number v-model="formData.budgetAmount" :precision="2" :min="0" controls-position="right" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="会计科目" prop="accountId">
            <el-select v-model="formData.accountId" placeholder="请选择会计科目" filterable clearable class="!w-full">
              <el-option v-for="item in accountList" :key="item.id" :label="`${item.accountCode} - ${item.accountName}`" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="成本中心" prop="costCenterId">
            <el-select v-model="formData.costCenterId" placeholder="请选择成本中心" clearable filterable class="!w-full">
              <el-option v-for="item in centerList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" placeholder="请输入备注" />
      </el-form-item>
      <!-- 详情模式显示使用情况 -->
      <template v-if="disabled && formData.id">
        <el-divider>预算使用情况</el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-statistic title="预算金额" :value="formData.budgetAmount || 0" :precision="2" />
          </el-col>
          <el-col :span="8">
            <el-statistic title="已用金额" :value="formData.usedAmount || 0" :precision="2" />
          </el-col>
          <el-col :span="8">
            <el-statistic title="剩余金额">
              <template #value>
                <span :style="{ color: ((formData.budgetAmount || 0) - (formData.usedAmount || 0)) < 0 ? '#F56C6C' : '#67C23A' }">
                  {{ ((formData.budgetAmount || 0) - (formData.usedAmount || 0)).toFixed(2) }}
                </span>
              </template>
            </el-statistic>
          </el-col>
        </el-row>
      </template>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading" v-if="!disabled">确 定</el-button>
      <el-button @click="dialogVisible = false">{{ disabled ? '关闭' : '取消' }}</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { BudgetApi, BudgetVO } from '@/api/erp/finance/budget'
import { FiscalYearApi } from '@/api/erp/finance/fiscalyear'
import { ChartOfAccountApi } from '@/api/erp/finance/chartofaccount'
import { CostCenterApi } from '@/api/erp/finance/costcenter'

defineOptions({ name: 'BudgetForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const disabled = computed(() => formType.value === 'detail')
const yearList = ref<any[]>([])
const accountList = ref<any[]>([])
const centerList = ref<any[]>([])
const formData = ref({
  id: undefined as any, name: undefined as any, fiscalYearId: undefined as any,
  accountId: undefined as any, costCenterId: undefined as any,
  budgetAmount: 0, usedAmount: 0, remark: undefined as any
})
const formRules = reactive({
  name: [{ required: true, message: '预算名称不能为空', trigger: 'blur' }],
  budgetAmount: [{ required: true, message: '预算金额不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'detail' ? '预算详情' : t('action.' + type)
  formType.value = type
  resetForm()
  yearList.value = await FiscalYearApi.getFiscalYearSimpleList()
  accountList.value = await ChartOfAccountApi.getChartOfAccountSimpleList()
  centerList.value = await CostCenterApi.getCostCenterSimpleList()
  if (id) {
    formLoading.value = true
    try { formData.value = await BudgetApi.getBudget(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as BudgetVO
    if (formType.value === 'create') {
      await BudgetApi.createBudget(data)
      message.success(t('common.createSuccess'))
    } else {
      await BudgetApi.updateBudget(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, name: undefined, fiscalYearId: undefined, accountId: undefined,
    costCenterId: undefined, budgetAmount: 0, usedAmount: 0, remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
