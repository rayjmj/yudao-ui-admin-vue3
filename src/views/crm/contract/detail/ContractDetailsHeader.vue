<!-- 合同详情头部组件-->
<template>
  <div>
    <div class="flex items-start justify-between">
      <div>
        <el-col>
          <el-row>
            <span class="text-xl font-bold">{{ contract.name }}</span>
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
      <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.keHuMingCheng')">
        {{ contract.customerName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.heTongJinEYuan')">
        {{ erpPriceInputFormatter(contract.totalPrice) }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.ui.backlog.components.contractAuditList.xiaDanShiJian')">
        {{ formatDate(contract.orderDate) }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.ui.contract.detail.contractDetailsHeader.huiKuanJinEYuan')">
        {{ erpPriceInputFormatter(contract.totalReceivablePrice) }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.ui.backlog.components.clueFollowList.fuZeRen')">
        {{ contract.ownerUserName }}
      </el-descriptions-item>
    </el-descriptions>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as ContractApi from '@/api/crm/contract'
import { formatDate } from '@/utils/formatTime'
import { erpPriceInputFormatter } from '@/utils'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'ContractDetailsHeader' })
defineProps<{ contract: ContractApi.ContractVO }>()
</script>
