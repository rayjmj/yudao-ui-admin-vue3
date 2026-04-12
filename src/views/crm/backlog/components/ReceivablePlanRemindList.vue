<!-- 待回款提醒 -->
<template>
  <ContentWrap>
    <div class="pb-5 text-xl">待回款提醒</div>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item :label="t('crm.ui.backlog.components.contractAuditList.heTongZhuangTai')" prop="remindType">
        <el-select
          v-model="queryParams.remindType"
          class="!w-240px"
          :placeholder="t('common.status')"
          @change="handleQuery"
        >
          <el-option
            v-for="(option, index) in RECEIVABLE_REMIND_TYPE"
            :label="option.label"
            :value="option.value"
            :key="index"
          />
        </el-select>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column align="center" fixed="left" :label="t('crm.ui.backlog.components.contractAuditList.keHuMingCheng')" prop="customerName" min-width="150">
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
      <el-table-column align="center" :label="t('crm.ui.backlog.components.contractAuditList.heTongBianHao')" prop="contractNo" min-width="200px" />
      <el-table-column align="center" :label="t('crm.ui.backlog.components.receivablePlanRemindList.qiShu')" prop="period">
        <template #default="scope">
          <el-link :underline="false" type="primary" @click="openDetail(scope.row.id)">
            {{ scope.row.period }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        :label="t('crm.ui.backlog.components.receivablePlanRemindList.jiHuaHuiKuanJinEYuan')"
        prop="price"
        width="160"
        :formatter="erpPriceTableColumnFormatter" />
      <el-table-column
        :formatter="dateFormatter2"
        align="center"
        :label="t('crm.ui.backlog.components.receivablePlanRemindList.jiHuaHuiKuanRiQi')"
        prop="returnTime"
        width="180px" />
      <el-table-column align="center" :label="t('crm.ui.backlog.components.receivablePlanRemindList.tiQianJiTianTiXing')" prop="remindDays" min-width="150" />
      <el-table-column
        align="center"
        :label="t('crm.ui.backlog.components.receivablePlanRemindList.tiXingRiQi')"
        prop="remindTime"
        width="180px"
        :formatter="dateFormatter2" />
      <el-table-column align="center" :label="t('crm.ui.backlog.components.receivableAuditList.huiKuanFangShi')" prop="returnType" min-width="130px">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.CRM_RECEIVABLE_RETURN_TYPE" :value="scope.row.returnType" />
        </template>
      </el-table-column>
      <el-table-column align="center" :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark" />
      <el-table-column :label="t('crm.ui.backlog.components.clueFollowList.fuZeRen')" prop="ownerUserName" min-width="120" />
      <el-table-column
        align="center"
        :label="t('crm.ui.backlog.components.receivablePlanRemindList.shiJiHuiKuanJinEYuan')"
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
        :label="t('crm.ui.backlog.components.receivablePlanRemindList.shiJiHuiKuanRiQi')"
        prop="receivable.returnTime"
        width="180px"
        :formatter="dateFormatter2" />
      <el-table-column
        align="center"
        :label="t('crm.ui.backlog.components.receivablePlanRemindList.shiJiHuiKuanJinEYuan')"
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
        :label="t('crm.ui.backlog.components.clueFollowList.gengXinShiJian')"
        prop="updateTime"
        width="180px" />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        :label="t('common.createTime')"
        prop="createTime"
        width="180px" />
      <el-table-column align="center" :label="t('crm.ui.backlog.components.clueFollowList.chuangJianRen')" prop="creatorName" min-width="100px" />
      <el-table-column align="center" fixed="right" :label="t('common.operate')" min-width="180px">
        <template #default="scope">
          <el-button
            v-hasPermi="['crm:receivable:create']"
            link
            type="success"
            @click="openReceivableForm(scope.row)"
            :disabled="!!scope.row.receivableId"
          >
            {{ t('crm.ui.backlog.components.receivablePlanRemindList.chuangJianHuiKuan') }}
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

  <!-- 表单弹窗：添加/修改 -->
  <ReceivableForm ref="receivableFormRef" @success="getList" />
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime'
import * as ReceivablePlanApi from '@/api/crm/receivable/plan'
import { RECEIVABLE_REMIND_TYPE } from './common'
import { erpPriceInputFormatter, erpPriceTableColumnFormatter } from '@/utils'
import ReceivableForm from '@/views/crm/receivable/ReceivableForm.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'ReceivablePlanRemindList' })

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  remindType: 1
})
const queryFormRef = ref() // 搜索的表单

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

/** 创建回款操作 */
const receivableFormRef = ref()
const openReceivableForm = (row: ReceivablePlanApi.ReceivablePlanVO) => {
  receivableFormRef.value.open('create', undefined, row)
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

/** 激活时 */
onActivated(async () => {
  await getList()
})

/** 初始化 **/
onMounted(async () => {
  await getList()
})
</script>
