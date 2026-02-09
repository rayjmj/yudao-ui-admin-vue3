<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="单据编号" prop="recordNo">
        <el-input
          v-model="queryParams.recordNo"
          placeholder="请输入单据编号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="产品名称" prop="productName">
        <el-input
          v-model="queryParams.productName"
          placeholder="请输入产品名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="扫码类型" prop="scanType">
        <el-select
          v-model="queryParams.scanType"
          placeholder="请选择扫码类型"
          clearable
          class="!w-240px"
        >
          <el-option label="入库" :value="1" />
          <el-option label="出库" :value="2" />
          <el-option label="盘点" :value="3" />
          <el-option label="查询" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="recordStatus">
        <el-select
          v-model="queryParams.recordStatus"
          placeholder="请选择状态"
          clearable
          class="!w-240px"
        >
          <el-option label="待确认" :value="1" />
          <el-option label="已确认" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="单据编号" align="center" prop="recordNo" width="160" />
      <el-table-column label="出库渠道" align="center" prop="outboundChannel" width="120" />
      <el-table-column label="扫码日期" align="center" prop="scanDate" width="120" />
      <el-table-column label="品类" align="center" prop="productCategory" width="100" />
      <el-table-column label="商品名称" align="center" prop="productName" width="150" />
      <el-table-column label="商品编码" align="center" prop="productNo" width="120" />
      <el-table-column label="规格型号" align="center" prop="specModel" width="100" />
      <el-table-column label="业务类型" align="center" prop="businessType" width="100" />
      <el-table-column label="扫码类型" align="center" prop="scanType" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.scanType === 1" type="success">入库</el-tag>
          <el-tag v-else-if="scope.row.scanType === 2" type="danger">出库</el-tag>
          <el-tag v-else-if="scope.row.scanType === 3" type="warning">盘点</el-tag>
          <el-tag v-else type="info">查询</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="扫码数量" align="center" prop="scanQuantity" width="100">
        <template #default="scope">
          <span class="text-blue-500 font-bold">{{ scope.row.scanQuantity }}</span>
        </template>
      </el-table-column>
      <el-table-column label="扫码人" align="center" prop="scanUserName" width="100" />
      <el-table-column label="扫码时间" align="center" prop="scanTime" width="170" />
      <el-table-column label="状态" align="center" prop="recordStatus" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.recordStatus === 1">待确认</el-tag>
          <el-tag v-else-if="scope.row.recordStatus === 2" type="success">已确认</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="原单号" align="center" prop="originalNo" width="160" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" />
      <el-table-column label="操作" align="center" fixed="right" width="80">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openDetail(scope.row)"
            v-hasPermi="['crm:scan-record:query']"
          >
            详情
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 详情弹窗 -->
  <el-dialog v-model="detailVisible" title="扫码记录详情" width="700px">
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item label="单据编号">{{ detailData.recordNo }}</el-descriptions-item>
      <el-descriptions-item label="状态">
        <el-tag v-if="detailData.recordStatus === 1">待确认</el-tag>
        <el-tag v-else-if="detailData.recordStatus === 2" type="success">已确认</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="出库渠道">{{ detailData.outboundChannel }}</el-descriptions-item>
      <el-descriptions-item label="扫码日期">{{ detailData.scanDate }}</el-descriptions-item>
      <el-descriptions-item label="品类">{{ detailData.productCategory }}</el-descriptions-item>
      <el-descriptions-item label="商品名称">{{ detailData.productName }}</el-descriptions-item>
      <el-descriptions-item label="商品编码">{{ detailData.productNo }}</el-descriptions-item>
      <el-descriptions-item label="规格型号">{{ detailData.specModel }}</el-descriptions-item>
      <el-descriptions-item label="业务类型">{{ detailData.businessType }}</el-descriptions-item>
      <el-descriptions-item label="扫码类型">
        <el-tag v-if="detailData.scanType === 1" type="success">入库</el-tag>
        <el-tag v-else-if="detailData.scanType === 2" type="danger">出库</el-tag>
        <el-tag v-else-if="detailData.scanType === 3" type="warning">盘点</el-tag>
        <el-tag v-else type="info">查询</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="扫码数量">
        <span class="text-blue-500 font-bold">{{ detailData.scanQuantity }}</span>
      </el-descriptions-item>
      <el-descriptions-item label="扫码人">{{ detailData.scanUserName }}</el-descriptions-item>
      <el-descriptions-item label="扫码时间">{{ detailData.scanTime }}</el-descriptions-item>
      <el-descriptions-item label="扫码位置">{{ detailData.location }}</el-descriptions-item>
      <el-descriptions-item label="原单号">{{ detailData.originalNo }}</el-descriptions-item>
      <el-descriptions-item label="二维码内容" :span="2">{{ detailData.qrCode }}</el-descriptions-item>
      <el-descriptions-item label="已确内容" :span="2">{{ detailData.confirmedContent }}</el-descriptions-item>
      <el-descriptions-item label="备注" :span="2">{{ detailData.remark }}</el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button @click="detailVisible = false">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import * as ScanApi from '@/api/crm/order/scan'

defineOptions({ name: 'CrmScanRecord' })

const loading = ref(false)
const list = ref([])
const total = ref(0)
const queryFormRef = ref()

// 查询参数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  recordNo: undefined,
  productName: undefined,
  scanType: undefined,
  recordStatus: undefined
})

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<ScanApi.ScanRecordVO | null>(null)

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ScanApi.getScanRecordPage(queryParams)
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
  queryFormRef.value?.resetFields()
  handleQuery()
}

/** 查看详情 */
const openDetail = (row: ScanApi.ScanRecordVO) => {
  detailData.value = row
  detailVisible.value = true
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
