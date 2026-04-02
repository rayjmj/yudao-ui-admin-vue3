<template>
  <ContentWrap>
    <el-tabs v-model="activeTab">
      <el-tab-pane label="薪资结构" name="structure" />
      <el-tab-pane label="社保公积金" name="insurance" />
      <el-tab-pane label="员工薪酬" name="employeeSalary" />
      <el-tab-pane label="发薪记录" name="record" />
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
const activeTab = ref('structure')
</script>
