<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="会话编号" prop="chatId">
        <el-input v-model="queryParams.chatId" placeholder="请输入会话编号" clearable class="!w-180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="用户编号" prop="userId">
        <el-input v-model="queryParams.userId" placeholder="请输入用户编号" clearable class="!w-180px" @keyup.enter="handleQuery" />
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
      <el-table-column label="用户ID" align="center" prop="userId" width="90" />
      <el-table-column label="问题" align="center" prop="question" show-overflow-tooltip min-width="200" />
      <el-table-column label="生成SQL" align="center" prop="sqlText" show-overflow-tooltip min-width="180">
        <template #default="scope">
          <span class="font-mono text-12px">{{ scope.row.sqlText || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="完成状态" align="center" prop="finished" width="90">
        <template #default="scope">
          <el-tag :type="scope.row.finished ? 'success' : 'warning'">
            {{ scope.row.finished ? '已完成' : '进行中' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="反馈" align="center" prop="feedback" width="80">
        <template #default="scope">
          <Icon v-if="scope.row.feedback === 1" icon="ep:thumb-up" class="text-green-500" />
          <Icon v-else-if="scope.row.feedback === -1" icon="ep:thumb-down" class="text-red-500" />
          <span v-else class="text-gray-400">-</span>
        </template>
      </el-table-column>
      <el-table-column label="错误信息" align="center" prop="errorMsg" show-overflow-tooltip width="150">
        <template #default="scope">
          <span v-if="scope.row.errorMsg" class="text-red-500">{{ scope.row.errorMsg }}</span>
          <span v-else class="text-gray-400">-</span>
        </template>
      </el-table-column>
      <el-table-column label="数据源ID" align="center" prop="datasourceId" width="90" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180" :formatter="dateFormatter" />
      <el-table-column label="操作" align="center" width="200" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="handleViewDetail(scope.row)" v-hasPermi="['ai:aq-chat-record:query']">
            详情
          </el-button>
          <el-button link type="primary" @click="handleViewLogs(scope.row)" v-hasPermi="['ai:aq-audit:query']">
            日志
          </el-button>
          <el-button link type="primary" @click="handleExport(scope.row.id)" v-hasPermi="['ai:aq-chat-record:export']">
            导出
          </el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['ai:aq-chat-record:delete']">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <!-- 详情弹窗 -->
  <el-dialog v-model="detailVisible" title="问答记录详情" width="800px" destroy-on-close>
    <el-descriptions :column="2" border>
      <el-descriptions-item label="编号">{{ detailData.id }}</el-descriptions-item>
      <el-descriptions-item label="会话ID">{{ detailData.chatId }}</el-descriptions-item>
      <el-descriptions-item label="用户ID">{{ detailData.userId }}</el-descriptions-item>
      <el-descriptions-item label="数据源ID">{{ detailData.datasourceId || '-' }}</el-descriptions-item>
      <el-descriptions-item label="完成状态">
        <el-tag :type="detailData.finished ? 'success' : 'warning'">
          {{ detailData.finished ? '已完成' : '进行中' }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="反馈">
        <Icon v-if="detailData.feedback === 1" icon="ep:thumb-up" class="text-green-500" />
        <Icon v-else-if="detailData.feedback === -1" icon="ep:thumb-down" class="text-red-500" />
        <span v-else class="text-gray-400">未评价</span>
      </el-descriptions-item>
    </el-descriptions>

    <el-divider content-position="left">用户问题</el-divider>
    <div class="bg-blue-50 p-12px rounded text-14px">{{ detailData.question }}</div>

    <template v-if="detailData.sqlText">
      <el-divider content-position="left">生成 SQL</el-divider>
      <div class="bg-gray-50 p-12px rounded">
        <pre class="font-mono text-13px whitespace-pre-wrap break-all">{{ detailData.sqlText }}</pre>
      </div>
    </template>

    <template v-if="detailData.sqlData">
      <el-divider content-position="left">查询结果</el-divider>
      <div class="bg-gray-50 p-12px rounded max-h-300px overflow-auto">
        <pre class="font-mono text-12px whitespace-pre-wrap break-all">{{ formatJson(detailData.sqlData) }}</pre>
      </div>
    </template>

    <template v-if="detailData.chartConfig">
      <el-divider content-position="left">图表配置</el-divider>
      <div class="bg-gray-50 p-12px rounded max-h-200px overflow-auto">
        <pre class="font-mono text-12px whitespace-pre-wrap break-all">{{ formatJson(detailData.chartConfig) }}</pre>
      </div>
    </template>

    <template v-if="detailData.analysis">
      <el-divider content-position="left">数据分析</el-divider>
      <div class="bg-gray-50 p-12px rounded text-14px whitespace-pre-wrap">{{ detailData.analysis }}</div>
    </template>

    <template v-if="detailData.predict">
      <el-divider content-position="left">数据预测</el-divider>
      <div class="bg-gray-50 p-12px rounded text-14px whitespace-pre-wrap">{{ detailData.predict }}</div>
    </template>

    <template v-if="detailData.reasoningContent">
      <el-divider content-position="left">推理内容</el-divider>
      <div class="bg-gray-50 p-12px rounded text-13px max-h-300px overflow-auto whitespace-pre-wrap">{{ detailData.reasoningContent }}</div>
    </template>

    <template v-if="detailData.errorMsg">
      <el-divider content-position="left">错误信息</el-divider>
      <div class="bg-red-50 p-12px rounded text-red-600 text-13px whitespace-pre-wrap">{{ detailData.errorMsg }}</div>
    </template>

    <template #footer>
      <el-button @click="detailVisible = false">关 闭</el-button>
    </template>
  </el-dialog>

  <!-- 审计日志弹窗 -->
  <el-dialog v-model="logsVisible" title="NL2SQL 流水线日志" width="900px" destroy-on-close>
    <el-table v-loading="logsLoading" :data="logsList" :stripe="true" max-height="500">
      <el-table-column label="步骤" align="center" prop="operation" width="140">
        <template #default="scope">
          <el-tag :type="getOperationTagType(scope.row.operation)" size="small">
            {{ OperationLabels[scope.row.operation] || '未知' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="本地" align="center" prop="isLocal" width="60">
        <template #default="scope">{{ scope.row.isLocal ? '是' : '否' }}</template>
      </el-table-column>
      <el-table-column label="输入Tokens" align="center" prop="inputTokens" width="100">
        <template #default="scope">{{ scope.row.inputTokens ?? '-' }}</template>
      </el-table-column>
      <el-table-column label="输出Tokens" align="center" prop="outputTokens" width="100">
        <template #default="scope">{{ scope.row.outputTokens ?? '-' }}</template>
      </el-table-column>
      <el-table-column label="耗时(ms)" align="center" prop="durationMs" width="100">
        <template #default="scope">
          <span :class="{ 'text-red-500': scope.row.durationMs > 10000 }">
            {{ scope.row.durationMs ?? '-' }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="hasError" width="70">
        <template #default="scope">
          <el-tag :type="scope.row.hasError ? 'danger' : 'success'" size="small">
            {{ scope.row.hasError ? '错误' : '正常' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="错误信息" align="center" prop="errorMsg" show-overflow-tooltip />
    </el-table>

    <!-- 汇总统计 -->
    <div v-if="logsList.length" class="mt-16px flex gap-24px text-14px text-gray-600">
      <span>总步骤: <b>{{ logsList.length }}</b></span>
      <span>总耗时: <b>{{ totalDuration }} ms</b></span>
      <span>总输入Tokens: <b>{{ totalInputTokens }}</b></span>
      <span>总输出Tokens: <b>{{ totalOutputTokens }}</b></span>
      <span v-if="errorCount" class="text-red-500">错误: <b>{{ errorCount }}</b></span>
    </div>

    <template #footer>
      <el-button @click="logsVisible = false">关 闭</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import { AqChatApi } from '@/api/aiquotient/chat'
import { AqChatLogApi, OperationLabels } from '@/api/aiquotient/chatLog'

defineOptions({ name: 'AqChatRecord' })

const message = useMessage()
const loading = ref(true)
const total = ref(0)
const list = ref([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  chatId: undefined,
  userId: undefined
})
const queryFormRef = ref()

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<any>({})

// 日志弹窗
const logsVisible = ref(false)
const logsLoading = ref(false)
const logsList = ref<any[]>([])

const getList = async () => {
  loading.value = true
  try {
    const data = await AqChatApi.getChatRecordPage(queryParams)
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

/** 查看记录详情 */
const handleViewDetail = (row: any) => {
  detailData.value = row
  detailVisible.value = true
}

/** 查看流水线日志 */
const handleViewLogs = async (row: any) => {
  logsVisible.value = true
  logsLoading.value = true
  try {
    logsList.value = await AqChatLogApi.getChatLogListByRecordId(row.id)
  } finally {
    logsLoading.value = false
  }
}

/** 导出数据 */
const handleExport = async (id: number) => {
  try {
    const data = await AqChatApi.exportRecordData(id)
    // 下载为 JSON 文件
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `chat-record-${id}.json`
    a.click()
    URL.revokeObjectURL(url)
    message.success('导出成功')
  } catch {}
}

/** 删除记录 */
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    // 使用通用删除（目前后端无单独记录删除接口，此处预留）
    message.warning('暂不支持单条记录删除，请通过删除会话来清理关联记录')
  } catch {}
}

/** 格式化JSON */
const formatJson = (str: string) => {
  try {
    return JSON.stringify(JSON.parse(str), null, 2)
  } catch {
    return str
  }
}

/** 操作类型标签颜色 */
const getOperationTagType = (operation: number) => {
  if (operation <= 5) return 'info'
  if (operation === 6) return ''
  if (operation <= 9) return 'warning'
  if (operation === 10) return 'success'
  return 'info'
}

/** 汇总计算 */
const totalDuration = computed(() =>
  logsList.value.reduce((sum, log) => sum + (log.durationMs || 0), 0)
)
const totalInputTokens = computed(() =>
  logsList.value.reduce((sum, log) => sum + (log.inputTokens || 0), 0)
)
const totalOutputTokens = computed(() =>
  logsList.value.reduce((sum, log) => sum + (log.outputTokens || 0), 0)
)
const errorCount = computed(() =>
  logsList.value.filter(log => log.hasError).length
)

onMounted(() => {
  getList()
})
</script>
