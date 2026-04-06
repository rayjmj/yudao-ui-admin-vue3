<template>
  <ContentWrap>
    <el-tabs v-model="activeTab">
      <el-tab-pane :label="t('hr.salary.tabStructure')" name="structure" />
      <el-tab-pane :label="t('hr.salary.tabInsurance')" name="insurance" />
      <el-tab-pane :label="t('hr.salary.tabEmployeeSalary')" name="employeeSalary" />
      <el-tab-pane :label="t('hr.salary.tabRecord')" name="record" />
    </el-tabs>
  </ContentWrap>
  <StructureIndex v-if="activeTab === 'structure'" />
  <InsuranceIndex v-if="activeTab === 'insurance'" />
  <EmployeeSalaryIndex v-if="activeTab === 'employeeSalary'" />
  <RecordIndex v-if="activeTab === 'record'" />
</template>

<script setup lang="ts">
import StructureIndex from './structure/index.vue'
import InsuranceIndex from './insurance/index.vue'
import EmployeeSalaryIndex from './employeeSalary/index.vue'
import RecordIndex from './record/index.vue'

defineOptions({ name: 'SystemHrSalary' })
const { t } = useI18n()
const activeTab = ref('structure')
</script>
