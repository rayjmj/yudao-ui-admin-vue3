<!-- 合同详情组件 -->
<template>
  <ContentWrap>
    <el-collapse v-model="activeNames">
      <el-collapse-item name="contractInfo">
        <template #title>
          <span class="text-base font-bold">基本信息</span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.lbl41733b')">{{ contract.no }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.lblf277a7')">{{ contract.name }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.lbld410f4')">{{ contract.customerName }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.lbl92481d')">{{ contract.businessName }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.lblc195a6')">
            {{ erpPriceInputFormatter(contract.totalPrice) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.lblaecead')">
            {{ formatDate(contract.orderDate) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.lbl62cf43')">
            {{ formatDate(contract.startTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.lbl71fe63')">
            {{ formatDate(contract.endTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.lbl405e0f')">
            {{ contract.signContactName }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.lbl34c1ac')">
            {{ contract.signUserName }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.lbl1480e3')">
            {{ contract.remark }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.lblba978a')">
            <dict-tag :type="DICT_TYPE.CRM_AUDIT_STATUS" :value="contract.auditStatus" />
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.contract.detail.contractDetailsInfo.lbl82721f')">
            <el-tag v-if="contract.signStatus === 0" type="info">未发起</el-tag>
            <el-tag v-else-if="contract.signStatus === 1" type="warning">签署中</el-tag>
            <el-tag v-else-if="contract.signStatus === 2" type="success">已签署</el-tag>
            <el-tag v-else-if="contract.signStatus === 3" type="danger">已拒签</el-tag>
            <el-tag v-else-if="contract.signStatus === 4" type="info">已撤回</el-tag>
            <span v-else>-</span>
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.contract.detail.contractDetailsInfo.lbl83720d')">
            <el-link
              v-if="contract.signedFileUrl"
              :href="contract.signedFileUrl"
              target="_blank"
              type="primary"
              :underline="false"
            >
              查看签署件
            </el-link>
            <span v-else>-</span>
          </el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
      <el-collapse-item name="systemInfo">
        <template #title>
          <span class="text-base font-bold">系统信息</span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.lbl383f36')">{{ contract.ownerUserName }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.lbl620a2f')">
            {{ formatDate(contract.contactLastTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="">&nbsp;</el-descriptions-item>
          <el-descriptions-item label="">&nbsp;</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.lbld1deae')">{{ contract.creatorName }}</el-descriptions-item>
          <el-descriptions-item :label="t('common.createTime')">
            {{ formatDate(contract.createTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.lblea88c9')">
            {{ formatDate(contract.updateTime) }}
          </el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
    </el-collapse>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as ContractApi from '@/api/crm/contract'
import { formatDate } from '@/utils/formatTime'
import { DICT_TYPE } from '@/utils/dict'
import { erpPriceInputFormatter } from '@/utils'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'ContractDetailsInfo' })
defineProps<{
  contract: ContractApi.ContractVO
}>()

// 展示的折叠面板
const activeNames = ref(['contractInfo', 'systemInfo'])
</script>
