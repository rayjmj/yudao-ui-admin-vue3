<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item label="方案名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="考核周期" prop="periodType">
        <el-select v-model="queryParams.periodType" placeholder="请选择" clearable class="!w-200px">
          <el-option label="月度" :value="1" />
          <el-option label="季度" :value="2" />
          <el-option label="半年度" :value="3" />
          <el-option label="年度" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable class="!w-200px">
          <el-option label="草稿" :value="0" />
          <el-option label="启用" :value="1" />
          <el-option label="停用" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:hr-performance:create']">
          <Icon icon="ep:plus" class="mr-5px" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="60" />
      <el-table-column label="方案名称" align="center" prop="name" show-overflow-tooltip />
      <el-table-column label="考核周期" align="center" prop="periodType" width="100">
        <template #default="{ row }">
          <span v-if="row.periodType === 1">月度</span>
          <span v-else-if="row.periodType === 2">季度</span>
          <span v-else-if="row.periodType === 3">半年度</span>
          <span v-else>年度</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">草稿</el-tag>
          <el-tag v-else-if="row.status === 1" type="success">启用</el-tag>
          <el-tag v-else type="danger">停用</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" show-overflow-tooltip />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:hr-performance:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:hr-performance:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <SchemeForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { PerformanceSchemeApi, PerformanceSchemeVO } from '@/api/system/hr/performance'
import SchemeForm from './SchemeForm.vue'

defineOptions({ name: 'SystemHrPerformanceScheme' })

const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<PerformanceSchemeVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, name: undefined, periodType: undefined, status: undefined })

const getList = async () => {
  loading.value = true
  try { const data = await PerformanceSchemeApi.getPage(queryParams); list.value = data.list; total.value = data.total } finally { loading.value = false }
}
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.name = undefined; queryParams.periodType = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await PerformanceSchemeApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
