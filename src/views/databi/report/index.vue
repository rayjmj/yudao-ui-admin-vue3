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
      <el-form-item label="报告名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入报告名称"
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
          v-hasPermi="['databi:report:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="名称" align="center" prop="name" min-width="150" show-overflow-tooltip />
      <el-table-column label="资源类型" align="center" prop="resourceType" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.resourceType === 1 ? '' : 'success'" size="small">
            {{ scope.row.resourceType === 1 ? '仪表盘' : '大屏' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="资源名称" align="center" prop="resourceName" min-width="150" show-overflow-tooltip />
      <el-table-column label="定时规则" align="center" prop="cronExpr" width="140" show-overflow-tooltip />
      <el-table-column label="推送渠道" align="center" prop="channel" width="100">
        <template #default="scope">
          <el-tag type="info" size="small">{{ getChannelLabel(scope.row.channel) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="格式" align="center" prop="format" width="80">
        <template #default="scope">
          {{ scope.row.format || 'PDF' }}
        </template>
      </el-table-column>
      <el-table-column label="启用" align="center" width="80">
        <template #default="scope">
          <el-switch
            v-model="scope.row.enabled"
            @change="handleToggleEnabled(scope.row)"
            v-hasPermi="['databi:report:update']"
          />
        </template>
      </el-table-column>
      <el-table-column
        label="上次发送"
        align="center"
        prop="lastSendTime"
        width="180"
        :formatter="dateFormatter"
      />
      <el-table-column label="操作" align="center" width="200" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row)"
            v-hasPermi="['databi:report:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="primary"
            @click="handleSendNow(scope.row)"
            v-hasPermi="['databi:report:send']"
          >
            立即发送
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['databi:report:delete']"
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
  <ReportScheduleForm ref="formRef" @success="getList" />
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import { ReportScheduleApi } from '@/api/databi/report'
import ReportScheduleForm from './ReportScheduleForm.vue'

defineOptions({ name: 'DatabiReport' })

const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined
})
const queryFormRef = ref() // 搜索的表单

const channelMap: Record<string, string> = {
  email: '邮件',
  dingtalk: '钉钉',
  wecom: '企业微信',
  feishu: '飞书'
}
const getChannelLabel = (channel: string) => channelMap[channel] || channel

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ReportScheduleApi.getReportSchedulePage(queryParams)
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
const openForm = (type: string, row?: any) => {
  formRef.value.open(type, row)
}

/** 切换启用状态 */
const handleToggleEnabled = async (row: any) => {
  try {
    await ReportScheduleApi.updateReportSchedule({ ...row })
    message.success('更新成功')
  } catch {
    row.enabled = !row.enabled
  }
}

/** 立即发送 */
const handleSendNow = async (row: any) => {
  try {
    await message.confirm('确定立即发送该报告？')
    await ReportScheduleApi.sendReport(row.id!)
    message.success('发送成功')
    await getList()
  } catch {}
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await ReportScheduleApi.deleteReportSchedule(id)
    message.success('删除成功')
    await getList()
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
