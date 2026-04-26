<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item label="名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入数据源名称" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="类型" prop="type">
        <el-select v-model="queryParams.type" placeholder="请选择类型" clearable class="!w-240px">
          <el-option label="MySQL" :value="0" />
          <el-option label="PostgreSQL" :value="1" />
          <el-option label="Oracle" :value="2" />
          <el-option label="ClickHouse" :value="3" />
          <el-option label="SQLServer" :value="4" />
          <el-option label="DM" :value="5" />
          <el-option label="Doris" :value="6" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-240px">
          <el-option label="启用" :value="0" />
          <el-option label="禁用" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['ai:aq-datasource:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" style="width: 100%">
      <el-table-column label="编号" align="center" prop="id" width="80" />
      <el-table-column label="名称" align="center" prop="name" min-width="130" />
      <el-table-column label="类型" align="center" prop="type" width="120">
        <template #default="scope">
          <el-tag>{{ typeLabels[scope.row.type] || '未知' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="主机" align="center" prop="host" min-width="140" show-overflow-tooltip />
      <el-table-column label="端口" align="center" prop="port" width="80" />
      <el-table-column label="数据库" align="center" prop="dbName" min-width="120" show-overflow-tooltip />
      <el-table-column label="状态" align="center" prop="status" width="80">
        <template #default="scope">
          <el-tag :type="scope.row.status === 0 ? 'success' : 'danger'">
            {{ scope.row.status === 0 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" :formatter="dateFormatter" />
      <el-table-column label="操作" align="center" width="350" fixed="right">
        <template #default="scope">
          <div style="white-space: nowrap">
            <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['ai:aq-datasource:update']">编辑</el-button>
            <el-button link type="primary" @click="handleManageSchema(scope.row)" v-hasPermi="['ai:aq-datasource:update']">表管理</el-button>
            <el-button link type="primary" @click="openAccessControl(scope.row.id)" v-hasPermi="['ai:aq-datasource:update']">访问控制</el-button>
            <el-button link type="primary" @click="handleSyncSchema(scope.row)" v-hasPermi="['ai:aq-datasource:update']">同步</el-button>
            <el-button link type="primary" @click="handleTestConnection(scope.row)" v-hasPermi="['ai:aq-datasource:query']">测试</el-button>
            <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['ai:aq-datasource:delete']">删除</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <DatasourceForm ref="formRef" @success="getList" />
  <!-- 表结构管理弹窗 -->
  <SchemaManager ref="schemaManagerRef" />
  <!-- 访问控制弹窗 -->
  <AccessControlDialog ref="accessControlRef" />
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import { AqDatasourceApi } from '@/api/aiquotient/datasource'
import DatasourceForm from './DatasourceForm.vue'
import SchemaManager from './SchemaManager.vue'
import AccessControlDialog from './AccessControlDialog.vue'

defineOptions({ name: 'AqDatasource' })

const message = useMessage()
const loading = ref(true)
const total = ref(0)
const list = ref([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  type: undefined,
  status: undefined
})
const queryFormRef = ref()
const typeLabels: Record<number, string> = {
  0: 'MySQL', 1: 'PostgreSQL', 2: 'Oracle', 3: 'ClickHouse',
  4: 'SQLServer', 5: 'DM', 6: 'Doris'
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await AqDatasourceApi.getDatasourcePage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

const formRef = ref()
const schemaManagerRef = ref()
const accessControlRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleManageSchema = (row: any) => {
  schemaManagerRef.value.open(row.id)
}

const openAccessControl = (id: number) => {
  accessControlRef.value.open(id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await AqDatasourceApi.deleteDatasource(id)
    message.success('删除成功')
    await getList()
  } catch {}
}

const handleSyncSchema = async (row: any) => {
  try {
    await message.confirm('确认同步该数据源的表结构？')
    await AqDatasourceApi.syncSchema(row.id)
    message.success('同步成功')
  } catch {}
}

const handleTestConnection = async (row: any) => {
  try {
    await AqDatasourceApi.testConnection(row.id)
    message.success('连接成功')
  } catch {}
}

onMounted(() => {
  getList()
})
</script>
