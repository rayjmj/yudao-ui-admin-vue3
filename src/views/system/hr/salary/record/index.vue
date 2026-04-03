<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item label="薪资月份" prop="salaryMonth">
        <el-input v-model="queryParams.salaryMonth" placeholder="如：2026-03" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="部门" prop="deptId">
        <el-tree-select
          v-model="queryParams.deptId"
          :data="deptList"
          :props="defaultProps"
          check-strictly
          node-key="id"
          placeholder="请选择部门"
          clearable
          class="!w-200px"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable class="!w-200px">
          <el-option label="计算中" :value="0" />
          <el-option label="待审核" :value="1" />
          <el-option label="已审核" :value="2" />
          <el-option label="已发放" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:hr-salary:create']">
          <Icon icon="ep:plus" class="mr-5px" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="60" />
      <el-table-column label="薪资月份" align="center" prop="salaryMonth" width="100" />
      <el-table-column label="应发人数" align="right" prop="totalEmployees" width="90" />
      <el-table-column label="应发合计" align="right" prop="totalGross" width="110">
        <template #default="{ row }">
          <span class="text-[var(--el-color-success)] font-bold">{{ row.totalGross?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="扣款合计" align="right" prop="totalDeduction" width="110">
        <template #default="{ row }">{{ row.totalDeduction?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="实发合计" align="right" prop="totalNet" width="110">
        <template #default="{ row }">
          <span class="text-[var(--el-color-warning)] font-bold">{{ row.totalNet?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="单位承担" align="right" prop="totalCompanyCost" width="110">
        <template #default="{ row }">{{ row.totalCompanyCost?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="90">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">计算中</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">待审核</el-tag>
          <el-tag v-else-if="row.status === 2">已审核</el-tag>
          <el-tag v-else type="success">已发放</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:hr-salary:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:hr-salary:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <RecordForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { SalaryRecordApi, SalaryRecordVO } from '@/api/system/hr/salary'
import RecordForm from './RecordForm.vue'
import * as DeptApi from '@/api/system/dept'
import { defaultProps, handleTree } from '@/utils/tree'

defineOptions({ name: 'SystemHrSalaryRecord' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<SalaryRecordVO[]>([])
const deptList = ref<Tree[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, salaryMonth: undefined, deptId: undefined, status: undefined })

const getList = async () => { loading.value = true; try { const data = await SalaryRecordApi.getPage(queryParams); list.value = data.list; total.value = data.total } finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.salaryMonth = undefined; queryParams.deptId = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await SalaryRecordApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(async () => {
  await getList()
  deptList.value = handleTree(await DeptApi.getSimpleDeptList())
})
</script>
