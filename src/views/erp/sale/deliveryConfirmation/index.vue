<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="80px">
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" class="!w-200px" clearable placeholder="请选择">
          <el-option label="待签收" :value="0" />
          <el-option label="已签收" :value="1" />
          <el-option label="已过期" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon class="mr-5px" icon="ep:search" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon class="mr-5px" icon="ep:refresh" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column align="center" label="签收单号" prop="confirmationNo" width="180" />
      <el-table-column align="center" label="出库单ID" prop="saleOutId" width="100" />
      <el-table-column align="center" label="客户ID" prop="customerId" width="100" />
      <el-table-column align="center" label="签收方式" prop="confirmMethod" width="120">
        <template #default="{ row }">
          {{ row.confirmMethod === 1 ? 'H5签收' : row.confirmMethod === 2 ? '销售代确认' : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="签收人" prop="signerName" width="100" />
      <el-table-column align="center" label="签收时间" prop="confirmTime" width="180" />
      <el-table-column align="center" label="账期天数" prop="creditTermDays" width="100" />
      <el-table-column align="center" label="应收日期" prop="dueDate" width="120" />
      <el-table-column align="center" label="状态" prop="status" width="100">
        <template #default="{ row }">
          <el-tag :type="statusTagType[row.status]">{{ statusMap[row.status] }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="center" label="操作" width="200">
        <template #default="{ row }">
          <el-button v-hasPermi="['erp:delivery-confirmation:query']" link type="primary" @click="handleDetail(row)">
            详情
          </el-button>
          <el-button v-if="row.status === 0" v-hasPermi="['erp:delivery-confirmation:update']"
                     link type="success" @click="handleConfirm(row)">
            代确认
          </el-button>
          <el-button v-if="row.status === 0" link type="warning" @click="copyLink(row)">
            复制签收链接
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNo" :total="total" @pagination="getList" />
  </ContentWrap>

  <!-- 详情弹窗 -->
  <Dialog title="签收确认详情" v-model="detailVisible" width="600px">
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item label="签收单号">{{ detailData.confirmationNo }}</el-descriptions-item>
      <el-descriptions-item label="出库单ID">{{ detailData.saleOutId }}</el-descriptions-item>
      <el-descriptions-item label="客户ID">{{ detailData.customerId }}</el-descriptions-item>
      <el-descriptions-item label="状态">
        <el-tag :type="statusTagType[detailData.status]">{{ statusMap[detailData.status] }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="签收方式">{{ detailData.confirmMethod === 1 ? 'H5签收' : detailData.confirmMethod === 2 ? '销售代确认' : '-' }}</el-descriptions-item>
      <el-descriptions-item label="签收人">{{ detailData.signerName || '-' }}</el-descriptions-item>
      <el-descriptions-item label="签收人电话">{{ detailData.signerPhone || '-' }}</el-descriptions-item>
      <el-descriptions-item label="签收时间">{{ detailData.confirmTime || '-' }}</el-descriptions-item>
      <el-descriptions-item label="账期天数">{{ detailData.creditTermDays }}</el-descriptions-item>
      <el-descriptions-item label="应收日期">{{ detailData.dueDate || '-' }}</el-descriptions-item>
      <el-descriptions-item label="签收令牌" :span="2">{{ detailData.confirmationToken }}</el-descriptions-item>
    </el-descriptions>
  </Dialog>
</template>

<script setup lang="ts">
import { DeliveryConfirmationApi } from '@/api/erp/sale/deliveryConfirmation'
import type { DeliveryConfirmationVO } from '@/api/erp/sale/deliveryConfirmation'
import { useClipboard } from '@vueuse/core'

defineOptions({ name: 'ErpDeliveryConfirmation' })

const message = useMessage()
const { copy } = useClipboard()

const loading = ref(true)
const total = ref(0)
const list = ref<any[]>([])
const queryParams = reactive({
  pageNo: 1, pageSize: 10,
  status: undefined as number | undefined
})
const queryFormRef = ref()

const statusMap: Record<number, string> = { 0: '待签收', 1: '已签收', 2: '已过期' }
const statusTagType: Record<number, string> = { 0: 'warning', 1: 'success', 2: 'info' }

const detailVisible = ref(false)
const detailData = ref<DeliveryConfirmationVO | null>(null)

const getList = async () => {
  loading.value = true
  try {
    const data = await DeliveryConfirmationApi.getConfirmationPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }

const handleDetail = async (row: any) => {
  detailData.value = await DeliveryConfirmationApi.getConfirmation(row.id)
  detailVisible.value = true
}

const handleConfirm = async (row: any) => {
  try {
    const { value } = await ElMessageBox.prompt('请输入签收人姓名', '销售代确认签收', {
      confirmButtonText: '确认签收',
      cancelButtonText: '取消',
      inputPattern: /\S+/,
      inputErrorMessage: '签收人姓名不能为空'
    })
    await DeliveryConfirmationApi.confirmBySales(row.id, value)
    message.success('签收成功')
    await getList()
  } catch {}
}

const copyLink = (row: any) => {
  const link = `${window.location.origin}/app/delivery-confirm/${row.confirmationToken}`
  copy(link)
  message.success('签收链接已复制到剪贴板')
}

onMounted(() => { getList() })
</script>
