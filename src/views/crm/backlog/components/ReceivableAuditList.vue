<!-- 待审核回款 -->
<template>
  <ContentWrap>
    <div class="pb-5 text-xl"> 待审核回款 </div>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item :label="t('crm.ui.backlog.components.contractAuditList.lblba978a')" prop="auditStatus">
        <el-select
          v-model="queryParams.auditStatus"
          class="!w-240px"
          :placeholder="t('common.status')"
          @change="handleQuery"
        >
          <el-option
            v-for="(option, index) in AUDIT_STATUS"
            :label="option.label"
            :value="option.value"
            :key="index"
          />
        </el-select>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column align="center" fixed="left" :label="t('crm.ui.backlog.components.receivableAuditList.lbl60f8aa')" prop="no" min-width="180">
        <template #default="scope">
          <el-link :underline="false" type="primary" @click="openDetail(scope.row.id)">
            {{ scope.row.no }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column align="center" :label="t('crm.ui.backlog.components.contractAuditList.lbld410f4')" prop="customerName" min-width="120">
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
      <el-table-column align="center" :label="t('crm.ui.backlog.components.contractAuditList.lbl41733b')" prop="contractNo" min-width="180">
        <template #default="scope">
          <el-link
            :underline="false"
            type="primary"
            @click="openContractDetail(scope.row.contractId)"
          >
            {{ scope.row.contract.no }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column
        :formatter="dateFormatter2"
        align="center"
        :label="t('crm.ui.backlog.components.receivableAuditList.lbl25038c')"
        prop="returnTime"
        width="150px" />
      <el-table-column
        align="center"
        :label="t('crm.ui.backlog.components.receivableAuditList.lbld15f78')"
        prop="price"
        width="140"
        :formatter="erpPriceTableColumnFormatter" />
      <el-table-column align="center" :label="t('crm.ui.backlog.components.receivableAuditList.lbl9ca04c')" prop="returnType" min-width="130px">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.CRM_RECEIVABLE_RETURN_TYPE" :value="scope.row.returnType" />
        </template>
      </el-table-column>
      <el-table-column align="center" :label="t('crm.ui.backlog.components.clueFollowList.lbl1480e3')" prop="remark" min-width="200" />
      <el-table-column
        align="center"
        :label="t('crm.ui.backlog.components.contractAuditList.lblc195a6')"
        prop="contract.totalPrice"
        width="140"
        :formatter="erpPriceTableColumnFormatter" />
      <el-table-column align="center" :label="t('crm.ui.backlog.components.clueFollowList.lbl383f36')" prop="ownerUserName" min-width="120" />
      <el-table-column align="center" :label="t('crm.ui.backlog.components.clueFollowList.lbl76c0bf')" prop="ownerUserDeptName" min-width="100px" />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        :label="t('crm.ui.backlog.components.clueFollowList.lblea88c9')"
        prop="updateTime"
        width="180px" />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        :label="t('common.createTime')"
        prop="createTime"
        width="180px" />
      <el-table-column align="center" :label="t('crm.ui.backlog.components.clueFollowList.lbld1deae')" prop="creatorName" min-width="120" />
      <el-table-column align="center" fixed="right" :label="t('crm.ui.backlog.components.receivableAuditList.lbl093124')" prop="auditStatus" min-width="120">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.CRM_AUDIT_STATUS" :value="scope.row.auditStatus" />
        </template>
      </el-table-column>
      <el-table-column align="center" fixed="right" :label="t('common.operate')" min-width="180px">
        <template #default="scope">
          <el-button
            v-hasPermi="['crm:receivable:update']"
            link
            type="primary"
            @click="handleProcessDetail(scope.row)"
          >
            {{ t('crm.ui.backlog.components.contractAuditList.lblb3d372') }}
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
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime'
import * as ReceivableApi from '@/api/crm/receivable'
import { AUDIT_STATUS } from './common'
import { erpPriceTableColumnFormatter } from '@/utils'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'CrmReceivableAuditList' })

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  auditStatus: 10
})
const queryFormRef = ref() // 搜索的表单

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ReceivableApi.getReceivablePage(queryParams)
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

/** 查看审批 */
const handleProcessDetail = (row: ReceivableApi.ReceivableVO) => {
  push({ name: 'BpmProcessInstanceDetail', query: { id: row.processInstanceId } })
}

/** 打开回款详情 */
const { push } = useRouter()
const openDetail = (id: number) => {
  push({ name: 'CrmReceivableDetail', params: { id } })
}

/** 打开客户详情 */
const openCustomerDetail = (id: number) => {
  push({ name: 'CrmCustomerDetail', params: { id } })
}

/** 打开合同详情 */
const openContractDetail = (id: number) => {
  push({ name: 'CrmContractDetail', params: { id } })
}

/** 激活时 */
onActivated(async () => {
  await getList()
})

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
