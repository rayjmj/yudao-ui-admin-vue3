<template>
  <div class="p-16px">
    <el-card shadow="never">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-600">审计日志</span>
          <el-input
            v-model="eventType"
            style="width: 220px"
            clearable
            placeholder="按事件类型过滤"
            @keyup.enter="reload"
          />
        </div>
      </template>
      <el-table :data="list" v-loading="loading">
        <el-table-column prop="eventType" label="事件类型" width="220" />
        <el-table-column prop="detail" label="详情" min-width="360" show-overflow-tooltip />
        <el-table-column prop="createTime" label="时间" width="180" :formatter="dateFormatter" />
      </el-table>
      <Pagination
        :total="total"
        v-model:page="query.pageNo"
        v-model:limit="query.pageSize"
        @pagination="loadPage"
      />
    </el-card>
  </div>
</template>

<script lang="ts" setup>
import { getDataEaseAuditLogPage } from '@/api/dataease'
import { dateFormatter } from '@/utils/formatTime'
import { ElMessage } from 'element-plus'

defineOptions({ name: 'DataEaseAuditLog' })

const loading = ref(false)
const eventType = ref('')
const list = ref<any[]>([])
const total = ref(0)
const query = reactive({
  pageNo: 1,
  pageSize: 10
})

const loadPage = async () => {
  loading.value = true
  try {
    const page = await getDataEaseAuditLogPage({
      pageNo: query.pageNo,
      pageSize: query.pageSize,
      eventType: eventType.value || undefined
    })
    list.value = page.list || []
    total.value = page.total || 0
  } finally {
    loading.value = false
  }
}

const reload = async () => {
  query.pageNo = 1
  await loadPage()
}

onMounted(() => {
  loadPage().catch((e) => ElMessage.error(e?.message || '加载失败'))
})
</script>
