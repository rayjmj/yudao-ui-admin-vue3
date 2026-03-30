<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item label="科目名称" prop="accountName">
        <el-input v-model="queryParams.accountName" placeholder="请输入科目名称" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item label="科目编码" prop="accountCode">
        <el-input v-model="queryParams.accountCode" placeholder="请输入科目编码" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item label="根类型" prop="rootType">
        <el-select v-model="queryParams.rootType" placeholder="全部" clearable class="!w-150px">
          <el-option label="资产" :value="1" />
          <el-option label="负债" :value="2" />
          <el-option label="共同" :value="3" />
          <el-option label="权益" :value="4" />
          <el-option label="成本" :value="5" />
          <el-option label="损益" :value="6" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:chart-of-account:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button type="danger" plain @click="toggleExpandAll">
          <Icon icon="ep:sort" class="mr-5px" /> 展开/折叠
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true"
      row-key="id" :default-expand-all="isExpandAll" v-if="refreshTable">
      <el-table-column label="科目编码" prop="accountCode" width="160" />
      <el-table-column label="科目名称" prop="accountName" min-width="180" />
      <el-table-column label="根类型" align="center" prop="rootType" width="90">
        <template #default="scope">
          <el-tag v-if="scope.row.rootType === 1">资产</el-tag>
          <el-tag v-else-if="scope.row.rootType === 2" type="warning">负债</el-tag>
          <el-tag v-else-if="scope.row.rootType === 3" type="info">共同</el-tag>
          <el-tag v-else-if="scope.row.rootType === 4" type="success">权益</el-tag>
          <el-tag v-else-if="scope.row.rootType === 5" type="danger">成本</el-tag>
          <el-tag v-else-if="scope.row.rootType === 6" type="info">损益</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="余额方向" align="center" prop="balanceDirection" width="90">
        <template #default="scope">
          {{ scope.row.balanceDirection === 1 ? '借' : '贷' }}
        </template>
      </el-table-column>
      <el-table-column label="科目组" align="center" prop="isGroup" width="80">
        <template #default="scope">
          <el-tag :type="scope.row.isGroup ? 'warning' : 'success'" size="small">
            {{ scope.row.isGroup ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="排序" align="center" prop="sort" width="80" />
      <el-table-column label="状态" align="center" prop="status" width="80">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" min-width="120" />
      <el-table-column label="操作" align="center" width="200">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('create', undefined, scope.row.id)"
            v-hasPermi="['erp:chart-of-account:create']">添加子科目</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:chart-of-account:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:chart-of-account:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <ChartOfAccountForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { handleTree } from '@/utils/tree'
import { ChartOfAccountApi, ChartOfAccountVO } from '@/api/erp/finance/chartofaccount'
import ChartOfAccountForm from './ChartOfAccountForm.vue'

defineOptions({ name: 'ErpChartOfAccount' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<ChartOfAccountVO[]>([])
const queryParams = reactive({
  accountName: undefined,
  accountCode: undefined,
  rootType: undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await ChartOfAccountApi.getChartOfAccountList(queryParams)
    list.value = handleTree(data, 'id', 'parentId')
  } finally { loading.value = false }
}

const handleQuery = () => { getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }

const formRef = ref()
const openForm = (type: string, id?: number, parentId?: number) => {
  formRef.value.open(type, id, parentId)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await ChartOfAccountApi.deleteChartOfAccount(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

const isExpandAll = ref(true)
const refreshTable = ref(true)
const toggleExpandAll = async () => {
  refreshTable.value = false
  isExpandAll.value = !isExpandAll.value
  await nextTick()
  refreshTable.value = true
}

onMounted(() => { getList() })
</script>
