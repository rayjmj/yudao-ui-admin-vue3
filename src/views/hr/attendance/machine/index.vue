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
      <el-form-item label="名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入设备名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-200px"
        />
      </el-form-item>
      <el-form-item label="序列号" prop="serialNumber">
        <el-input
          v-model="queryParams.serialNumber"
          placeholder="请输入序列号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-200px"
        />
      </el-form-item>
      <el-form-item label="设备类型" prop="deviceType">
        <el-select v-model="queryParams.deviceType" placeholder="请选择" clearable class="!w-140px">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_MACHINE_TYPE)"
            :key="dict.value" :label="dict.label" :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="品牌" prop="brand">
        <el-select v-model="queryParams.brand" placeholder="请选择" clearable class="!w-140px">
          <el-option
            v-for="dict in getStrDictOptions(DICT_TYPE.ATTENDANCE_MACHINE_BRAND)"
            :key="dict.value" :label="dict.label" :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable class="!w-120px">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_MACHINE_STATUS)"
            :key="dict.value" :label="dict.label" :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['attendance:machine:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="设备名称" align="center" prop="name" min-width="120" />
      <el-table-column label="序列号" align="center" prop="serialNumber" width="150" />
      <el-table-column label="品牌" align="center" prop="brand" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_MACHINE_BRAND" :value="scope.row.brand" />
        </template>
      </el-table-column>
      <el-table-column label="设备类型" align="center" prop="deviceType" width="110">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_MACHINE_TYPE" :value="scope.row.deviceType" />
        </template>
      </el-table-column>
      <el-table-column label="同步协议" align="center" prop="syncProtocol" width="100">
        <template #default="scope">
          <el-tag size="small" type="info">{{ scope.row.syncProtocol || '-' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="安装位置" align="center" prop="location" min-width="120" />
      <el-table-column label="状态" align="center" prop="status" width="80">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_MACHINE_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column label="最后心跳" align="center" prop="lastHeartbeatTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="最后同步" align="center" width="170">
        <template #default="scope">
          <div v-if="scope.row.lastSyncTime">
            <div>{{ formatDate(scope.row.lastSyncTime) }}</div>
            <div class="text-xs text-gray-400">{{ scope.row.lastSyncResult }}</div>
          </div>
          <span v-else class="text-gray-300">未同步</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="200" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['attendance:machine:update']">
            编辑
          </el-button>
          <el-button link type="primary" @click="openSecretDialog(scope.row)">
            密钥
          </el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['attendance:machine:delete']">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <!-- 表单弹窗 -->
  <MachineForm ref="formRef" @success="getList" />

  <!-- 设备密钥 + 对接信息弹窗 -->
  <Dialog title="设备对接信息" v-model="secretVisible" width="600px">
    <el-descriptions :column="1" border>
      <el-descriptions-item label="设备名称">{{ currentMachine?.name }}</el-descriptions-item>
      <el-descriptions-item label="品牌">
        <dict-tag :type="DICT_TYPE.ATTENDANCE_MACHINE_BRAND" :value="currentMachine?.brand" />
      </el-descriptions-item>
      <el-descriptions-item label="序列号">{{ currentMachine?.serialNumber }}</el-descriptions-item>
      <el-descriptions-item label="设备密钥">
        <div class="flex items-center">
          <el-input v-model="currentMachine.deviceSecret" readonly class="mr-10px" />
          <el-button type="primary" @click="copySecret">复制</el-button>
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="同步协议">{{ currentMachine?.syncProtocol }}</el-descriptions-item>
    </el-descriptions>

    <!-- 根据品牌/协议展示对接地址 -->
    <div class="mt-16px">
      <el-alert v-if="currentMachine?.syncProtocol === 'adms'" type="success" :closable="false" show-icon>
        <template #title>中控 ADMS 对接地址</template>
        <template #default>
          <p class="mt-4px">在考勤机上配置云服务器地址为：</p>
          <el-input :model-value="admsUrl" readonly class="mt-4px" />
        </template>
      </el-alert>
      <el-alert v-else-if="currentMachine?.syncProtocol === 'webhook'" type="success" :closable="false" show-icon>
        <template #title>Webhook 回调地址</template>
        <template #default>
          <p class="mt-4px">在设备 Web 管理页面配置回调地址为：</p>
          <el-input :model-value="webhookUrl" readonly class="mt-4px" />
        </template>
      </el-alert>
      <el-alert v-else type="info" :closable="false" show-icon>
        <template #title>标准 API 接口</template>
        <template #default>
          <p class="mt-4px">推送接口：POST {{ apiBaseUrl }}/attendance/machine-open/push</p>
          <p class="mt-4px">心跳接口：POST {{ apiBaseUrl }}/attendance/machine-open/heartbeat</p>
        </template>
      </el-alert>
    </div>

    <template #footer>
      <el-button @click="secretVisible = false">关 闭</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { getIntDictOptions, getStrDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter, formatDate } from '@/utils/formatTime'
import { AttendanceMachineApi, AttendanceMachineVO } from '@/api/attendance/machine'
import { AttendanceGroupApi } from '@/api/attendance/group'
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
  try { await copy(currentMachine.value.deviceSecret); message.success('已复制') } catch { message.error('复制失败') }
}

onMounted(async () => {
  await getList()
})
</script>
