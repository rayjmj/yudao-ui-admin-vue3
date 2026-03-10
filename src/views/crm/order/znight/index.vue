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
      <el-form-item :label="t('crm.order.no')" prop="no">
        <el-input
          v-model="queryParams.no"
          class="!w-240px"
          clearable
          :placeholder="t('crm.order.noPlaceholder')"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="t('crm.order.customerName')" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          class="!w-240px"
          clearable
          :placeholder="t('crm.order.customerNamePlaceholder')"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="t('crm.order.status')" prop="status">
        <el-select
          v-model="queryParams.status"
          class="!w-240px"
          clearable
          :placeholder="t('crm.order.statusPlaceholder')"
        >
          <el-option :label="t('crm.order.statusSaved')" :value="1" />
          <el-option :label="t('crm.order.statusSubmitted')" :value="2" />
          <el-option :label="t('crm.order.statusToSign')" :value="3" />
          <el-option :label="t('crm.order.statusSigned')" :value="4" />
          <el-option :label="t('crm.order.statusReturning')" :value="5" />
          <el-option :label="t('crm.order.statusReturned')" :value="6" />
          <el-option :label="t('crm.order.statusCanceled')" :value="7" />
        </el-select>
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
        <el-button v-hasPermi="['crm:order:create']" type="primary" @click="openForm('create')">
          <Icon class="mr-5px" icon="ep:plus" />
          {{ t('crm.order.znight.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-alert
      :title="t('crm.order.znight.alertTitle')"
      type="info"
      :description="t('crm.order.znight.alertDesc')"
      show-icon
      :closable="false"
      class="mb-15px"
    />
    <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true">
      <el-table-column
        align="center"
        fixed="left"
        :label="t('crm.order.no')"
        prop="no"
        width="180"
      >
        <template #default="scope">
          <el-link :underline="false" type="primary" @click="openDetail(scope.row.id)">
            {{ scope.row.no }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        :label="t('crm.order.customerName')"
        prop="customerName"
        width="150"
      >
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
        :label="t('crm.order.contactName')"
        prop="contactName"
        width="100"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.contactMobile')"
        prop="contactMobile"
        width="120"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.totalPrice')"
        prop="totalPrice"
        width="140"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.paidAmount')"
        prop="paidAmount"
        width="140"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.orderDate')"
        prop="orderDate"
        width="120"
        :formatter="dateFormatter2"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.deliveryDate')"
        prop="deliveryDate"
        width="120"
        :formatter="dateFormatter2"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.ownerUserName')"
        prop="ownerUserName"
        width="100"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.remark')"
        prop="remark"
        width="200"
      />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        :label="t('common.createTime')"
        prop="createTime"
        width="180px"
      />
      <el-table-column
        align="center"
        fixed="right"
        :label="t('crm.order.status')"
        prop="status"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1">
            {{ t('crm.order.statusSaved') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="info">
            {{ t('crm.order.statusSubmitted') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="warning">
            {{ t('crm.order.statusToSign') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 4" type="success">
            {{ t('crm.order.statusSigned') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 5" type="danger">
            {{ t('crm.order.statusReturning') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 6" type="danger">
            {{ t('crm.order.statusReturned') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 7" type="info">
            {{ t('crm.order.statusCanceled') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column fixed="right" :label="t('common.operate')" width="200">
        <template #default="scope">
          <el-button
            v-if="scope.row.status === 1"
            v-hasPermi="['crm:order:update']"
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
          >
            {{ t('action.edit') }}
          </el-button>
          <el-button
            v-if="scope.row.status === 1"
            v-hasPermi="['crm:order:update']"
            link
            type="primary"
            @click="handleSubmit(scope.row)"
          >
            {{ t('crm.order.submit') }}
          </el-button>
          <el-button
            v-hasPermi="['crm:order:query']"
            link
            type="primary"
            @click="openDetail(scope.row.id)"
          >
            {{ t('common.detail') }}
          </el-button>
          <el-button
            v-if="scope.row.status === 1"
            v-hasPermi="['crm:order:delete']"
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
          >
            {{ t('action.delete') }}
          </el-button>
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
  <ZNightOrderForm ref="formRef" @success="getList" />
</template>

<script lang="ts" setup>
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime'
import * as OrderApi from '@/api/crm/order'
import ZNightOrderForm from './ZNightOrderForm.vue'
import { erpPriceTableColumnFormatter } from '@/utils'

defineOptions({ name: 'CrmZNightOrder' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const total = ref(0)
const list = ref([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  no: null,
  type: 3, // Z Night订单类型
  customerName: null,
  status: null
})
const queryFormRef = ref()

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await OrderApi.getOrderPage(queryParams)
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
  queryParams.type = 3 // 保持Z Night类型筛选
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await OrderApi.deleteOrder(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

/** 提交订单 **/
const handleSubmit = async (row: OrderApi.OrderVO) => {
  await message.confirm(t('crm.order.confirmSubmit', { no: row.no }))
  await OrderApi.submitOrder(row.id)
  message.success(t('crm.order.submitSuccess'))
  await getList()
}

/** 打开订单详情 */
const { push } = useRouter()
const openDetail = (id: number) => {
  push({ name: 'CrmOrderDetail', params: { id } })
}

/** 打开客户详情 */
const openCustomerDetail = (id: number) => {
  push({ name: 'CrmCustomerDetail', params: { id } })
}

/** 初始化 **/
onMounted(async () => {
  await getList()
})
</script>
