<template>
  <div class="p-16px">
    <el-card shadow="never" class="mb-12px">
      <template #header>
        <div class="font-600">同步执行与连通性</div>
      </template>
      <div class="mb-10px">
        <el-button @click="doCheck" :loading="checkLoading">连通检查</el-button>
        <el-button @click="doProbe">探测 switch</el-button>
        <el-button @click="doProbeCreate">探测 create</el-button>
        <el-button @click="doSyncSysVariables">同步系统变量</el-button>
        <el-button type="primary" @click="doFullSync">执行全量同步</el-button>
        <el-button type="warning" @click="doIncrementSync">执行增量同步</el-button>
      </div>
      <el-alert v-if="sysVarResult" :type="sysVarResult.success ? 'success' : 'warning'" title="系统变量同步" class="mb-10px" show-icon>
        <template #default>
          <div>{{ sysVarResult.message }}</div>
          <div v-if="sysVarResult.createdVariableIds && Object.keys(sysVarResult.createdVariableIds).length" class="mt-4px text-sm">
            <span class="font-500">新创建变量 ID（请填入 yaml data-filter）：</span>
            <pre class="mt-2px p-8px bg-gray-100 rounded text-xs overflow-x-auto">{{ formatCreatedIds(sysVarResult.createdVariableIds) }}</pre>
          </div>
          <div v-if="sysVarResult.existingVariableNames?.length" class="mt-4px text-amber-600 text-sm">
            已存在：{{ sysVarResult.existingVariableNames.join('、') }}，需在 DataEase 系统管理→系统变量 查看 ID
          </div>
        </template>
      </el-alert>
      <el-alert v-if="probeResult" :type="probeResult.success ? 'success' : 'warning'" :title="(probeResult.probeType === 'create' ? 'create ' : 'switch ') + (probeResult.success ? '可用' : '失败')" class="mb-10px" show-icon>
        <template #default>
          <div>URL: {{ probeResult.url }}</div>
          <div v-if="probeResult.account">测试账号: {{ probeResult.account }}</div>
          <div>HTTP: {{ probeResult.httpStatus }} {{ probeResult.hint }}</div>
          <div v-if="probeResult.responseBody" class="mt-4px text-gray-600 text-sm">{{ probeResult.responseBody }}</div>
          <div v-if="!probeResult.success" class="mt-4px text-amber-600">后端在 Docker 时，将 api-base-url 改为 http://host.docker.internal:9080</div>
        </template>
      </el-alert>
      <el-descriptions :column="2" border v-if="lastResp">
        <el-descriptions-item label="类型">{{ lastResp.syncType }}</el-descriptions-item>
        <el-descriptions-item label="成功">{{ lastResp.success ? '是' : '否' }}</el-descriptions-item>
        <el-descriptions-item label="用户数">{{ lastResp.syncedUsers }}</el-descriptions-item>
        <el-descriptions-item label="角色数">{{ lastResp.syncedRoles }}</el-descriptions-item>
        <el-descriptions-item label="部门数">{{ lastResp.syncedDepts }}</el-descriptions-item>
        <el-descriptions-item label="时间">{{ formatDate(lastResp.executeTime) }}</el-descriptions-item>
        <el-descriptions-item label="消息" :span="2">{{ lastResp.message }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card shadow="never">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-600">同步日志</span>
          <el-select v-model="syncType" placeholder="全部类型" clearable style="width: 160px" @change="loadLogs">
            <el-option label="full" value="full" />
            <el-option label="increment" value="increment" />
            <el-option label="check" value="check" />
          </el-select>
        </div>
      </template>
      <el-table :data="logs" v-loading="loading">
        <el-table-column prop="jobId" label="JobId" min-width="180" />
        <el-table-column prop="syncType" label="类型" width="110" />
        <el-table-column label="结果" width="90">
          <template #default="{ row }">
            <el-tag :type="row.success ? 'success' : 'danger'">{{ row.success ? '成功' : '失败' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="attemptCount" label="尝试次数" width="100" />
        <el-table-column prop="httpStatus" label="HTTP" width="90" />
        <el-table-column prop="errorMsg" label="错误信息" min-width="200" show-overflow-tooltip />
        <el-table-column prop="startTime" label="开始时间" width="170" :formatter="dateFormatter" />
      </el-table>
      <Pagination
        :total="total"
        v-model:page="query.pageNo"
        v-model:limit="query.pageSize"
        @pagination="loadLogs"
      />
    </el-card>
  </div>
</template>

<script lang="ts" setup>
import {
  checkDataEaseSync,
  getDataEaseProbeCreate,
  getDataEaseProbeSwitch,
  getDataEaseSyncLogPage,
  runDataEaseFullSync,
  runDataEaseIncrementSync,
  syncDataEaseSystemVariables
} from '@/api/dataease'
import { dateFormatter, formatDate } from '@/utils/formatTime'
import { ElMessage } from 'element-plus'

defineOptions({ name: 'DataEaseSyncMonitor' })

const lastResp = ref<any>(null)
const probeResult = ref<any>(null)
const sysVarResult = ref<any>(null)
const checkLoading = ref(false)
const logs = ref<any[]>([])
const total = ref(0)
const loading = ref(false)
const syncType = ref<string>()
const query = reactive({
  pageNo: 1,
  pageSize: 10
})

const loadLogs = async () => {
  loading.value = true
  try {
    const page = await getDataEaseSyncLogPage({
      pageNo: query.pageNo,
      pageSize: query.pageSize,
      syncType: syncType.value
    })
    logs.value = page.list || []
    total.value = page.total || 0
  } finally {
    loading.value = false
  }
}

const doCheck = async () => {
  checkLoading.value = true
  try {
    const res = await checkDataEaseSync()
    const data = (res as any)?.data ?? res
    lastResp.value = data
    const ok = data?.success === true
    ElMessage.success(ok ? '连通检查通过' : '连通检查失败：' + (data?.message || '请查看下方详情'))
    await loadLogs()
  } catch (e: any) {
    ElMessage.error(e?.message || '连通检查请求失败')
    lastResp.value = { success: false, message: e?.message }
  } finally {
    checkLoading.value = false
  }
}

const doProbe = async () => {
  try {
    const res = await getDataEaseProbeSwitch({ orgId: '1' })
    probeResult.value = { ...((res as any)?.data ?? res), probeType: 'switch' }
    ElMessage.success(probeResult.value?.success ? 'switch 探测成功' : 'switch 探测失败，请查看提示')
  } catch (e: any) {
    ElMessage.error(e?.message || '探测失败')
    probeResult.value = { success: false, hint: e?.message }
  }
}

const doProbeCreate = async () => {
  try {
    const res = await getDataEaseProbeCreate({ orgId: '1' })
    probeResult.value = { ...((res as any)?.data ?? res), probeType: 'create' }
    ElMessage.success(probeResult.value?.success ? 'create 探测成功，请在 DataEase 用户管理中查看' : 'create 探测失败，请查看 responseBody')
  } catch (e: any) {
    ElMessage.error(e?.message || '探测失败')
    probeResult.value = { success: false, hint: e?.message }
  }
}

const doFullSync = async () => {
  try {
    lastResp.value = await runDataEaseFullSync()
    ElMessage.success(lastResp.value?.success ? '全量同步完成' : '全量同步已执行（部分失败，请查看结果）')
    await loadLogs()
  } catch (e: any) {
    ElMessage.error(e?.message || '全量同步请求失败')
  }
}

const doIncrementSync = async () => {
  try {
    lastResp.value = await runDataEaseIncrementSync()
    ElMessage.success(lastResp.value?.success ? '增量同步完成' : '增量同步已执行（部分失败，请查看结果）')
    await loadLogs()
  } catch (e: any) {
    ElMessage.error(e?.message || '增量同步请求失败')
  }
}

const formatCreatedIds = (ids: Record<string, string>) => {
  if (!ids || !Object.keys(ids).length) return ''
  const m: Record<string, string> = {
    dept_id: 'dept-id-variable-id',
    data_scope: 'data-scope-variable-id',
    data_scope_dept_ids: 'data-scope-dept-ids-variable-id',
    user_id: 'user-id-variable-id'
  }
  return Object.entries(ids)
    .map(([name, id]) => `  ${m[name] || name}: '${id}'`)
    .join('\n')
}

const doSyncSysVariables = async () => {
  try {
    const res = await syncDataEaseSystemVariables()
    const data = (res as any)?.data ?? res
    sysVarResult.value = data
    ElMessage.success(data?.success ? '系统变量同步完成' : '系统变量同步失败，请查看提示')
  } catch (e: any) {
    ElMessage.error(e?.message || '同步系统变量请求失败')
    sysVarResult.value = { success: false, message: e?.message }
  }
}

onMounted(() => {
  doCheck().catch((e) => ElMessage.error(e?.message || '加载失败'))
})
</script>
