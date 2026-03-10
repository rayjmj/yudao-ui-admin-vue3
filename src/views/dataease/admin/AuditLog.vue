<template>
  <div class="p-16px">
    <el-card shadow="never">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-600">{{ t('dataease.audit.auditLog') }}</span>
          <el-input
            v-model="eventType"
            style="width: 220px"
            clearable
            :placeholder="t('dataease.audit.filterByEventType')"
            @keyup.enter="reload"
          />
        </div>
      </template>
      <el-table :data="list" v-loading="loading">
        <el-table-column prop="eventType" :label="t('dataease.audit.eventType')" width="220" />
        <el-table-column prop="detail" :label="t('common.detail')" min-width="360" show-overflow-tooltip />
        <el-table-column prop="createTime" :label="t('dataease.audit.time')" width="180" :formatter="dateFormatter" />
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

const { t } = useI18n() // 国际化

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
  loadPage().catch((e) => ElMessage.error(e?.message || t('dataease.audit.loadFailed')))
})
</script>
