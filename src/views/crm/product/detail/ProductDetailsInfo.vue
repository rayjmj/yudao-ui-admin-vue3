<template>
  <ContentWrap>
    <el-collapse v-model="activeNames">
      <el-collapse-item name="basicInfo">
        <template #title>
          <span class="text-base font-bold">基本信息</span>
        </template>
        <el-descriptions :column="4">
          <el-descriptions-item :label="t('crm.ui.business.components.businessProduct.lblac7995')">{{ product.name }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.product.product.lblf986bd')">{{ product.no }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.product.product.lbl2d28a1')">
            {{ erpPriceInputFormatter(product.price) }} 元
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.product.product.lbl7006cd')">{{ product.description }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.product.product.lblf01571')">{{ product.categoryName }}</el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.product.detail.productDetailsInfo.lbl6ad32e')">
            <dict-tag :type="DICT_TYPE.CRM_PRODUCT_STATUS" :value="product.status" />
          </el-descriptions-item>
          <el-descriptions-item :label="t('crm.ui.business.components.businessProduct.lblc8c712')">
            <dict-tag :type="DICT_TYPE.CRM_PRODUCT_UNIT" :value="product.unit" />
          </el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
    </el-collapse>
  </ContentWrap>
</template>
<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import * as ProductApi from '@/api/crm/product'
import { erpPriceInputFormatter } from '@/utils'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


const { product } = defineProps<{
  product: ProductApi.ProductVO
}>()

// 展示的折叠面板
const activeNames = ref(['basicInfo'])
</script>
