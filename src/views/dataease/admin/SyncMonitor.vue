<template>
  <div class="p-16px">
    <el-card shadow="never" class="mb-12px">
      <template #header>
        <div class="font-600">{{ t('dataease.sync.syncAndConnectivity') }}</div>
      </template>
      <div class="mb-10px">
        <el-button @click="doCheck" :loading="checkLoading">{{ t('dataease.sync.connectivityCheck') }}</el-button>
        <el-button @click="doProbe">{{ t('dataease.sync.probeSwitch') }}</el-button>
        <el-button @click="doProbeCreate">{{ t('dataease.sync.probeCreate') }}</el-button>
        <el-button @click="openSysVarDialog">{{ t('dataease.sync.syncSystemVariables') }}</el-button>
        <el-button type="primary" @click="doFullSync">{{ t('dataease.sync.runFullSync') }}</el-button>
        <el-button type="warning" @click="doIncrementSync">{{ t('dataease.sync.runIncrementSync') }}</el-button>
      </div>
      <el-alert
        v-if="sysVarResult"
        :type="sysVarResult.success ? 'success' : 'warning'"
        :title="t('dataease.sync.systemVariablesSyncTitle')"
        class="mb-10px"
        show-icon
      >
        <template #default>
          <div>{{ sysVarResult.message }}</div>
          <div v-if="sysVarResult.createdVariableIds && Object.keys(sysVarResult.createdVariableIds).length" class="mt-4px text-sm">
            <span class="font-500">{{ t('dataease.sync.createdVariableIdsTip') }}</span>
            <pre class="mt-2px p-8px bg-gray-100 rounded text-xs overflow-x-auto">{{ formatCreatedIds(sysVarResult.createdVariableIds) }}</pre>
          </div>
          <div v-if="sysVarResult.existingVariableNames?.length" class="mt-4px text-amber-600 text-sm">
            {{ t('dataease.sync.existingVariablesTip', { names: sysVarResult.existingVariableNames.join('、') }) }}
          </div>
        </template>
      </el-alert>
      <el-alert
        v-if="probeResult"
        :type="probeResult.success ? 'success' : 'warning'"
        :title="(probeResult.probeType === 'create' ? 'create ' : 'switch ') + (probeResult.success ? t('dataease.sync.available') : t('dataease.sync.failed'))"
        class="mb-10px"
        show-icon
      >
        <template #default>
          <div>URL: {{ probeResult.url }}</div>
          <div v-if="probeResult.account">{{ t('dataease.sync.testAccount') }}: {{ probeResult.account }}</div>
          <div>HTTP: {{ probeResult.httpStatus }} {{ probeResult.hint }}</div>
          <div v-if="probeResult.responseBody" class="mt-4px text-gray-600 text-sm">{{ probeResult.responseBody }}</div>
          <div v-if="!probeResult.success" class="mt-4px text-amber-600">{{ t('dataease.sync.dockerHint') }}</div>
        </template>
      </el-alert>
      <el-descriptions :column="2" border v-if="lastResp">
        <el-descriptions-item :label="t('dataease.sync.type')">{{ lastResp.syncType }}</el-descriptions-item>
        <el-descriptions-item :label="t('dataease.sync.success')">{{ lastResp.success ? t('dataease.sync.yes') : t('dataease.sync.no') }}</el-descriptions-item>
        <el-descriptions-item :label="t('dataease.sync.userCount')">{{ lastResp.syncedUsers }}</el-descriptions-item>
        <el-descriptions-item :label="t('dataease.sync.roleCount')">{{ lastResp.syncedRoles }}</el-descriptions-item>
        <el-descriptions-item :label="t('dataease.sync.deptCount')">{{ lastResp.syncedDepts }}</el-descriptions-item>
        <el-descriptions-item :label="t('dataease.sync.time')">{{ formatDate(lastResp.executeTime) }}</el-descriptions-item>
        <el-descriptions-item :label="t('dataease.sync.message')" :span="2">{{ lastResp.message }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card shadow="never">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-600">{{ t('dataease.sync.syncLog') }}</span>
          <el-select v-model="syncType" :placeholder="t('dataease.sync.allTypes')" clearable style="width: 160px" @change="loadLogs">
            <el-option label="full" value="full" />
            <el-option label="increment" value="increment" />
            <el-option label="check" value="check" />
          </el-select>
        </div>
      </template>
      <el-table :data="logs" v-loading="loading">
        <el-table-column prop="jobId" label="JobId" min-width="180" />
        <el-table-column prop="syncType" :label="t('dataease.sync.type')" width="110" />
        <el-table-column :label="t('dataease.sync.result')" width="90">
          <template #default="{ row }">
            <el-tag :type="row.success ? 'success' : 'danger'">{{ row.success ? t('common.success') : t('dataease.sync.failed') }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="attemptCount" :label="t('dataease.sync.attemptCount')" width="100" />
        <el-table-column prop="httpStatus" label="HTTP" width="90" />
        <el-table-column prop="errorMsg" :label="t('dataease.sync.errorMessage')" min-width="200" show-overflow-tooltip />
        <el-table-column prop="startTime" :label="t('dataease.sync.startTime')" width="170" :formatter="dateFormatter" />
      </el-table>
      <Pagination
        :total="total"
        v-model:page="query.pageNo"
        v-model:limit="query.pageSize"
        @pagination="loadLogs"
      />
    </el-card>

    <!-- 同步系统变量对话框 -->
    <el-dialog
      v-model="sysVarDialogVisible"
      :title="t('dataease.sync.sysVarDialogTitle')"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-alert type="info" :closable="false" class="mb-12px">
        <template #default>
          {{ t('dataease.sync.sysVarDialogTip') }}
        </template>
      </el-alert>
      <el-table :data="sysVarList" border size="small">
        <el-table-column :label="t('dataease.sync.variableName')" min-width="160">
          <template #default="{ row }">
            <el-input v-model="row.name" size="small" :placeholder="t('dataease.sync.variableNamePlaceholder')" />
          </template>
        </el-table-column>
        <el-table-column :label="t('dataease.sync.variableType')" width="140">
          <template #default="{ row }">
            <el-select v-model="row.type" size="small">
              <el-option label="text" value="text" />
              <el-option label="num" value="num" />
              <el-option label="time" value="time" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="t('dataease.sync.variableDefaultValue')" min-width="140">
          <template #default="{ row }">
            <el-input v-model="row.defaultValue" size="small" :placeholder="t('dataease.sync.variableDefaultValuePlaceholder')" />
          </template>
        </el-table-column>
        <el-table-column :label="t('dataease.table.operation')" width="80" align="center">
          <template #default="{ $index }">
            <el-button link type="danger" size="small" @click="sysVarList.splice($index, 1)">
              {{ t('action.del') }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-button class="mt-10px" @click="addSysVar">+ {{ t('dataease.sync.addVariable') }}</el-button>
      <template #footer>
        <el-button @click="sysVarDialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="sysVarSyncing" @click="doSyncSysVariables">
          {{ t('dataease.sync.confirmSync') }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import {
  checkDataEaseSync,
  getDataEaseConfig,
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

const { t } = useI18n() // 国际化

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

// 动态 orgId，从配置中读取
const orgDefaultId = ref<string>('1')

const loadConfig = async () => {
  try {
    const res = await getDataEaseConfig()
    const data = (res as any)?.data ?? res
    if (data?.orgDefaultId != null) {
      orgDefaultId.value = String(data.orgDefaultId)
    }
  } catch (_) {
    // 加载失败时保持默认值
  }
}

// 系统变量对话框
const sysVarDialogVisible = ref(false)
const sysVarSyncing = ref(false)

const DEFAULT_SYS_VARS = [
  { name: 'dept_id', type: 'num', defaultValue: '0' },
  { name: 'data_scope', type: 'num', defaultValue: '1' },
  { name: 'data_scope_dept_ids', type: 'text', defaultValue: '-' },
  { name: 'user_id', type: 'num', defaultValue: '0' }
]

const sysVarList = ref<Array<{ name: string; type: string; defaultValue: string }>>([])

const openSysVarDialog = () => {
  sysVarList.value = DEFAULT_SYS_VARS.map((v) => ({ ...v }))
  sysVarDialogVisible.value = true
}

const addSysVar = () => {
  sysVarList.value.push({ name: '', type: 'text', defaultValue: '' })
}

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
    ElMessage.success(
      ok
        ? t('dataease.sync.checkPassed')
        : t('dataease.sync.checkFailedWithMessage', { message: data?.message || t('dataease.sync.seeDetailsBelow') })
    )
    await loadLogs()
  } catch (e: any) {
    ElMessage.error(e?.message || t('dataease.sync.checkRequestFailed'))
    lastResp.value = { success: false, message: e?.message }
  } finally {
    checkLoading.value = false
  }
}

const doProbe = async () => {
  try {
    const res = await getDataEaseProbeSwitch({ orgId: orgDefaultId.value })
    probeResult.value = { ...((res as any)?.data ?? res), probeType: 'switch' }
    ElMessage.success(
      probeResult.value?.success ? t('dataease.sync.probeSwitchSuccess') : t('dataease.sync.probeSwitchFailed')
    )
  } catch (e: any) {
    ElMessage.error(e?.message || t('dataease.sync.probeFailed'))
    probeResult.value = { success: false, hint: e?.message }
  }
}

const doProbeCreate = async () => {
  try {
    const res = await getDataEaseProbeCreate({ orgId: orgDefaultId.value })
    probeResult.value = { ...((res as any)?.data ?? res), probeType: 'create' }
    ElMessage.success(
      probeResult.value?.success ? t('dataease.sync.probeCreateSuccess') : t('dataease.sync.probeCreateFailed')
    )
  } catch (e: any) {
    ElMessage.error(e?.message || t('dataease.sync.probeFailed'))
    probeResult.value = { success: false, hint: e?.message }
  }
}

const doFullSync = async () => {
  try {
    lastResp.value = await runDataEaseFullSync()
    ElMessage.success(lastResp.value?.success ? t('dataease.sync.fullSyncDone') : t('dataease.sync.fullSyncPartialFailed'))
    await loadLogs()
  } catch (e: any) {
    ElMessage.error(e?.message || t('dataease.sync.fullSyncRequestFailed'))
  }
}

const doIncrementSync = async () => {
  try {
    lastResp.value = await runDataEaseIncrementSync()
    ElMessage.success(
      lastResp.value?.success ? t('dataease.sync.incrementSyncDone') : t('dataease.sync.incrementSyncPartialFailed')
    )
    await loadLogs()
  } catch (e: any) {
    ElMessage.error(e?.message || t('dataease.sync.incrementSyncRequestFailed'))
  }
}

const formatCreatedIds = (ids: Record<string, string>) => {
  if (!ids || !Object.keys(ids).length) return ''
  return Object.entries(ids)
    .map(([name, id]) => `  ${name}: '${id}'`)
    .join('\n')
}

const doSyncSysVariables = async () => {
  // 过滤掉空变量名
  const variables = sysVarList.value.filter((v) => v.name.trim())
  if (!variables.length) {
    ElMessage.warning(t('dataease.sync.atLeastOneVariable'))
    return
  }
  sysVarSyncing.value = true
  try {
    const res = await syncDataEaseSystemVariables({ variables })
    const data = (res as any)?.data ?? res
    sysVarResult.value = data
    ElMessage.success(
      data?.success ? t('dataease.sync.systemVariablesSyncDone') : t('dataease.sync.systemVariablesSyncFailed')
    )
    sysVarDialogVisible.value = false
  } catch (e: any) {
    ElMessage.error(e?.message || t('dataease.sync.systemVariablesSyncRequestFailed'))
    sysVarResult.value = { success: false, message: e?.message }
  } finally {
    sysVarSyncing.value = false
  }
}

onMounted(() => {
  loadConfig()
  doCheck().catch((e) => ElMessage.error(e?.message || t('dataease.sync.loadFailed')))
})
</script>
