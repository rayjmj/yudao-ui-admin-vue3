<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="80px"
    >
      <el-form-item :label="t('hr.attendance.machine.name')" prop="name">
        <el-input
          v-model="queryParams.name"
          :placeholder="t('hr.attendance.machine.name')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-200px"
        />
      </el-form-item>
      <el-form-item :label="t('hr.attendance.machine.serialNumber')" prop="serialNumber">
        <el-input
          v-model="queryParams.serialNumber"
          :placeholder="t('hr.attendance.machine.serialNumber')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-200px"
        />
      </el-form-item>
      <el-form-item :label="t('hr.attendance.machine.type')" prop="deviceType">
        <el-select v-model="queryParams.deviceType" :placeholder="t('common.selectText')" clearable class="!w-140px">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_MACHINE_TYPE)"
            :key="dict.value" :label="dict.label" :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('hr.attendance.machine.brand')" prop="brand">
        <el-select v-model="queryParams.brand" :placeholder="t('common.selectText')" clearable class="!w-140px">
          <el-option
            v-for="dict in getStrDictOptions(DICT_TYPE.ATTENDANCE_MACHINE_BRAND)"
            :key="dict.value" :label="dict.label" :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('hr.attendance.machine.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('common.selectText')" clearable class="!w-120px">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_MACHINE_STATUS)"
            :key="dict.value" :label="dict.label" :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}
        </el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['attendance:machine:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('action.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" class="w-full" :show-overflow-tooltip="true">
      <el-table-column :label="t('hr.attendance.machine.name')" align="center" prop="name" min-width="120" />
      <el-table-column :label="t('hr.attendance.machine.serialNumber')" align="center" prop="serialNumber" min-width="150" />
      <el-table-column :label="t('hr.attendance.machine.brand')" align="center" prop="brand" min-width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_MACHINE_BRAND" :value="scope.row.brand" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.machine.type')" align="center" prop="deviceType" min-width="110">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_MACHINE_TYPE" :value="scope.row.deviceType" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.machine.syncProtocol')" align="center" prop="syncProtocol" min-width="100">
        <template #default="scope">
          <el-tag size="small" type="info">{{ scope.row.syncProtocol || '-' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.machine.location')" align="center" prop="location" min-width="120" />
      <el-table-column :label="t('hr.attendance.machine.status')" align="center" prop="status" min-width="88">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_MACHINE_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.machine.lastHeartbeatTime')" align="center" prop="lastHeartbeatTime" :formatter="dateFormatter" min-width="170" />
      <el-table-column :label="t('hr.attendance.machine.lastSyncTime')" align="center" min-width="170">
        <template #default="scope">
          <div v-if="scope.row.lastSyncTime">
            <div>{{ formatDate(scope.row.lastSyncTime) }}</div>
            <div class="text-xs text-gray-400">{{ scope.row.lastSyncResult }}</div>
          </div>
          <span v-else class="text-gray-300">{{ t('hr.attendance.machine.notSynced') }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.operate')" align="center" min-width="200" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['attendance:machine:update']">
            {{ t('action.edit') }}
          </el-button>
          <el-button link type="primary" @click="openSecretDialog(scope.row)">
            {{ t('hr.attendance.machine.secret') }}
          </el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['attendance:machine:delete']">
            {{ t('action.delete') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <!-- 表单弹窗 -->
  <MachineForm ref="formRef" @success="getList" />

  <!-- 设备密钥 + 对接信息弹窗 -->
  <Dialog :title="t('hr.attendance.machine.secretTitle')" v-model="secretVisible" width="600px">
    <el-descriptions :column="1" border>
      <el-descriptions-item :label="t('hr.attendance.machine.name')">
        {{ currentMachine?.name }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('hr.attendance.machine.brand')">
        <dict-tag :type="DICT_TYPE.ATTENDANCE_MACHINE_BRAND" :value="currentMachine?.brand" />
      </el-descriptions-item>
      <el-descriptions-item :label="t('hr.attendance.machine.serialNumber')">
        {{ currentMachine?.serialNumber }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('hr.attendance.machine.secret')">
        <div class="flex items-center">
          <el-input v-model="currentMachine.deviceSecret" readonly class="mr-10px" />
          <el-button type="primary" @click="copySecret">
            {{ t('hr.attendance.machine.copy') }}
          </el-button>
        </div>
      </el-descriptions-item>
      <el-descriptions-item :label="t('hr.attendance.machine.syncProtocol')">
        {{ currentMachine?.syncProtocol }}
      </el-descriptions-item>
    </el-descriptions>

    <!-- 根据品牌/协议展示对接地址 -->
    <div class="mt-16px">
      <el-alert v-if="currentMachine?.syncProtocol === 'adms'" type="success" :closable="false" show-icon>
        <template #title>{{ t('hr.attendance.machine.admsTitle') }}</template>
        <template #default>
          <p class="mt-4px">{{ t('hr.attendance.machine.admsDesc') }}</p>
          <el-input :model-value="admsUrl" readonly class="mt-4px" />
        </template>
      </el-alert>
      <el-alert v-else-if="currentMachine?.syncProtocol === 'webhook'" type="success" :closable="false" show-icon>
        <template #title>{{ t('hr.attendance.machine.webhookTitle') }}</template>
        <template #default>
          <p class="mt-4px">{{ t('hr.attendance.machine.webhookDesc') }}</p>
          <el-input :model-value="webhookUrl" readonly class="mt-4px" />
        </template>
      </el-alert>
      <el-alert v-else type="info" :closable="false" show-icon>
        <template #title>{{ t('hr.attendance.machine.apiTitle') }}</template>
        <template #default>
          <p class="mt-4px">
            {{ t('hr.attendance.machine.apiPush', { url: apiBaseUrl }) }}
          </p>
          <p class="mt-4px">
            {{ t('hr.attendance.machine.apiHeartbeat', { url: apiBaseUrl }) }}
          </p>
        </template>
      </el-alert>
    </div>

    <template #footer>
      <el-button @click="secretVisible = false">
        {{ t('hr.attendance.machine.close') }}
      </el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { getIntDictOptions, getStrDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter, formatDate } from '@/utils/formatTime'
import { AttendanceMachineApi, AttendanceMachineVO } from '@/api/hr/attendance/machine'
import { AttendanceGroupApi } from '@/api/hr/attendance/group'
import MachineForm from './MachineForm.vue'
import { useClipboard } from '@vueuse/core'

defineOptions({ name: 'AttendanceMachine' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<AttendanceMachineVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined,
  serialNumber: undefined,
  deviceType: undefined,
  brand: undefined,
  status: undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await AttendanceMachineApi.getMachinePage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await AttendanceMachineApi.deleteMachine(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

// 对接信息弹窗
const secretVisible = ref(false)
const currentMachine = ref<any>({})
const apiBaseUrl = window.location.origin
const admsUrl = computed(() => `${apiBaseUrl}/attendance/adms/cdata`)
const webhookUrl = computed(() => `${apiBaseUrl}/attendance/webhook/${currentMachine.value?.serialNumber}`)
const openSecretDialog = (row: AttendanceMachineVO) => { currentMachine.value = { ...row }; secretVisible.value = true }
const { copy } = useClipboard()
const copySecret = async () => {
  try {
    await copy(currentMachine.value.deviceSecret)
    message.success(t('hr.attendance.machine.copySuccess'))
  } catch {
    message.error(t('hr.attendance.machine.copyFail'))
  }
}

onMounted(async () => {
  await getList()
})
</script>
