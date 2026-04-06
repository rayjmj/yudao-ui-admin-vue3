<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="800px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading"
             :disabled="formType === 'detail'">
      <el-form-item :label="t('pageLabels.p4761e6b8c4')" prop="expenseType">
        <el-select v-model="formData.expenseType" :placeholder="t('pageLabels.p1e3d0c6911')">
          <el-option :label="t('pageLabels.p4f074bbcbe')" :value="1" />
          <el-option :label="t('pageLabels.p578f5fe3dc')" :value="2" />
          <el-option :label="t('pageLabels.p4fb5c52c92')" :value="3" />
          <el-option :label="t('pageLabels.p5fab4c6b64')" :value="4" />
          <el-option :label="t('pageLabels.pc24eaa6a6b')" :value="5" />
          <el-option :label="t('pageLabels.p1b5f31bdd6')" :value="6" />
          <el-option :label="t('pageLabels.p1a26edf94a')" :value="7" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p3cb11c9f66')" prop="description">
        <el-input v-model="formData.description" type="textarea" :placeholder="t('pageLabels.p9b4aedb863')" :rows="3" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.pfb52fefc30')" prop="deptId">
        <el-tree-select
          v-model="formData.deptId"
          :data="deptTree"
          :props="defaultProps"
          check-strictly
          clearable
          filterable
          node-key="id"
          :placeholder="t('pageLabels.p50210083eb')"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p4fd904047b')" prop="costCenterId">
        <el-select v-model="formData.costCenterId" clearable filterable :placeholder="t('pageLabels.p29927386a8')" class="!w-full">
          <el-option v-for="c in costCenterList" :key="c.id" :label="`${c.code} ${c.name}`" :value="c.id" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.pec0f868b8a')" prop="accountId">
        <el-select v-model="formData.accountId" clearable filterable :placeholder="t('pageLabels.p7818fd0383')" class="!w-full">
          <el-option
            v-for="a in accountList"
            :key="a.id"
            :label="`${a.accountCode} ${a.accountName}`"
            :value="a.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p99f6fe6c41')" prop="attachmentUrls">
        <el-input v-model="formData.attachmentUrls" :placeholder="t('pageLabels.p68993bd336')" />
      </el-form-item>

      <!-- 报销明细 -->
      <el-divider content-position="left">报销明细</el-divider>
      <el-button v-if="formType !== 'detail'" type="primary" plain size="small" @click="addItem" class="mb-10px">
        <Icon icon="ep:plus" class="mr-5px" /> {{ t('pageLabels.p20d602435a') }}
      </el-button>
      <el-table :data="formData.items" border>
        <el-table-column :label="t('pageLabels.p8794ca597c')" width="170">
          <template #default="{ row, $index }">
            <el-date-picker v-model="row.expenseDate" type="date" value-format="YYYY-MM-DD"
                            :placeholder="t('pageLabels.p8be21651e3')" style="width: 100%" :disabled="formType === 'detail'" />
          </template>
        </el-table-column>
        <el-table-column :label="t('pageLabels.p2d14f8b9b2')" width="130">
          <template #default="{ row }">
            <el-input v-model="row.category" :placeholder="t('pageLabels.ped9f6d4d8e')" :disabled="formType === 'detail'" />
          </template>
        </el-table-column>
        <el-table-column :label="t('pageLabels.p34943c40c9')" width="120">
          <template #default="{ row }">
            <el-input-number v-model="row.amount" :precision="2" :min="0" size="small"
                             :disabled="formType === 'detail'" controls-position="right" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column :label="t('pageLabels.ped582efc6e')" width="150">
          <template #default="{ row }">
            <el-input v-model="row.invoiceNo" :placeholder="t('pageLabels.pada9a85eab')" :disabled="formType === 'detail'" />
          </template>
        </el-table-column>
        <el-table-column :label="t('pageLabels.p3d0afdf373')" width="140">
          <template #default="{ row }">
            <el-select v-model="row.invoiceType" :placeholder="t('pageLabels.pe4e46c7235')" :disabled="formType === 'detail'" clearable>
              <el-option :label="t('pageLabels.p15751430d3')" :value="1" />
              <el-option :label="t('pageLabels.p778733c9c9')" :value="2" />
              <el-option :label="t('pageLabels.p007691c614')" :value="3" />
              <el-option :label="t('pageLabels.p1a26edf94a')" :value="4" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="t('pageLabels.p99f753ed62')" width="100">
          <template #default="{ row }">
            <el-input-number v-model="row.taxAmount" :precision="2" :min="0" size="small"
                             :disabled="formType === 'detail'" controls-position="right" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column :label="t('pageLabels.pe0361480e3')">
          <template #default="{ row }">
            <el-input v-model="row.remark" :placeholder="t('pageLabels.pe0361480e3')" :disabled="formType === 'detail'" />
          </template>
        </el-table-column>
        <el-table-column v-if="formType !== 'detail'" :label="t('pageLabels.pf3ea6d345e')" width="60">
          <template #default="{ $index }">
            <el-button link type="danger" @click="removeItem($index)">{{ t('pageLabels.p3755f56f2f') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="mt-10px text-right" v-if="formData.items && formData.items.length > 0">
        <strong>合计金额: ¥{{ totalAmount }}</strong>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('pageLabels.pd54aeadcbe') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading" v-if="formType !== 'detail'">{{ t('pageLabels.p31f9d85693') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import * as ExpenseApi from '@/api/bpm/oa/expense'
import type { ExpenseVO, ExpenseItemVO } from '@/api/bpm/oa/expense'
import { ChartOfAccountApi, type ChartOfAccountVO } from '@/api/erp/finance/chartofaccount'
import { CostCenterApi, type CostCenterVO } from '@/api/erp/finance/costcenter'
import { useDeptTree } from '@/hooks/web/useDeptTree'
import { defaultProps } from '@/utils/tree'

defineOptions({ name: 'ExpenseForm' })

const message = useMessage()
const { t } = useI18n()

const { deptTree, loadDeptTree } = useDeptTree()
const costCenterList = ref<CostCenterVO[]>([])
const accountList = ref<ChartOfAccountVO[]>([])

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

const loadAuxData = async () => {
  await loadDeptTree()
  const [centers, accounts] = await Promise.all([
    CostCenterApi.getCostCenterSimpleList(),
    ChartOfAccountApi.getChartOfAccountSimpleList()
  ])
  costCenterList.value = centers || []
  accountList.value = (accounts || []).filter((a) => !a.isGroup)
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  formType.value = type
  dialogTitle.value = type === 'create' ? '新建费用报销' : type === 'update' ? '编辑费用报销' : '费用报销详情'
  resetForm()
  formLoading.value = true
  try {
    await loadAuxData()
    if (id) {
      formData.value = await ExpenseApi.getExpense(id)
    }
  } finally {
    formLoading.value = false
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
