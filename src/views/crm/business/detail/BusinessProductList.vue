<template>
  <ContentWrap>
    <el-table :data="business.products" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column
        align="center"
        :label="t('crm.ui.business.components.businessProduct.lblac7995')"
        fixed="left"
        prop="productName"
        min-width="160"
      >
        <template #default="scope">
          {{ scope.row.productName }}
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.business.detail.businessProductList.lbl13c998')" align="center" prop="productNo" min-width="120" />
      <el-table-column align="center" :label="t('crm.ui.business.detail.businessProductList.lblf4b9b2')" prop="productUnit" min-width="160">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.CRM_PRODUCT_UNIT" :value="row.productUnit" />
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.ui.business.detail.businessProductList.lbl1a0368')"
        align="center"
        prop="productPrice"
        min-width="140"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column
        :label="t('crm.ui.business.detail.businessProductList.lbld7897d')"
        align="center"
        prop="businessPrice"
        min-width="140"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column
        align="center"
        :label="t('crm.ui.business.components.businessProduct.lbl893190')"
        prop="count"
        min-width="100px"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column
        :label="t('crm.ui.business.detail.businessProductList.lbl6cf4a7')"
        align="center"
        prop="totalPrice"
        min-width="140"
        :formatter="erpPriceTableColumnFormatter"
      />
    </el-table>
    <el-row class="mt-10px" justify="end">
      <el-col :span="3"> 整单折扣：{{ erpPriceInputFormatter(business.discountPercent) }}% </el-col>
      <el-col :span="4">
        产品总金额：{{ erpPriceInputFormatter(business.totalProductPrice) }} 元
      </el-col>
    </el-row>
  </ContentWrap>
</template>
<script setup lang="ts">
import * as BusinessApi from '@/api/crm/business'
import { erpPriceInputFormatter, erpPriceTableColumnFormatter } from '@/utils'
import { DICT_TYPE } from '@/utils/dict'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


const { business } = defineProps<{
  business: BusinessApi.BusinessVO
}>()
</script>
