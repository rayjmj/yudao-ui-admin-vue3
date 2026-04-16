<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="会话编号" prop="chatId">
        <el-input v-model="queryParams.chatId" placeholder="请输入会话编号" clearable class="!w-180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="记录编号" prop="recordId">
        <el-input v-model="queryParams.recordId" placeholder="请输入记录编号" clearable class="!w-180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="操作类型" prop="operation">
        <el-select v-model="queryParams.operation" placeholder="全部" clearable class="!w-180px" @change="handleQuery">
          <el-option v-for="(label, code) in OperationLabels" :key="code" :label="label" :value="Number(code)" />
        </el-select>
      </el-form-item>
      <el-form-item label="错误状态" prop="hasError">
        <el-select v-model="queryParams.hasError" placeholder="全部" clearable class="!w-120px" @change="handleQuery">
          <el-option label="正常" :value="false" />
          <el-option label="错误" :value="true" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="编号" align="center" prop="id" width="80" />
      <el-table-column label="会话ID" align="center" prop="chatId" width="90" />
      <el-table-column label="记录ID" align="center" prop="recordId" width="90" />
      <el-table-column label="操作步骤" align="center" prop="operation" width="140">
        <template #default="scope">
          <el-tag :type="getOperationTagType(scope.row.operation)">
            {{ OperationLabels[scope.row.operation] || '未知' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="本地执行" align="center" prop="isLocal" width="90">
        <template #default="scope">
          <el-tag :type="scope.row.isLocal ? 'info' : ''">
            {{ scope.row.isLocal ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="输入Tokens" align="center" prop="inputTokens" width="110">
        <template #default="scope">
          {{ scope.row.inputTokens ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="输出Tokens" align="center" prop="outputTokens" width="110">
        <template #default="scope">
          {{ scope.row.outputTokens ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="耗时(ms)" align="center" prop="durationMs" width="100">
        <template #default="scope">
          <span :class="{ 'text-red-500': scope.row.durationMs > 10000 }">
            {{ scope.row.durationMs ?? '-' }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="hasError" width="80">
        <template #default="scope">
          <el-tag :type="scope.row.hasError ? 'danger' : 'success'">
            {{ scope.row.hasError ? '错误' : '正常' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="错误信息" align="center" prop="errorMsg" show-overflow-tooltip min-width="150">
        <template #default="scope">
          <span class="text-red-500">{{ scope.row.errorMsg || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="180" :formatter="dateFormatter" />
      <el-table-column label="操作" align="center" width="100" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="handleViewDetail(scope.row)">
            详情
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <!-- 详情弹窗 -->
  <el-dialog v-model="detailVisible" title="审计日志详情" width="750px" destroy-on-close>
    <el-descriptions :column="2" border>
      <el-descriptions-item label="编号">{{ detailData.id }}</el-descriptions-item>
      <el-descriptions-item label="会话ID">{{ detailData.chatId }}</el-descriptions-item>
      <el-descriptions-item label="记录ID">{{ detailData.recordId }}</el-descriptions-item>
      <el-descriptions-item label="操作步骤">
        <el-tag :type="getOperationTagType(detailData.operation)">
          {{ OperationLabels[detailData.operation] || '未知' }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="本地执行">{{ detailData.isLocal ? '是' : '否' }}</el-descriptions-item>
      <el-descriptions-item label="状态">
        <el-tag :type="detailData.hasError ? 'danger' : 'success'">
          {{ detailData.hasError ? '错误' : '正常' }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="输入Tokens">{{ detailData.inputTokens ?? '-' }}</el-descriptions-item>
      <el-descriptions-item label="输出Tokens">{{ detailData.outputTokens ?? '-' }}</el-descriptions-item>
      <el-descriptions-item label="耗时">{{ detailData.durationMs ? detailData.durationMs + ' ms' : '-' }}</el-descriptions-item>
      <el-descriptions-item label="创建时间">{{ formatDate(detailData.createTime) }}</el-descriptions-item>
    </el-descriptions>
    <template v-if="detailData.errorMsg">
      <el-divider content-position="left">错误信息</el-divider>
      <div class="bg-red-50 p-10px rounded text-red-600 text-13px whitespace-pre-wrap">{{ detailData.errorMsg }}</div>
    </template>
    <template v-if="detailData.reasoningContent">
      <el-divider content-position="left">推理内容</el-divider>
      <div class="bg-gray-50 p-10px rounded text-13px max-h-300px overflow-auto whitespace-pre-wrap">{{ detailData.reasoningContent }}</div>
    </template>
    <template v-if="detailData.messages">
      <el-divider content-position="left">消息详情</el-divider>
      <div class="bg-gray-50 p-10px rounded text-13px max-h-400px overflow-auto">
        <pre class="whitespace-pre-wrap break-all">{{ formatMessages(detailData.messages) }}</pre>
      </div>
    </template>
    <template #footer>
      <el-button @click="detailVisible = false">关 闭</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import { formatDate } from '@/utils/formatTime'
import { AqChatLogApi, AqChatLogVO, OperationLabels } from '@/api/aiquotient/chatLog'

defineOptions({ name: 'AqAuditLog' })

const loading = ref(true)
const total = ref(0)
const list = ref<AqChatLogVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  chatId: undefined,
  recordId: undefined,
  operation: undefined,
  hasError: undefined
})
const queryFormRef = ref()

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<any>({})

const getList = async () => {
  loading.value = true
  try {
    const data = await AqChatLogApi.getChatLogPage(queryParams)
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

const handleViewDetail = (row: AqChatLogVO) => {
  detailData.value = row
  detailVisible.value = true
}

/** 根据操作类型返回标签颜色 */
const getOperationTagType = (operation: number) => {
  if (operation <= 5) return 'info'       // 准备阶段
  if (operation === 6) return ''          // 生成 SQL（主要）
  if (operation <= 9) return 'warning'    // 解析/校验阶段
  if (operation === 10) return 'success'  // 执行 SQL
  return 'info'                           // 后续生成
}

/** 格式化 messages JSON */
const formatMessages = (messages: string) => {
  try {
    const parsed = JSON.parse(messages)
    return JSON.stringify(parsed, null, 2)
  } catch {
    return messages
  }
}

onMounted(() => {
  getList()
})
</script>
