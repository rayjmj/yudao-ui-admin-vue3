<template>
  <!-- 搜索 -->
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="规则名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入规则名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['databi:alert:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <template #empty>
        <el-empty description="暂无告警规则" :image-size="80" />
      </template>
      <el-table-column label="规则名称" align="center" prop="name" min-width="150" />
      <el-table-column label="数据集" align="center" width="150">
        <template #default="scope">
          {{ datasetMap[scope.row.datasetId] || `ID: ${scope.row.datasetId}` }}
        </template>
      </el-table-column>
      <el-table-column label="条件" align="center" width="220">
        <template #default="scope">
          <el-tag size="small" type="info">{{ scope.row.aggregation }}</el-tag>
          <span class="mx-4px">{{ conditionOpLabels[scope.row.conditionOp] || scope.row.conditionOp }}</span>
          <el-tag size="small">{{ scope.row.threshold }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="通知渠道" align="center" width="100">
        <template #default="scope">
          <el-tag size="small" :type="channelTagType[scope.row.notifyChannel] || 'info'">
            {{ channelLabels[scope.row.notifyChannel] || scope.row.notifyChannel }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="启用" align="center" width="80">
        <template #default="scope">
          <el-switch
            v-model="scope.row.enabled"
            @change="handleToggle(scope.row)"
            size="small"
          />
        </template>
      </el-table-column>
      <el-table-column
        label="最后触发"
        align="center"
        prop="lastTriggerTime"
        width="180"
        :formatter="dateFormatter"
      />
      <el-table-column label="操作" align="center" width="220" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['databi:alert:update']"
          >
            编辑
          </el-button>
          <el-button link type="primary" @click="handleTest(scope.row.id)">
            测试
          </el-button>
          <el-button link type="primary" @click="openLogs(scope.row.id)">
            日志
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['databi:alert:delete']"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <AlertRuleForm ref="formRef" @success="getList" />
  <!-- 日志弹窗 -->
  <AlertLogList ref="logRef" />
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import { AlertApi } from '@/api/databi/alert'
import { DatasetApi } from '@/api/databi/dataset'
import AlertRuleForm from './AlertRuleForm.vue'
import AlertLogList from './AlertLogList.vue'

defineOptions({ name: 'DatabiAlert' })

const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据
const datasetMap = ref<Record<number, string>>({}) // 数据集ID→名称映射
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined
})
const queryFormRef = ref() // 搜索的表单

/** 条件操作符标签 */
const conditionOpLabels: Record<string, string> = {
  gt: '>', lt: '<', gte: '>=', lte: '<=', eq: '=', ne: '!='
}
/** 通知渠道标签 */
const channelLabels: Record<string, string> = {
  email: '邮件', dingtalk: '钉钉', wecom: '企微', feishu: '飞书', webhook: 'Webhook'
}
const channelTagType: Record<string, string> = {
  email: '', dingtalk: 'success', wecom: 'warning', feishu: 'info', webhook: 'danger'
}

/** 加载数据集名称映射 */
const loadDatasetMap = async () => {
  try {
    const datasets = await DatasetApi.getDatasetList()
    const map: Record<number, string> = {}
    datasets.forEach((d: any) => { map[d.id] = d.name })
    datasetMap.value = map
  } catch {}
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await AlertApi.getAlertRulePage(queryParams)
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

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 测试告警 */
const handleTest = async (id: number) => {
  try {
    await AlertApi.testAlertRule(id)
    message.success('测试告警已发送')
  } catch (e: any) {
    message.error('测试失败: ' + (e.message || ''))
  }
}

/** 切换启用状态 */
const handleToggle = async (row: any) => {
  try {
    await AlertApi.updateAlertRule(row)
    message.success('已更新')
  } catch {
    row.enabled = !row.enabled
  }
}

/** 打开日志弹窗 */
const logRef = ref()
const openLogs = (ruleId: number) => {
  logRef.value.open(ruleId)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await AlertApi.deleteAlertRule(id)
    message.success('删除成功')
    // 刷新列表
    await getList()
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  getList()
  loadDatasetMap()
})
</script>
