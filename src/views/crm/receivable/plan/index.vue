<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item :label="t('crm.receivablePlan.customerName')" prop="customerId">
        <GenericRemoteIdSelect
          v-model="queryParams.customerId"
          class="!w-240px"
          :placeholder="t('crm.receivablePlan.customerPlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="CustomerApi.getCustomerPage"
          :load-one="CustomerApi.getCustomer"
          :label-formatter="(c) => c.name"
        />
      </el-form-item>
      <el-form-item :label="t('crm.receivablePlan.contractNo')" prop="contractNo">
        <el-input
          v-model="queryParams.contractNo"
          class="!w-240px"
          clearable
          :placeholder="t('crm.receivablePlan.contractNoPlaceholder')"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />
          {{ t('common.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon class="mr-5px" icon="ep:refresh" />
          {{ t('common.reset') }}
        </el-button>
        <el-button
          v-hasPermi="['crm:receivable-plan:create']"
          plain
          type="primary"
          @click="openForm('create')"
        >
          <Icon class="mr-5px" icon="ep:plus" />
          {{ t('action.add') }}
        </el-button>
        <el-button
          v-hasPermi="['crm:receivable-plan:export']"
          :loading="exportLoading"
          plain
          type="success"
          @click="handleExport"
        >
          <Icon class="mr-5px" icon="ep:download" />
          {{ t('common.export') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-tabs v-model="activeName" @tab-click="handleTabClick">
      <el-tab-pane :label="t('crm.customer.tab.mine')" name="1" />
      <el-tab-pane :label="t('crm.customer.tab.subordinate')" name="3" />
    </el-tabs>
    <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true" table-layout="auto">
      <el-table-column
        align="center"
        fixed="left"
        :label="t('crm.receivablePlan.customerName')"
        prop="customerName"
        width="150">
        <template #default="scope">
          <el-link
            :underline="false"
            type="primary"
            @click="openCustomerDetail(scope.row.customerId)"
          >
            {{ scope.row.customerName }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        :label="t('crm.receivablePlan.contractNo')"
        prop="contractNo"
        width="200px" />
      <el-table-column align="center" :label="t('crm.receivablePlan.period')" prop="period">
        <template #default="scope">
          <el-link :underline="false" type="primary" @click="openDetail(scope.row.id)">
            {{ scope.row.period }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        :label="t('crm.receivablePlan.planAmount')"
        prop="price"
        width="160"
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
        align="center"
        :label="t('crm.receivablePlan.remindTime')"
        prop="remindTime"
        width="180px"
        :formatter="dateFormatter2" />
      <el-table-column
        align="center"
        :label="t('crm.receivablePlan.returnType')"
        prop="returnType"
        width="130px">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.CRM_RECEIVABLE_RETURN_TYPE" :value="scope.row.returnType" />
        </template>
      </el-table-column>
      <el-table-column align="center" :label="t('crm.receivablePlan.remark')" prop="remark" />
      <el-table-column
        :label="t('crm.receivablePlan.ownerUserName')"
        prop="ownerUserName"
        width="120" />
      <el-table-column
        align="center"
        :label="t('crm.receivablePlan.actualAmount')"
        prop="receivable.price"
        width="160">
        <template #default="scope">
          <el-text v-if="scope.row.receivable">
            {{ erpPriceInputFormatter(scope.row.receivable.price) }}
          </el-text>
          <el-text v-else>{{ erpPriceInputFormatter(0) }}</el-text>
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        :label="t('crm.receivablePlan.actualReturnTime')"
        prop="receivable.returnTime"
        width="180px"
        :formatter="dateFormatter2" />
      <el-table-column
        align="center"
        :label="t('crm.receivablePlan.unreturnedAmount')"
        prop="receivable.price"
        width="160">
        <template #default="scope">
          <el-text v-if="scope.row.receivable">
            {{ erpPriceInputFormatter(scope.row.price - scope.row.receivable.price) }}
          </el-text>
          <el-text v-else>{{ erpPriceInputFormatter(scope.row.price) }}</el-text>
        </template>
      </el-table-column>
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        :label="t('crm.receivablePlan.updateTime')"
        prop="updateTime"
        width="180px" />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        :label="t('crm.receivablePlan.createTime')"
        prop="createTime"
        width="180px" />
      <el-table-column
        align="center"
        :label="t('crm.receivablePlan.creatorName')"
        prop="creatorName"
        width="100px" />
      <el-table-column align="center" fixed="right" :label="t('common.operate')" min-width="200px">
        <template #default="scope">
          <div class="flex flex-nowrap items-center justify-center gap-x-4px whitespace-nowrap">
            <el-button
              v-hasPermi="['crm:receivable:create']"
              link
              type="success"
              @click="openReceivableForm(scope.row)"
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

  <!-- 表单弹窗：添加/修改 -->
  <ReceivablePlanForm ref="formRef" @success="getList" />
  <ReceivableForm ref="receivableFormRef" @success="getList" />
</template>

<script lang="ts" setup>
import { DICT_TYPE } from '@/utils/dict'
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime'
import download from '@/utils/download'
import * as ReceivablePlanApi from '@/api/crm/receivable/plan'
import ReceivablePlanForm from './ReceivablePlanForm.vue'
import * as CustomerApi from '@/api/crm/customer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { erpPriceInputFormatter, erpPriceTableColumnFormatter } from '@/utils'
import { TabsPaneContext } from 'element-plus'
import ReceivableForm from '@/views/crm/receivable/ReceivableForm.vue'

defineOptions({ name: 'ReceivablePlan' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  sceneType: '1', // 默认和 activeName 相等
  customerId: undefined,
  contractNo: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
const activeName = ref('1') // 列表 tab
/** tab 切换 */
const handleTabClick = (tab: TabsPaneContext) => {
  queryParams.sceneType = tab.paneName
  handleQuery()
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ReceivablePlanApi.getReceivablePlanPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 创建回款操作 */
const receivableFormRef = ref()
const openReceivableForm = (row: ReceivablePlanApi.ReceivablePlanVO) => {
  receivableFormRef.value.open('create', undefined, row)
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

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await ReceivablePlanApi.exportReceivablePlan(queryParams)
    download.excel(data, '回款计划.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 打开详情 */
const { push } = useRouter()
const openDetail = (id: number) => {
  push({ name: 'CrmReceivablePlanDetail', params: { id } })
}

/** 打开客户详情 */
const openCustomerDetail = (id: number) => {
  push({ name: 'CrmCustomerDetail', params: { id } })
}

/** 操作列「更多」 */
const handlePlanOperCommand = (
  command: string,
  row: ReceivablePlanApi.ReceivablePlanVO
) => {
  switch (command) {
    case 'detail':
      openDetail(row.id!)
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

/** 初始化 **/
onMounted(async () => {
  await getList()
})
</script>
