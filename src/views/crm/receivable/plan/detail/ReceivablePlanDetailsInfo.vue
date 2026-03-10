<template>
  <ContentWrap>
    <el-collapse v-model="activeNames">
      <el-collapse-item name="basicInfo">
        <template #title>
          <span class="text-base font-bold">
            {{ t('crm.receivablePlan.detail.basicInfoTitle') }}
          </span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.receivablePlan.period')">
            {{ receivablePlan.period }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.receivablePlan.customerName')">
            {{ receivablePlan.customerName }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.receivablePlan.contractNo')">
            {{ receivablePlan.contractNo }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.receivablePlan.planAmount')">
            {{ erpPriceInputFormatter(receivablePlan.price) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.receivablePlan.planReturnTime')">
            {{ formatDate(receivablePlan.returnTime, 'YYYY-MM-DD') }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.receivablePlan.returnType')">
            <dict-tag
              :type="DICT_TYPE.CRM_RECEIVABLE_RETURN_TYPE"
              :value="receivablePlan.returnType"
            />
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.receivablePlan.remindDays')">
            {{ receivablePlan.remindDays }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.receivablePlan.remark')">
            {{ receivablePlan.remark }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.receivablePlan.actualAmount')">
            <el-text v-if="receivablePlan.receivable">
              {{ erpPriceInputFormatter(receivablePlan.receivable.price) }}
            </el-text>
            <el-text v-else>{{ erpPriceInputFormatter(0) }}</el-text>
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.receivablePlan.unreturnedAmount')">
            <el-text v-if="receivablePlan.receivable">
              {{ erpPriceInputFormatter(receivablePlan.price - receivablePlan.receivable.price) }}
            </el-text>
            <el-text v-else>{{ erpPriceInputFormatter(receivablePlan.price) }}</el-text>
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.receivablePlan.actualReturnTime')">
            {{ formatDate(receivablePlan.receivable?.returnTime, 'YYYY-MM-DD') }}
          </el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
      <el-collapse-item name="systemInfo">
        <template #title>
          <span class="text-base font-bold">
            {{ t('crm.receivablePlan.detail.systemInfoTitle') }}
          </span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.receivablePlan.ownerUserName')">
            {{ receivablePlan.ownerUserName }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.receivablePlan.creatorName')">
            {{ receivablePlan.creatorName }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.receivablePlan.createTime')">
            {{ formatDate(receivablePlan.createTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.receivablePlan.updateTime')">
            {{ formatDate(receivablePlan.updateTime) }}
          </el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
    </el-collapse>
  </ContentWrap>
</template>
<script setup lang="ts">
import * as ReceivablePlanApi from '@/api/crm/receivable/plan'
import { DICT_TYPE } from '@/utils/dict'
import { formatDate } from '@/utils/formatTime'
import { erpPriceInputFormatter } from '@/utils'

const { t } = useI18n()

const { receivablePlan } = defineProps<{
  receivablePlan: ReceivablePlanApi.ReceivablePlanVO
}>()

// 展示的折叠面板
const activeNames = ref(['basicInfo', 'systemInfo'])
</script>
