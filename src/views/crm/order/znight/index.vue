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
      <el-form-item label="订单编号" prop="no">
        <el-input
          v-model="queryParams.no"
          class="!w-240px"
          clearable
          placeholder="请输入订单编号"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="客户名称" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          class="!w-240px"
          clearable
          placeholder="请输入客户名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="订单状态" prop="status">
        <el-select v-model="queryParams.status" class="!w-240px" clearable placeholder="请选择订单状态">
          <el-option label="已保存" :value="1" />
          <el-option label="已提交" :value="2" />
          <el-option label="待签收" :value="3" />
          <el-option label="已签收" :value="4" />
          <el-option label="退货中" :value="5" />
          <el-option label="已退货" :value="6" />
          <el-option label="已取消" :value="7" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />
          搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon class="mr-5px" icon="ep:refresh" />
          重置
        </el-button>
        <el-button v-hasPermi="['crm:order:create']" type="primary" @click="openForm('create')">
          <Icon class="mr-5px" icon="ep:plus" />
          新增Z Night订单
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-alert
      title="Z Night订单管理"
      type="info"
      description="Z Night角膜塑形镜订单专用管理页面，包含夜戴型角膜塑形镜相关参数"
      show-icon
      :closable="false"
      class="mb-15px"
    />
    <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true">
      <el-table-column align="center" fixed="left" label="订单编号" prop="no" width="180">
        <template #default="scope">
          <el-link :underline="false" type="primary" @click="openDetail(scope.row.id)">
            {{ scope.row.no }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column align="center" label="客户名称" prop="customerName" width="150">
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
      <el-table-column align="center" label="联系人" prop="contactName" width="100" />
      <el-table-column align="center" label="联系电话" prop="contactMobile" width="120" />
      <el-table-column
        align="center"
        label="订单金额（元）"
        prop="totalPrice"
        width="140"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column
        align="center"
        label="已付金额（元）"
        prop="paidAmount"
        width="140"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column
        align="center"
        label="下单日期"
        prop="orderDate"
        width="120"
        :formatter="dateFormatter2"
      />
      <el-table-column
        align="center"
        label="交货日期"
        prop="deliveryDate"
        width="120"
        :formatter="dateFormatter2"
      />
      <el-table-column align="center" label="负责人" prop="ownerUserName" width="100" />
      <el-table-column align="center" label="备注" prop="remark" width="200" />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        label="创建时间"
        prop="createTime"
        width="180px"
      />
      <el-table-column align="center" fixed="right" label="订单状态" prop="status" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1">已保存</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="info">已提交</el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="warning">待签收</el-tag>
          <el-tag v-else-if="scope.row.status === 4" type="success">已签收</el-tag>
          <el-tag v-else-if="scope.row.status === 5" type="danger">退货中</el-tag>
          <el-tag v-else-if="scope.row.status === 6" type="danger">已退货</el-tag>
          <el-tag v-else-if="scope.row.status === 7" type="info">已取消</el-tag>
        </template>
      </el-table-column>
      <el-table-column fixed="right" label="操作" width="200">
        <template #default="scope">
          <el-button
            v-if="scope.row.status === 1"
            v-hasPermi="['crm:order:update']"
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
          >
            编辑
          </el-button>
          <el-button
            v-if="scope.row.status === 1"
            v-hasPermi="['crm:order:update']"
            link
            type="primary"
            @click="handleSubmit(scope.row)"
          >
            提交
          </el-button>
          <el-button
            v-hasPermi="['crm:order:query']"
            link
            type="primary"
            @click="openDetail(scope.row.id)"
          >
            详情
          </el-button>
          <el-button
            v-if="scope.row.status === 1"
            v-hasPermi="['crm:order:delete']"
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
          >
            删除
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
  await message.confirm(`您确定提交订单【${row.no}】吗？`)
  await OrderApi.submitOrder(row.id)
  message.success('提交成功！')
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
