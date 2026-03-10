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
      <el-form-item :label="t('crm.orderSign.orderNo')" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          class="!w-240px"
          clearable
          :placeholder="t('crm.orderSign.orderNoPlaceholder')"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderSign.logisticsNo')" prop="logisticsNo">
        <el-input
          v-model="queryParams.logisticsNo"
          class="!w-240px"
          clearable
          :placeholder="t('crm.orderSign.logisticsNoPlaceholder')"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderSign.signStatus')" prop="signStatus">
        <el-select
          v-model="queryParams.signStatus"
          class="!w-240px"
          clearable
          :placeholder="t('crm.orderSign.signStatusPlaceholder')"
        >
          <el-option :label="t('crm.orderSign.statusPending')" :value="1" />
          <el-option :label="t('crm.orderSign.statusSigned')" :value="2" />
          <el-option :label="t('crm.orderSign.statusRejected')" :value="3" />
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
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true">
      <el-table-column
        align="center"
        :label="t('crm.orderSign.orderNo')"
        prop="orderNo"
        width="180"
      >
        <template #default="scope">
          <el-link :underline="false" type="primary" @click="openOrderDetail(scope.row.orderId)">
            {{ scope.row.orderNo }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        :label="t('crm.orderSign.outboundNo')"
        prop="outboundNo"
        width="180"
      />
      <el-table-column
        align="center"
        :label="t('crm.orderSign.logisticsNo')"
        prop="logisticsNo"
        width="180"
      />
      <el-table-column
        align="center"
        :label="t('crm.orderSign.signDate')"
        prop="signDate"
        width="120"
        :formatter="dateFormatter2"
      />
      <el-table-column
        align="center"
        :label="t('crm.orderSign.contactName')"
        prop="contactName"
        width="100"
      />
      <el-table-column
        align="center"
        :label="t('crm.orderSign.contactMobile')"
        prop="contactMobile"
        width="120"
      />
      <el-table-column
        align="center"
        :label="t('crm.orderSign.deliveryAddress')"
        prop="deliveryAddress"
        width="200"
      />
      <el-table-column
        align="center"
        :label="t('crm.orderSign.signStatus')"
        prop="signStatus"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.signStatus === 1" type="warning">
            {{ t('crm.orderSign.statusPending') }}
          </el-tag>
          <el-tag v-else-if="scope.row.signStatus === 2" type="success">
            {{ t('crm.orderSign.statusSigned') }}
          </el-tag>
          <el-tag v-else-if="scope.row.signStatus === 3" type="danger">
            {{ t('crm.orderSign.statusRejected') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        :label="t('crm.orderSign.signUserName')"
        prop="signUserName"
        width="100"
      />
      <el-table-column
        align="center"
        :label="t('crm.orderSign.signTime')"
        prop="signTime"
        width="180"
        :formatter="dateFormatter"
      />
      <el-table-column
        align="center"
        :label="t('crm.orderSign.signRemark')"
        prop="signRemark"
        width="200"
      />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        :label="t('common.createTime')"
        prop="createTime"
        width="180px"
      />
      <el-table-column fixed="right" :label="t('common.operate')" width="200">
        <template #default="scope">
          <el-button
            v-if="scope.row.signStatus === 1"
            v-hasPermi="['crm:order-sign:update']"
            link
            type="primary"
            @click="handleConfirmSign(scope.row)"
          >
            {{ t('crm.orderSign.confirmSign') }}
          </el-button>
          <el-button
            v-if="scope.row.signStatus === 1"
            v-hasPermi="['crm:order-sign:update']"
            link
            type="danger"
            @click="handleRejectSign(scope.row)"
          >
            {{ t('crm.orderSign.reject') }}
          </el-button>
          <el-button
            v-hasPermi="['crm:order-sign:query']"
            link
            type="primary"
            @click="openDetail(scope.row.id)"
          >
            {{ t('common.detail') }}
          </el-button>
          <el-button
            v-if="scope.row.signStatus === 1"
            v-hasPermi="['crm:order-sign:delete']"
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

  <!-- 签收确认弹窗 -->
  <Dialog v-model="confirmDialogVisible" :title="t('crm.orderSign.confirmDialogTitle')" width="500">
    <el-form ref="confirmFormRef" :model="confirmForm" label-width="100px">
      <el-form-item :label="t('crm.orderSign.signImages')">
        <el-input
          v-model="confirmForm.signImages"
          :placeholder="t('crm.orderSign.signImagesPlaceholder')"
          type="textarea"
          :rows="3"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderSign.signRemark')">
        <el-input
          v-model="confirmForm.signRemark"
          :placeholder="t('crm.orderSign.signRemarkPlaceholder')"
          type="textarea"
          :rows="3"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="confirmDialogVisible = false">
        {{ t('common.cancel') }}
      </el-button>
      <el-button type="primary" @click="submitConfirmSign">
        {{ t('crm.orderSign.confirmSign') }}
      </el-button>
    </template>
  </Dialog>

  <!-- 拒收弹窗 -->
  <Dialog v-model="rejectDialogVisible" :title="t('crm.orderSign.rejectDialogTitle')" width="500">
    <el-form ref="rejectFormRef" :model="rejectForm" label-width="100px">
      <el-form-item :label="t('crm.orderSign.rejectReason')" prop="signRemark">
        <el-input
          v-model="rejectForm.signRemark"
          :placeholder="t('crm.orderSign.rejectReasonPlaceholder')"
          type="textarea"
          :rows="3"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="rejectDialogVisible = false">
        {{ t('common.cancel') }}
      </el-button>
      <el-button type="danger" @click="submitRejectSign">
        {{ t('crm.orderSign.confirmReject') }}
      </el-button>
    </template>
  </Dialog>

  <!-- 详情弹窗 -->
  <Dialog v-model="detailDialogVisible" :title="t('crm.orderSign.detailTitle')" width="600">
    <el-descriptions :column="2" border>
      <el-descriptions-item :label="t('crm.orderSign.orderNo')">
        {{ detailData.orderNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderSign.outboundNo')">
        {{ detailData.outboundNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderSign.logisticsNo')">
        {{ detailData.logisticsNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderSign.signDate')">
        {{ detailData.signDate }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderSign.contactName')">
        {{ detailData.contactName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderSign.contactMobile')">
        {{ detailData.contactMobile }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderSign.deliveryAddress')" :span="2">
        {{ detailData.deliveryAddress }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderSign.signStatus')">
        <el-tag v-if="detailData.signStatus === 1" type="warning">
          {{ t('crm.orderSign.statusPending') }}
        </el-tag>
        <el-tag v-else-if="detailData.signStatus === 2" type="success">
          {{ t('crm.orderSign.statusSigned') }}
        </el-tag>
        <el-tag v-else-if="detailData.signStatus === 3" type="danger">
          {{ t('crm.orderSign.statusRejected') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderSign.signUserName')">
        {{ detailData.signUserName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderSign.signTime')" :span="2">
        {{ detailData.signTime }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderSign.signImages')" :span="2">
        {{ detailData.signImages }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderSign.signRemark')" :span="2">
        {{ detailData.signRemark }}
      </el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button @click="detailDialogVisible = false">
        {{ t('common.close') }}
      </el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime'
import * as OrderSignApi from '@/api/crm/order/sign'

defineOptions({ name: 'CrmOrderSign' })

const message = useMessage()
const { t, mergeLocaleMessage } = useI18n()

// 确保日语环境下订单签收页的多语言文案可用
mergeLocaleMessage('ja', {
  crm: {
    orderSign: {
      orderNo: '注文番号',
      orderNoPlaceholder: '注文番号を入力してください',
      logisticsNo: '配送伝票番号',
      logisticsNoPlaceholder: '配送伝票番号を入力してください',
      signStatus: '検収状態',
      signStatusPlaceholder: '検収状態を選択してください',
      statusPending: '未検収',
      statusSigned: '検収済み',
      statusRejected: '検収拒否',
      outboundNo: '出庫番号',
      signDate: '検収日',
      contactName: '連絡先氏名',
      contactMobile: '連絡先電話番号',
      deliveryAddress: '配送先住所',
      signUserName: '検収担当者',
      signTime: '検収時間',
      signRemark: '検収備考',
      signImages: '検収画像',
      signImagesPlaceholder: '検収画像URLを入力してください（複数はカンマ区切り）',
      signRemarkPlaceholder: '検収備考を入力してください',
      confirmSign: '検収を確定',
      reject: '検収拒否',
      confirmDialogTitle: '検収確認',
      rejectDialogTitle: '検収拒否',
      rejectReason: '検収拒否理由',
      rejectReasonPlaceholder: '検収拒否理由を入力してください',
      confirmReject: '検収拒否を確定',
      detailTitle: '検収詳細',
      signSuccess: '検収が正常に完了しました',
      rejectSuccess: '検収拒否が正常に完了しました'
    }
  }
})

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
    message.success(t('crm.orderSign.signSuccess'))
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
    message.success(t('crm.orderSign.rejectSuccess'))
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
