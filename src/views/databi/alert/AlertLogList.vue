<template>
  <Dialog v-model="dialogVisible" title="告警日志" width="750px">
    <el-table v-loading="loading" :data="list">
      <el-table-column label="触发值" align="center" prop="triggerValue" width="120" />
      <el-table-column label="阈值" align="center" prop="threshold" width="120" />
      <el-table-column label="通知结果" align="center" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.notifyResult === 0 ? 'success' : 'danger'" size="small">
            {{ scope.row.notifyResult === 0 ? '成功' : '失败' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="通知消息" align="center" prop="notifyMessage" min-width="200" show-overflow-tooltip />
      <el-table-column
        label="触发时间"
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
  </Dialog>
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import { AlertApi } from '@/api/databi/alert'

defineOptions({ name: 'AlertLogList' })

const dialogVisible = ref(false) // 弹窗的是否展示
const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  ruleId: undefined as number | undefined
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await AlertApi.getAlertLogPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 打开弹窗 */
const open = (ruleId: number) => {
  dialogVisible.value = true
  queryParams.ruleId = ruleId
  queryParams.pageNo = 1
  getList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗
</script>
