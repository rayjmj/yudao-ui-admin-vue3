<template>
  <!-- 操作栏 -->
  <el-row justify="end">
    <el-button @click="openForm('create', undefined)">
      <Icon class="mr-5px" icon="icon-park:income" />
      {{ t('crm.receivablePlanList.createPlan') }}
    </el-button>
  </el-row>

  <!-- 列表 -->
  <ContentWrap class="mt-10px">
    <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true" table-layout="auto">
      <el-table-column
        align="center"
        :label="t('crm.receivablePlan.customerName')"
        prop="customerName"
        width="150px" />
      <el-table-column
        align="center"
        :label="t('crm.receivablePlan.contractNo')"
        prop="contractNo"
        width="200px" />
      <el-table-column
        align="center"
        :label="t('crm.receivablePlan.period')"
        prop="period" />
      <el-table-column
        align="center"
        :label="t('crm.receivablePlan.planAmount')"
        prop="price"
        width="120"
        :formatter="erpPriceTableColumnFormatter" />
      <el-table-column
        :formatter="dateFormatter2"
        align="center"
        :label="t('crm.receivablePlan.planReturnTime')"
        prop="returnTime"
        width="180px" />
      <el-table-column
        align="center"
        :label="t('crm.receivablePlan.remindDays')"
        prop="remindDays"
        width="150" />
      <el-table-column
        :formatter="dateFormatter2"
        align="center"
        :label="t('crm.receivablePlan.remindTime')"
        prop="remindTime"
        width="180px" />
      <el-table-column
        :label="t('crm.receivablePlan.ownerUserName')"
        prop="ownerUserName"
        width="120" />
      <el-table-column align="center" :label="t('crm.receivablePlan.remark')" prop="remark" />
      <el-table-column align="center" fixed="right" :label="t('common.operate')" min-width="200px">
        <template #default="scope">
          <div class="flex flex-nowrap items-center justify-center gap-x-4px whitespace-nowrap">
            <el-button
              v-hasPermi="['crm:receivable:create']"
              link
              type="primary"
              @click="createReceivable(scope.row)"
              :disabled="!!scope.row.receivableId"
            >
              {{ t('crm.receivablePlan.createReceivable') }}
            </el-button>
            <el-dropdown
              trigger="click"
              placement="bottom-end"
              popper-class="crm-table-oper-more-dropdown"
              @command="(cmd) => handlePlanOperCommand(cmd, scope.row)"
            >
              <el-button type="primary" link class="!ml-0">
                {{ t('action.more') }}
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="detail">
                    {{ t('action.detail') }}
                  </el-dropdown-item>
                  <el-dropdown-item v-hasPermi="['crm:receivable-plan:update']" command="edit">
                    {{ t('action.edit') }}
                  </el-dropdown-item>
                  <el-dropdown-item
                    v-hasPermi="['crm:receivable-plan:delete']"
                    command="delete"
                    divided
                    class="crm-oper-more-dropdown__item--danger"
                  >
                    {{ t('action.delete') }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加 -->
  <ReceivableForm ref="formRef" @success="getList" />
</template>
<script lang="ts" setup>
import * as ReceivablePlanApi from '@/api/crm/receivable/plan'
import ReceivableForm from './../ReceivablePlanForm.vue'
import { dateFormatter2 } from '@/utils/formatTime'
import { erpPriceTableColumnFormatter } from '@/utils'

defineOptions({ name: 'CrmReceivablePlanList' })
const props = defineProps<{
  customerId?: number // 客户编号
  contractId?: number // 合同编号
}>()

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
const { push } = useRouter()
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  customerId: undefined as unknown, // 允许 undefined + number
  contractId: undefined as unknown // 允许 undefined + number
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    if (props.customerId && !props.contractId) {
      queryParams.customerId = props.customerId
    } else if (props.customerId && props.contractId) {
      // 如果是合同的话客户编号也需要带上因为权限基于客户
      queryParams.customerId = props.customerId
      queryParams.contractId = props.contractId
    }
    const data = await ReceivablePlanApi.getReceivablePlanPageByCustomer(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  // 置空参数
  queryParams.customerId = undefined
  queryParams.contractId = undefined
  getList()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id, props.customerId, props.contractId)
}

/** 创建回款 */
const emits = defineEmits<{
  (e: 'createReceivable', v: ReceivablePlanApi.ReceivablePlanVO)
}>()
const createReceivable = (row: ReceivablePlanApi.ReceivablePlanVO) => {
  emits('createReceivable', row)
}

const openPlanDetail = (id: number) => {
  push({ name: 'CrmReceivablePlanDetail', params: { id } })
}

/** 操作列「更多」 */
const handlePlanOperCommand = (command: string, row: ReceivablePlanApi.ReceivablePlanVO) => {
  switch (command) {
    case 'detail':
      openPlanDetail(row.id!)
      break
    case 'edit':
      openForm('update', row.id)
      break
    case 'delete':
      handleDelete(row.id!)
      break
    default:
      break
  }
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await ReceivablePlanApi.deleteReceivablePlan(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 监听打开的 customerId + contractId，从而加载最新的列表 */
watch(
  () => [props.customerId, props.contractId],
  (newVal) => {
    // 保证至少客户编号有值
    if (!newVal[0]) {
      return
    }
    handleQuery()
  },
  { immediate: true, deep: true }
)
</script>
