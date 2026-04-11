<template>
  <ContentWrap>
    <el-collapse v-model="activeNames" class="">
      <el-collapse-item name="basicInfo">
        <template #title>
          <span class="text-base font-bold">基本信息</span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.xianSuoMingCheng')">
            {{ clue.name }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.customerFollowList.keHuLaiYuan')">
            <dict-tag :type="DICT_TYPE.CRM_CUSTOMER_SOURCE" :value="clue.source" />
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.shouJi')">{{ clue.mobile }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.dianHua')">{{ clue.telephone }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.youXiang')">{{ clue.email }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.diZhi')">
            {{ clue.areaName }} {{ clue.detailAddress }}
          </el-descriptions-item>
          <el-descriptions-item label="QQ">{{ clue.qq }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.clue.clue.weiXin')">{{ clue.wechat }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.keHuHangYe')">
            <dict-tag :type="DICT_TYPE.CRM_CUSTOMER_INDUSTRY" :value="clue.industryId" />
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.keHuJiBie')">
            <dict-tag :type="DICT_TYPE.CRM_CUSTOMER_LEVEL" :value="clue.level" />
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.xiaCiLianXiShiJian')">
            {{ formatDate(clue.contactNextTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')">{{ clue.remark }}</el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
      <el-collapse-item name="systemInfo">
        <template #title>
          <span class="text-base font-bold">系统信息</span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.fuZeRen')">{{ clue.ownerUserName }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.zuiHouGenJinJiLu')">
            {{ clue.contactLastContent }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.zuiHouGenJinShiJian')">
            {{ formatDate(clue.contactLastTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="">&nbsp;</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.chuangJianRen')">{{ clue.creatorName }}</el-descriptions-item>
          <el-descriptions-item :label="t('common.createTime')">
            {{ formatDate(clue.createTime) }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.gengXinShiJian')">
            {{ formatDate(clue.updateTime) }}
          </el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
    </el-collapse>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as ClueApi from '@/api/crm/clue'
import { DICT_TYPE } from '@/utils/dict'
import { formatDate } from '@/utils/formatTime'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'CrmClueDetailsInfo' })
const { clue } = defineProps<{
  clue: ClueApi.ClueVO // 线索明细
}>()

const activeNames = ref(['basicInfo', 'systemInfo']) // 展示的折叠面板
</script>
<style lang="scss" scoped></style>
