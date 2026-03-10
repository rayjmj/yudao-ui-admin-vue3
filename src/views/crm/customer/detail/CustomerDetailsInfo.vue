<template>
  <ContentWrap>
    <el-collapse v-model="activeNames" class="">
      <el-collapse-item name="basicInfo">
        <template #title>
          <span class="text-base font-bold">{{ t('crm.customer.detail.basicInfoTitle') }}</span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.customer.name')">
            {{ customer.name }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.source')">
            <dict-tag :type="DICT_TYPE.CRM_CUSTOMER_SOURCE" :value="customer.source" />
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.mobile')">
            {{ customer.mobile }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.telephone')">
            {{ customer.telephone }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.email')">
            {{ customer.email }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.address')">
            {{ customer.areaName }} {{ customer.detailAddress }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.qq')">
            {{ customer.qq }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.wechat')">
            {{ customer.wechat }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.industry')">
            <dict-tag :type="DICT_TYPE.CRM_CUSTOMER_INDUSTRY" :value="customer.industryId" />
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.level')">
            <dict-tag :type="DICT_TYPE.CRM_CUSTOMER_LEVEL" :value="customer.level" />
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.nextContactTime')">
            {{ formatDate(customer.contactNextTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('common.remark')">
            {{ customer.remark }}
          </el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
      <el-collapse-item name="systemInfo">
        <template #title>
          <span class="text-base font-bold">{{ t('crm.customer.detail.systemInfoTitle') }}</span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.customer.ownerUserName')">
            {{ customer.ownerUserName }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.lastFollowUpContent')">
            {{ customer.contactLastContent }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.lastFollowUpTime')">
            {{ formatDate(customer.contactLastTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="">&nbsp;</el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.creatorName')">
            {{ customer.creatorName }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('common.createTime')">
            {{ formatDate(customer.createTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('common.updateTime')">
            {{ formatDate(customer.updateTime) }}
          </el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
    </el-collapse>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as CustomerApi from '@/api/crm/customer'
import { DICT_TYPE } from '@/utils/dict'
import { formatDate } from '@/utils/formatTime'

defineOptions({ name: 'CrmCustomerDetailsInfo' })
const { t } = useI18n()
const { customer } = defineProps<{
  customer: CustomerApi.CustomerVO // 客户明细
}>()

const activeNames = ref(['basicInfo', 'systemInfo']) // 展示的折叠面板
</script>
<style lang="scss" scoped></style>
