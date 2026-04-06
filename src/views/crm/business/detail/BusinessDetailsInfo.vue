<template>
  <ContentWrap>
    <el-collapse v-model="activeNames">
      <el-collapse-item name="basicInfo">
        <template #title>
          <span class="text-base font-bold">基本信息</span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.ui.business.detail.businessDetailsInfo.lbl2d9f4f')">{{ business.name }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.lbld410f4')">{{ business.customerName }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.business.detail.businessDetailsHeader.lble0c1c5')">
            {{ erpPriceInputFormatter(business.totalPrice) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.business.business.lbl6c11ee')">
            {{ formatDate(business.dealTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.lbleb13a1')">
            {{ formatDate(business.contactNextTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.business.business.lbldbd11d')">
            {{ business.statusTypeName }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.business.businessUpdateStatus.lbl0f9a46')">{{ business.statusName }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.lbl1480e3')">{{ business.remark }}</el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
      <el-collapse-item name="systemInfo">
        <template #title>
          <span class="text-base font-bold">系统信息</span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.lbl383f36')">{{ business.ownerUserName }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.lbl620a2f')">
            {{ formatDate(business.contactLastTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="">&nbsp;</el-descriptions-item>
          <el-descriptions-item label="">&nbsp;</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.lbld1deae')">{{ business.creatorName }}</el-descriptions-item>
          <el-descriptions-item :label="t('common.createTime')">
            {{ formatDate(business.createTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.lblea88c9')">
            {{ formatDate(business.updateTime) }}
          </el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
    </el-collapse>
  </ContentWrap>
</template>
<script setup lang="ts">
import * as BusinessApi from '@/api/crm/business'
import { formatDate } from '@/utils/formatTime'
import { erpPriceInputFormatter } from '@/utils'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


const { business } = defineProps<{
  business: BusinessApi.BusinessVO
}>()

// 展示的折叠面板
const activeNames = ref(['basicInfo', 'systemInfo'])
</script>
