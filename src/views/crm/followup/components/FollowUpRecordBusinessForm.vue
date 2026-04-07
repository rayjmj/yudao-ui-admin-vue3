<template>
  <el-table :data="formData" :show-overflow-tooltip="true" :stripe="true" height="120" table-layout="auto">
    <el-table-column :label="t('crm.ui.backlog.components.contractAuditList.lbl92481d')" fixed="left" align="center" prop="name" />
    <el-table-column
      :label="t('crm.ui.business.components.businessList.lbl48ff35')"
      align="center"
      prop="totalPrice"
      :formatter="erpPriceTableColumnFormatter" />
    <el-table-column :label="t('crm.ui.backlog.components.contractAuditList.lbld410f4')" align="center" prop="customerName" />
    <el-table-column :label="t('crm.ui.business.components.businessList.lblacee66')" align="center" prop="statusTypeName" />
    <el-table-column :label="t('crm.ui.business.businessUpdateStatus.lbl0f9a46')" align="center" prop="statusName" />
    <el-table-column align="center" fixed="right" :label="t('common.operate')" min-width="80">
      <template #default="{ $index }">
        <el-button link type="danger" @click="handleDelete($index)"> {{ t('crm.ui.followup.components.followUpRecordBusiness.lbl2c005e') }}</el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script lang="ts" setup>
import { erpPriceTableColumnFormatter } from '@/utils'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


const props = defineProps<{
  businesses: undefined
}>()
const formData = ref([])

/** 初始化商机列表 */
watch(
  () => props.businesses,
  async (val) => {
    formData.value = val
  },
  { immediate: true }
)

/** 删除按钮操作 */
const handleDelete = (index: number) => {
  formData.value.splice(index, 1)
}
</script>
