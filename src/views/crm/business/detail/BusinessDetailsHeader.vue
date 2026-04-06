<template>
  <div>
    <div class="flex items-start justify-between">
      <div>
        <el-col>
          <el-row>
            <span class="text-xl font-bold">{{ business.name }}</span>
          </el-row>
        </el-col>
      </div>
      <div>
        <!-- 右上：按钮 -->
        <slot></slot>
      </div>
    </div>
  </div>
  <ContentWrap class="mt-10px">
    <el-descriptions :column="5" direction="vertical">
      <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.lbld410f4')">{{ business.customerName }}</el-descriptions-item>
      <el-descriptions-item :label="t('crm.ui.business.detail.businessDetailsHeader.lble0c1c5')">
        {{ erpPriceInputFormatter(business.totalPrice) }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.ui.business.components.businessList.lblacee66')">{{ business.statusTypeName }}</el-descriptions-item>
      <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.lbl383f36')">{{ business.ownerUserName }}</el-descriptions-item>
      <el-descriptions-item :label="t('common.createTime')">
        {{ formatDate(business.createTime) }}
      </el-descriptions-item>
    </el-descriptions>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as BusinessApi from '@/api/crm/business'
import { formatDate } from '@/utils/formatTime'
import { erpPriceInputFormatter } from '@/utils'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


const { business } = defineProps<{ business: BusinessApi.BusinessVO }>()
</script>
