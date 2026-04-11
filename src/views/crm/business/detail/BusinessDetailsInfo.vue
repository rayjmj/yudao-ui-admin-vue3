<template>
  <ContentWrap>
    <el-collapse v-model="activeNames">
      <el-collapse-item name="basicInfo">
        <template #title>
          <span class="text-base font-bold">基本信息</span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.ui.business.detail.businessDetailsInfo.shangJiXingMing')">{{ business.name }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.keHuMingCheng')">{{ business.customerName }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.business.detail.businessDetailsHeader.shangJiJinEYuan')">
            {{ erpPriceInputFormatter(business.totalPrice) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.business.business.yuJiChengJiaoRiQi')">
            {{ formatDate(business.dealTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.xiaCiLianXiShiJian')">
            {{ formatDate(business.contactNextTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.business.business.shangJiZhuangTaiZu')">
            {{ business.statusTypeName }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.business.businessUpdateStatus.shangJiJieDuan')">{{ business.statusName }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')">{{ business.remark }}</el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
      <el-collapse-item name="systemInfo">
        <template #title>
          <span class="text-base font-bold">系统信息</span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.fuZeRen')">{{ business.ownerUserName }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.zuiHouGenJinShiJian')">
            {{ formatDate(business.contactLastTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="">&nbsp;</el-descriptions-item>
          <el-descriptions-item label="">&nbsp;</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.chuangJianRen')">{{ business.creatorName }}</el-descriptions-item>
          <el-descriptions-item :label="t('common.createTime')">
            {{ formatDate(business.createTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.gengXinShiJian')">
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
