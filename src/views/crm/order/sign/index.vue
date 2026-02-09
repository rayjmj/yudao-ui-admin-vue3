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
      <el-form-item label="订单编号" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          class="!w-240px"
          clearable
          placeholder="请输入订单编号"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="物流单号" prop="logisticsNo">
        <el-input
          v-model="queryParams.logisticsNo"
          class="!w-240px"
          clearable
          placeholder="请输入物流单号"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="签收状态" prop="signStatus">
        <el-select v-model="queryParams.signStatus" class="!w-240px" clearable placeholder="请选择签收状态">
          <el-option label="待签收" :value="1" />
          <el-option label="已签收" :value="2" />
          <el-option label="已拒收" :value="3" />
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
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true">
      <el-table-column align="center" label="订单编号" prop="orderNo" width="180">
        <template #default="scope">
          <el-link :underline="false" type="primary" @click="openOrderDetail(scope.row.orderId)">
            {{ scope.row.orderNo }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column align="center" label="出库单号" prop="outboundNo" width="180" />
      <el-table-column align="center" label="物流单号" prop="logisticsNo" width="180" />
      <el-table-column
        align="center"
        label="发货日期"
        prop="signDate"
        width="120"
        :formatter="dateFormatter2"
      />
      <el-table-column align="center" label="联系人" prop="contactName" width="100" />
      <el-table-column align="center" label="联系电话" prop="contactMobile" width="120" />
      <el-table-column align="center" label="收货地址" prop="deliveryAddress" width="200" />
      <el-table-column align="center" label="签收状态" prop="signStatus" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.signStatus === 1" type="warning">待签收</el-tag>
          <el-tag v-else-if="scope.row.signStatus === 2" type="success">已签收</el-tag>
          <el-tag v-else-if="scope.row.signStatus === 3" type="danger">已拒收</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="center" label="签收人" prop="signUserName" width="100" />
      <el-table-column
        align="center"
        label="签收时间"
        prop="signTime"
        width="180"
        :formatter="dateFormatter"
      />
      <el-table-column align="center" label="签收备注" prop="signRemark" width="200" />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        label="创建时间"
        prop="createTime"
        width="180px"
      />
      <el-table-column fixed="right" label="操作" width="200">
        <template #default="scope">
          <el-button
            v-if="scope.row.signStatus === 1"
            v-hasPermi="['crm:order-sign:update']"
            link
            type="primary"
            @click="handleConfirmSign(scope.row)"
          >
            确认签收
          </el-button>
          <el-button
            v-if="scope.row.signStatus === 1"
            v-hasPermi="['crm:order-sign:update']"
            link
            type="danger"
            @click="handleRejectSign(scope.row)"
          >
            拒收
          </el-button>
          <el-button
            v-hasPermi="['crm:order-sign:query']"
            link
            type="primary"
            @click="openDetail(scope.row.id)"
          >
            详情
          </el-button>
          <el-button
            v-if="scope.row.signStatus === 1"
            v-hasPermi="['crm:order-sign:delete']"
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

  <!-- 签收确认弹窗 -->
  <Dialog v-model="confirmDialogVisible" title="确认签收" width="500">
    <el-form ref="confirmFormRef" :model="confirmForm" label-width="100px">
      <el-form-item label="签收图片">
        <el-input
          v-model="confirmForm.signImages"
          placeholder="请输入签收图片URL，多个用逗号分隔"
          type="textarea"
          :rows="3"
        />
      </el-form-item>
      <el-form-item label="签收备注">
        <el-input
          v-model="confirmForm.signRemark"
          placeholder="请输入签收备注"
          type="textarea"
          :rows="3"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="confirmDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitConfirmSign">确认签收</el-button>
    </template>
  </Dialog>

  <!-- 拒收弹窗 -->
  <Dialog v-model="rejectDialogVisible" title="拒收" width="500">
    <el-form ref="rejectFormRef" :model="rejectForm" label-width="100px">
      <el-form-item label="拒收原因" prop="signRemark">
        <el-input
          v-model="rejectForm.signRemark"
          placeholder="请输入拒收原因"
          type="textarea"
          :rows="3"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="rejectDialogVisible = false">取消</el-button>
      <el-button type="danger" @click="submitRejectSign">确认拒收</el-button>
    </template>
  </Dialog>

  <!-- 详情弹窗 -->
  <Dialog v-model="detailDialogVisible" title="签收详情" width="600">
    <el-descriptions :column="2" border>
      <el-descriptions-item label="订单编号">{{ detailData.orderNo }}</el-descriptions-item>
      <el-descriptions-item label="出库单号">{{ detailData.outboundNo }}</el-descriptions-item>
      <el-descriptions-item label="物流单号">{{ detailData.logisticsNo }}</el-descriptions-item>
      <el-descriptions-item label="发货日期">{{ detailData.signDate }}</el-descriptions-item>
      <el-descriptions-item label="联系人">{{ detailData.contactName }}</el-descriptions-item>
      <el-descriptions-item label="联系电话">{{ detailData.contactMobile }}</el-descriptions-item>
      <el-descriptions-item label="收货地址" :span="2">{{ detailData.deliveryAddress }}</el-descriptions-item>
      <el-descriptions-item label="签收状态">
        <el-tag v-if="detailData.signStatus === 1" type="warning">待签收</el-tag>
        <el-tag v-else-if="detailData.signStatus === 2" type="success">已签收</el-tag>
        <el-tag v-else-if="detailData.signStatus === 3" type="danger">已拒收</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="签收人">{{ detailData.signUserName }}</el-descriptions-item>
      <el-descriptions-item label="签收时间" :span="2">{{ detailData.signTime }}</el-descriptions-item>
      <el-descriptions-item label="签收图片" :span="2">{{ detailData.signImages }}</el-descriptions-item>
      <el-descriptions-item label="签收备注" :span="2">{{ detailData.signRemark }}</el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button @click="detailDialogVisible = false">关闭</el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime'
import * as OrderSignApi from '@/api/crm/order/sign'

defineOptions({ name: 'CrmOrderSign' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const total = ref(0)
const list = ref([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  orderNo: null,
  logisticsNo: null,
  signStatus: null
})
const queryFormRef = ref()

// 签收确认
const confirmDialogVisible = ref(false)
const confirmForm = ref({
  id: undefined,
  signImages: '',
  signRemark: ''
})

// 拒收
const rejectDialogVisible = ref(false)
const rejectForm = ref({
  id: undefined,
  signRemark: ''
})

// 详情
const detailDialogVisible = ref(false)
const detailData = ref({})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await OrderSignApi.getOrderSignPage(queryParams)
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

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await OrderSignApi.deleteOrderSign(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

/** 打开签收确认弹窗 */
const handleConfirmSign = (row: OrderSignApi.OrderSignVO) => {
  confirmForm.value = {
    id: row.id,
    signImages: '',
    signRemark: ''
  }
  confirmDialogVisible.value = true
}

/** 提交签收确认 */
const submitConfirmSign = async () => {
  try {
    await OrderSignApi.confirmSign(
      confirmForm.value.id,
      confirmForm.value.signImages,
      confirmForm.value.signRemark
    )
    message.success('签收成功！')
    confirmDialogVisible.value = false
    await getList()
  } catch {}
}

/** 打开拒收弹窗 */
const handleRejectSign = (row: OrderSignApi.OrderSignVO) => {
  rejectForm.value = {
    id: row.id,
    signRemark: ''
  }
  rejectDialogVisible.value = true
}

/** 提交拒收 */
const submitRejectSign = async () => {
  try {
    await OrderSignApi.rejectSign(rejectForm.value.id, rejectForm.value.signRemark)
    message.success('拒收成功！')
    rejectDialogVisible.value = false
    await getList()
  } catch {}
}

/** 打开详情弹窗 */
const openDetail = async (id: number) => {
  detailData.value = await OrderSignApi.getOrderSign(id)
  detailDialogVisible.value = true
}

/** 打开订单详情 */
const { push } = useRouter()
const openOrderDetail = (orderId: number) => {
  push({ name: 'CrmOrderDetail', params: { id: orderId } })
}

/** 初始化 **/
onMounted(async () => {
  await getList()
})
</script>
