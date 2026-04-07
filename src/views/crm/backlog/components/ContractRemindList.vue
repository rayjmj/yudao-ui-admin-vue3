<!-- 即将到期的合同 -->
<template>
  <ContentWrap>
    <div class="pb-5 text-xl"> 即将到期的合同 </div>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item :label="t('crm.ui.backlog.components.contractRemindList.lblb3babb')" prop="expiryType">
        <el-select
          v-model="queryParams.expiryType"
          class="!w-240px"
          :placeholder="t('common.status')"
          @change="handleQuery"
        >
          <el-option
            v-for="(option, index) in CONTRACT_EXPIRY_TYPE"
            :label="option.label"
            :value="option.value"
            :key="index"
          />
        </el-select>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true" table-layout="auto">
      <el-table-column align="center" fixed="left" :label="t('crm.ui.backlog.components.contractAuditList.lbl41733b')" prop="no" min-width="180" />
      <el-table-column align="center" fixed="left" :label="t('crm.ui.backlog.components.contractAuditList.lblf277a7')" prop="name" min-width="160">
        <template #default="scope">
          <el-link :underline="false" type="primary" @click="openDetail(scope.row.id)">
            {{ scope.row.name }}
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
      <el-table-column align="center" :label="t('crm.ui.backlog.components.contractAuditList.lbl92481d')" prop="businessName" min-width="130">
        <template #default="scope">
          <el-link
            :underline="false"
            type="primary"
            @click="openBusinessDetail(scope.row.businessId)"
          >
            {{ scope.row.businessName }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        :label="t('crm.ui.backlog.components.contractAuditList.lblc195a6')"
        prop="totalPrice"
        width="140"
        :formatter="erpPriceTableColumnFormatter" />
      <el-table-column
        align="center"
        :label="t('crm.ui.backlog.components.contractAuditList.lblaecead')"
        prop="orderDate"
        width="120"
        :formatter="dateFormatter2" />
      <el-table-column
        align="center"
        :label="t('crm.ui.backlog.components.contractAuditList.lbl62cf43')"
        prop="startTime"
        width="120"
        :formatter="dateFormatter2" />
      <el-table-column
        align="center"
        :label="t('crm.ui.backlog.components.contractAuditList.lbl71fe63')"
        prop="endTime"
        width="120"
        :formatter="dateFormatter2" />
      <el-table-column align="center" :label="t('crm.ui.backlog.components.contractAuditList.lbl405e0f')" prop="contactName" min-width="130">
        <template #default="scope">
          <el-link
            :underline="false"
            type="primary"
            @click="openContactDetail(scope.row.signContactId)"
          >
            {{ scope.row.signContactName }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column align="center" :label="t('crm.ui.backlog.components.contractAuditList.lbl34c1ac')" prop="signUserName" min-width="130" />
      <el-table-column align="center" :label="t('crm.ui.backlog.components.clueFollowList.lbl1480e3')" prop="remark" min-width="200" />
      <el-table-column
        align="center"
        :label="t('crm.ui.backlog.components.contractAuditList.lbl50e995')"
        prop="totalReceivablePrice"
        width="140"
        :formatter="erpPriceTableColumnFormatter" />
      <el-table-column
        align="center"
        :label="t('crm.ui.backlog.components.contractAuditList.lbl6a6dc1')"
        prop="totalReceivablePrice"
        width="140"
        :formatter="erpPriceTableColumnFormatter">
        <template #default="scope">
          {{ erpPriceInputFormatter(scope.row.totalPrice - scope.row.totalReceivablePrice) }}
        </template>
      </el-table-column>
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        :label="t('crm.ui.backlog.components.clueFollowList.lbl620a2f')"
        prop="contactLastTime"
        width="180px" />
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
      <el-table-column align="center" fixed="right" :label="t('crm.ui.backlog.components.contractAuditList.lblba978a')" prop="auditStatus" min-width="120">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.CRM_AUDIT_STATUS" :value="scope.row.auditStatus" />
        </template>
      </el-table-column>
      <el-table-column fixed="right" :label="t('common.operate')" min-width="90">
        <template #default="scope">
          <el-button
            link
            v-hasPermi="['crm:contract:update']"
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
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>
</template>

<script setup lang="ts" name="EndContract">
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime'
import * as ContractApi from '@/api/crm/contract'
import { fenToYuanFormat } from '@/utils/formatter'
import { DICT_TYPE } from '@/utils/dict'
import { CONTRACT_EXPIRY_TYPE } from './common'
import { erpPriceInputFormatter, erpPriceTableColumnFormatter } from '@/utils'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  sceneType: '1', // 自己负责的
  expiryType: 1
})
const queryFormRef = ref() // 搜索的表单

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ContractApi.getContractPage(queryParams)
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
const handleProcessDetail = (row: ContractApi.ContractVO) => {
  push({ name: 'BpmProcessInstanceDetail', query: { id: row.processInstanceId } })
}

/** 打开合同详情 */
const { push } = useRouter()
const openDetail = (id: number) => {
  push({ name: 'CrmContractDetail', params: { id } })
}

/** 打开客户详情 */
const openCustomerDetail = (id: number) => {
  push({ name: 'CrmCustomerDetail', params: { id } })
}

/** 打开联系人详情 */
const openContactDetail = (id: number) => {
  push({ name: 'CrmContactDetail', params: { id } })
}

/** 打开商机详情 */
const openBusinessDetail = (id: number) => {
  push({ name: 'CrmBusinessDetail', params: { id } })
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
