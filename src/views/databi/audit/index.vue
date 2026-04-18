<template>
  <!-- 搜索工作栏 -->
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="操作人" prop="userNickname">
        <el-input
          v-model="queryParams.userNickname"
          placeholder="请输入操作人"
          clearable
          class="!w-200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="资源类型" prop="resourceType">
        <el-select
          v-model="queryParams.resourceType"
          placeholder="请选择资源类型"
          clearable
          class="!w-200px"
        >
          <el-option label="数据源" value="datasource" />
          <el-option label="数据集" value="dataset" />
          <el-option label="图表" value="chart" />
          <el-option label="仪表盘" value="dashboard" />
          <el-option label="大屏" value="screen" />
          <el-option label="模板" value="template" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作" prop="action">
        <el-select
          v-model="queryParams.action"
          placeholder="请选择操作"
          clearable
          class="!w-200px"
        >
          <el-option label="创建" value="create" />
          <el-option label="修改" value="update" />
          <el-option label="删除" value="delete" />
          <el-option label="发布" value="publish" />
          <el-option label="分享" value="share" />
          <el-option label="导出" value="export" />
          <el-option label="查询" value="query" />
        </el-select>
      </el-form-item>
      <el-form-item label="时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          type="daterange"
          value-format="YYYY-MM-DD HH:mm:ss"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" /> 搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" /> 重置
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          v-hasPermi="['databi:audit:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column type="expand">
        <template #default="scope">
          <pre class="text-12px p-10px bg-gray-50">{{ JSON.stringify(scope.row.detail, null, 2) }}</pre>
        </template>
      </el-table-column>
      <el-table-column label="操作人" align="center" prop="userNickname" width="120" />
      <el-table-column label="资源类型" align="center" prop="resourceType" width="110" />
      <el-table-column
        label="资源名称"
        align="center"
        prop="resourceName"
        min-width="150"
        show-overflow-tooltip
      />
      <el-table-column label="操作" align="center" prop="action" width="100">
        <template #default="scope">
          <el-tag size="small">{{ scope.row.action }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="IP" align="center" prop="ip" width="140" />
      <el-table-column
        label="操作时间"
        align="center"
        prop="createTime"
        width="180"
        :formatter="dateFormatter"
      />
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import { AuditApi } from '@/api/databi/audit'

defineOptions({ name: 'DatabiAudit' })

const message = useMessage()
const loading = ref(false)
const list = ref<any[]>([])
const total = ref(0)
const queryFormRef = ref()

const queryParams = reactive({
  pageNo: 1,
  pageSize: 20,
  userNickname: '',
  resourceType: undefined as string | undefined,
  action: undefined as string | undefined,
  createTime: [] as string[]
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await AuditApi.getAuditLogPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    await message.exportConfirm()
    await AuditApi.exportAuditLog(queryParams)
    message.success('导出成功')
  } catch {}
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
