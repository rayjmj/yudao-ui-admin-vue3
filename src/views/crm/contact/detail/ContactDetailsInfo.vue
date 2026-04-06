<template>
  <ContentWrap>
    <el-collapse v-model="activeNames">
      <el-collapse-item name="basicInfo">
        <template #title>
          <span class="text-base font-bold">{{ t('crm.contact.detail.basicInfoTitle') }}</span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.contact.name')">
            {{ contact.name }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.name')">
            {{ contact.customerName }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.mobile')">
            {{ contact.mobile }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.telephone')">
            {{ contact.telephone }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.email')">
            {{ contact.email }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.qq')">{{ contact.qq }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.wechat')">
            {{ contact.wechat }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.address')">
            {{ contact.areaName }} {{ contact.detailAddress }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.contact.position')">
            {{ contact.post }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.contact.parentName')">
            {{ contact.parentName }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.contact.master')">
            <dict-tag :type="DICT_TYPE.INFRA_BOOLEAN_STRING" :value="contact.master" />
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.contact.sex')">
            <dict-tag :type="DICT_TYPE.SYSTEM_USER_SEX" :value="contact.sex" />
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.customer.nextContactTime')">
            {{ formatDate(contact.contactNextTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.business.remark')">
            {{ contact.remark }}
          </el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
      <el-collapse-item name="systemInfo">
        <template #title>
          <span class="text-base font-bold">{{ t('crm.contact.detail.systemInfoTitle') }}</span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.contact.detail.ownerUserName')">
            {{ contact.ownerUserName }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.contact.detail.lastFollowUpContent')">
            {{ contact.contactLastContent }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.contact.detail.lastFollowUpTime')">
            {{ formatDate(contact.contactLastTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="">&nbsp;</el-descriptions-item>
          <el-descriptions-item :label="t('crm.contact.detail.creatorName')">
            {{ contact.creatorName }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.contact.detail.createTime')">
            {{ formatDate(contact.createTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.contact.detail.updateTime')">
            {{ formatDate(contact.updateTime) }}
          </el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
    </el-collapse>
  </ContentWrap>
</template>
<script setup lang="ts">
import * as ContactApi from '@/api/crm/contact'
import { DICT_TYPE } from '@/utils/dict'
import { formatDate } from '@/utils/formatTime'

const { contact } = defineProps<{
  contact: ContactApi.ContactVO
}>()

const { t } = useI18n()

// 展示的折叠面板
const activeNames = ref(['basicInfo', 'systemInfo'])
</script>
