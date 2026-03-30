<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item label="名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入名称" clearable @keyup.enter="handleQuery" class="!w-200px" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-150px">
          <el-option label="启用" :value="0" />
          <el-option label="停用" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:accounting-dimension:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增维度
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" @row-click="handleRowClick"
      highlight-current-row style="cursor: pointer">
      <el-table-column label="维度名称" prop="name" min-width="160" />
      <el-table-column label="维度编码" prop="code" width="140" />
      <el-table-column label="状态" align="center" prop="status" width="80">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" size="small">启用</el-tag>
          <el-tag v-else type="danger" size="small">停用</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" fixed="right" width="150">
        <template #default="scope">
          <el-button link type="primary" @click.stop="openForm('update', scope.row.id)"
            v-hasPermi="['erp:accounting-dimension:update']">编辑</el-button>
          <el-button link type="danger" @click.stop="handleDelete(scope.row.id)"
            v-hasPermi="['erp:accounting-dimension:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <!-- 维度值 -->
  <ContentWrap v-if="currentDimension" title="维度值管理">
    <template #header>
      <div class="flex items-center justify-between w-full">
        <span>{{ currentDimension.name }} - 维度值</span>
        <el-button type="primary" plain size="small" @click="openValueForm('create')"
          v-hasPermi="['erp:accounting-dimension:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增值
        </el-button>
      </div>
    </template>
    <el-table v-loading="valueLoading" :data="valueList" :stripe="true">
      <el-table-column label="值名称" prop="value" min-width="160" />
      <el-table-column label="值编码" prop="code" width="140" />
      <el-table-column label="状态" align="center" prop="status" width="80">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" size="small">启用</el-tag>
          <el-tag v-else type="danger" size="small">停用</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" fixed="right" width="150">
        <template #default="scope">
          <el-button link type="primary" @click="openValueForm('update', scope.row)"
            v-hasPermi="['erp:accounting-dimension:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDeleteValue(scope.row.id)"
            v-hasPermi="['erp:accounting-dimension:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="valueTotal" v-model:page="valueQueryParams.pageNo" v-model:limit="valueQueryParams.pageSize" @pagination="getValueList" />
  </ContentWrap>

  <DimensionForm ref="formRef" @success="getList" />
  <DimensionValueForm ref="valueFormRef" @success="getValueList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { AccountingDimensionApi, AccountingDimensionVO, AccountingDimensionValueVO } from '@/api/erp/finance/dimension'
import DimensionForm from './DimensionForm.vue'
import DimensionValueForm from './DimensionValueForm.vue'

defineOptions({ name: 'ErpAccountingDimension' })

const message = useMessage()
const { t } = useI18n()

// ========== 维度列表 ==========
const loading = ref(true)
const list = ref<AccountingDimensionVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, name: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await AccountingDimensionApi.getDimensionPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }

const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await AccountingDimensionApi.deleteDimension(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

// ========== 维度值列表 ==========
const currentDimension = ref<AccountingDimensionVO | null>(null)
const valueLoading = ref(false)
const valueList = ref<AccountingDimensionValueVO[]>([])
const valueTotal = ref(0)
const valueQueryParams = reactive({ pageNo: 1, pageSize: 10 })

const handleRowClick = (row: AccountingDimensionVO) => {
  currentDimension.value = row
  valueQueryParams.pageNo = 1
  getValueList()
}

const getValueList = async () => {
  if (!currentDimension.value) return
  valueLoading.value = true
  try {
    const data = await AccountingDimensionApi.getDimensionValuePage({
      ...valueQueryParams, dimensionId: currentDimension.value.id
    })
    valueList.value = data.list
    valueTotal.value = data.total
  } finally { valueLoading.value = false }
}

const valueFormRef = ref()
const openValueForm = (type: string, row?: any) => {
  valueFormRef.value.open(type, currentDimension.value!.id, row)
}

const handleDeleteValue = async (id: number) => {
  try { await message.delConfirm(); await AccountingDimensionApi.deleteDimensionValue(id); message.success(t('common.delSuccess')); await getValueList() } catch {}
}

onMounted(() => { getList() })
</script>
