<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
    >
      <!-- 基本信息 -->
      <el-divider content-position="left">{{ t('hr.attendance.machine.form.baseInfo') }}</el-divider>
      <el-form-item :label="t('hr.attendance.machine.form.deviceName')" prop="name">
        <el-input
          v-model="formData.name"
          :placeholder="t('hr.attendance.machine.form.deviceNamePlaceholder')"
        />
      </el-form-item>
      <el-form-item :label="t('hr.attendance.machine.form.deviceSerial')" prop="serialNumber">
        <el-input
          v-model="formData.serialNumber"
          :placeholder="t('hr.attendance.machine.form.deviceSerialPlaceholder')"
          :disabled="formType === 'update'"
        />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.attendance.machine.form.deviceBrand')" prop="brand">
            <el-select
              v-model="formData.brand"
              :placeholder="t('common.selectText')"
              class="!w-1/1"
              @change="onBrandChange"
            >
              <el-option
                v-for="dict in getStrDictOptions(DICT_TYPE.ATTENDANCE_MACHINE_BRAND)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.attendance.machine.form.deviceType')" prop="deviceType">
            <el-select
              v-model="formData.deviceType"
              :placeholder="t('common.selectText')"
              class="!w-1/1"
            >
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_MACHINE_TYPE)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('hr.attendance.machine.form.group')" prop="groupId">
        <el-select
          v-model="formData.groupId"
          :placeholder="t('hr.attendance.machine.form.groupPlaceholder')"
          clearable
          class="!w-1/1"
        >
          <el-option v-for="item in groupList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>

      <!-- 数据同步配置 -->
      <el-divider content-position="left">{{ t('hr.attendance.machine.form.syncConfig') }}</el-divider>
      <el-form-item :label="t('hr.attendance.machine.form.syncProtocol')" prop="syncProtocol">
        <el-select
          v-model="formData.syncProtocol"
          :placeholder="t('hr.attendance.machine.form.syncProtocol')"
          class="!w-1/1"
        >
          <el-option v-for="opt in protocolOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>

      <!-- 协议说明提示 -->
      <el-form-item v-if="protocolTip">
        <el-alert :title="protocolTip.title" :description="protocolTip.desc" type="info" :closable="false" show-icon />
      </el-form-item>

      <el-row :gutter="20" v-if="showDeviceConnection">
        <el-col :span="14">
          <el-form-item :label="t('hr.attendance.machine.form.deviceAddress')" prop="deviceAddress">
            <el-input
              v-model="formData.deviceAddress"
              :placeholder="t('hr.attendance.machine.form.deviceAddressPlaceholder')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="10">
          <el-form-item :label="t('hr.attendance.machine.form.devicePort')" prop="devicePort">
            <el-input-number v-model="formData.devicePort" :min="1" :max="65535" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item v-if="showDeviceConnection" :label="t('hr.attendance.machine.form.commPassword')" prop="commPassword">
        <el-input
          v-model="formData.commPassword"
          :placeholder="t('hr.attendance.machine.form.commPasswordPlaceholder')"
        />
      </el-form-item>
      <el-form-item :label="t('hr.attendance.machine.form.userMapping')" prop="userMappingType">
        <el-radio-group v-model="formData.userMappingType">
          <el-radio value="user_id">{{ t('hr.attendance.machine.form.mappingUserId') }}</el-radio>
          <el-radio value="work_no">{{ t('hr.attendance.machine.form.mappingWorkNo') }}</el-radio>
        </el-radio-group>
      </el-form-item>

      <!-- 安装信息 -->
      <el-divider content-position="left">{{ t('hr.attendance.machine.form.installInfo') }}</el-divider>
      <el-form-item :label="t('hr.attendance.machine.form.installLocation')" prop="location">
        <el-input
          v-model="formData.location"
          :placeholder="t('hr.attendance.machine.form.installLocationPlaceholder')"
        />
      </el-form-item>
      <el-form-item :label="t('hr.attendance.machine.form.ipAddress')" prop="ipAddress">
        <el-input
          v-model="formData.ipAddress"
          :placeholder="t('hr.attendance.machine.form.ipAddressPlaceholder')"
        />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.attendance.machine.form.longitude')" prop="longitude">
            <el-input-number v-model="formData.longitude" :precision="6" :step="0.000001" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.attendance.machine.form.latitude')" prop="latitude">
            <el-input-number v-model="formData.latitude" :precision="6" :step="0.000001" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('hr.attendance.machine.form.firmwareVersion')" prop="firmwareVersion">
        <el-input
          v-model="formData.firmwareVersion"
          :placeholder="t('hr.attendance.machine.form.firmwareVersionPlaceholder')"
        />
      </el-form-item>
      <el-form-item :label="t('hr.attendance.machine.form.remark')" prop="remark">
        <el-input
          v-model="formData.remark"
          type="textarea"
          :placeholder="t('hr.attendance.machine.form.remark')"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">
        {{ t('common.ok') }}
      </el-button>
      <el-button @click="dialogVisible = false">
        {{ t('common.cancel') }}
      </el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { getIntDictOptions, getStrDictOptions, DICT_TYPE } from '@/utils/dict'
import { AttendanceMachineApi, AttendanceMachineVO } from '@/api/hr/attendance/machine'
import { AttendanceGroupApi } from '@/api/hr/attendance/group'

defineOptions({ name: 'AttendanceMachineForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<any>({
  id: undefined,
  name: undefined,
  serialNumber: undefined,
  deviceType: 2,
  brand: 'zkteco',
  syncProtocol: 'adms',
  deviceAddress: undefined,
  devicePort: 4370,
  commPassword: '0',
  groupId: undefined,
  location: undefined,
  ipAddress: undefined,
  latitude: undefined,
  longitude: undefined,
  userMappingType: 'user_id',
  firmwareVersion: undefined,
  remark: undefined
})
const formRules = reactive({
  name: [{ required: true, message: t('hr.attendance.machine.form.nameRequired'), trigger: 'blur' }],
  serialNumber: [{ required: true, message: t('hr.attendance.machine.form.serialRequired'), trigger: 'blur' }],
  deviceType: [{ required: true, message: t('hr.attendance.machine.form.typeRequired'), trigger: 'change' }],
  brand: [{ required: true, message: t('hr.attendance.machine.form.brandRequired'), trigger: 'change' }]
})
const formRef = ref()
const groupList = ref<any[]>([])

// 根据品牌推荐协议选项（对齐企业微信支持的主流品牌）
const BRAND_PROTOCOL_MAP: Record<string, { value: string; label: string }[]> = {
  deli: [
    { value: 'webhook', label: 'HTTP Webhook 回调（推荐）' },
    { value: 'adms', label: 'ADMS 推送（部分型号支持）' },
    { value: 'api_push', label: '标准 API' }
  ],
  zkteco: [
    { value: 'adms', label: 'ADMS 推送（推荐，设备主动推送数据到服务端）' },
    { value: 'pull_sdk', label: 'SDK 拉取（服务端主动连接设备获取数据）' },
    { value: 'api_push', label: '标准 API（通过本系统 JSON 接口）' }
  ],
  hikvision: [
    { value: 'webhook', label: 'HTTP Webhook 回调（推荐，设备推送事件）' },
    { value: 'isapi', label: 'ISAPI 事件订阅' },
    { value: 'api_push', label: '标准 API' }
  ],
  dahua: [
    { value: 'webhook', label: 'HTTP Webhook 回调（推荐）' },
    { value: 'api_push', label: '标准 API' }
  ],
  uniubi: [
    { value: 'webhook', label: 'HTTP Webhook 回调（推荐）' },
    { value: 'api_push', label: '标准 API' }
  ],
  anviz: [
    { value: 'webhook', label: 'HTTP Webhook 回调（推荐）' },
    { value: 'api_push', label: '标准 API' }
  ],
  uniview: [
    { value: 'webhook', label: 'HTTP Webhook 回调（推荐）' },
    { value: 'api_push', label: '标准 API' }
  ],
  '10moons': [
    { value: 'webhook', label: 'HTTP Webhook 回调' },
    { value: 'adms', label: 'ADMS 推送（部分型号支持）' },
    { value: 'api_push', label: '标准 API' }
  ],
  comet: [
    { value: 'adms', label: 'ADMS 推送（兼容中控协议）' },
    { value: 'api_push', label: '标准 API' }
  ],
  hysoon: [
    { value: 'adms', label: 'ADMS 推送（兼容中控协议）' },
    { value: 'api_push', label: '标准 API' }
  ],
  presp: [
    { value: 'api_push', label: '标准 API 推送' },
    { value: 'webhook', label: 'HTTP Webhook 回调' }
  ],
  dingtalk: [
    { value: 'api_push', label: '钉钉 API 同步' }
  ],
  generic: [
    { value: 'api_push', label: '标准 JSON API 推送' },
    { value: 'webhook', label: 'HTTP Webhook 回调' },
    { value: 'adms', label: 'ADMS 推送（兼容中控协议的设备）' }
  ]
}

// 协议配置说明
const PROTOCOL_TIPS: Record<string, { title: string; desc: string }> = {
  adms: {
    title: '中控 ADMS 协议配置说明',
    desc: '在考勤机上进入「通讯设置」→「云服务器设置」，服务器地址填写：http://你的域名/attendance/adms/cdata 。支持 ZKTeco 全系列、得力/天敏/科密/浩顺部分型号（兼容 ADMS 协议）。'
  },
  pull_sdk: {
    title: 'SDK 拉取模式配置说明',
    desc: '需要填写设备 IP 和端口（中控默认端口 4370），系统定时连接设备拉取数据。请确保服务端和设备在同一网络内。'
  },
  webhook: {
    title: 'Webhook 回调配置说明',
    desc: '在设备 Web 管理页面配置回调地址：http://你的域名/attendance/webhook/{设备序列号} 。海康在「HTTP监听」配置，大华在「报警中心→HTTP报警」配置，得力/宇泛/安威士/宇视在设备管理后台的「事件推送」或「回调设置」中配置。'
  },
  isapi: {
    title: '海康 ISAPI 配置说明',
    desc: '需填写设备 IP 和端口（默认 80），系统通过 ISAPI 协议订阅设备事件。需要设备管理员账号密码。'
  },
  api_push: {
    title: '标准 API 推送',
    desc: '设备通过本系统提供的 JSON 接口推送数据。接口：POST /attendance/machine-open/push ，使用序列号+密钥认证。适用于所有品牌，可通过中间件或二次开发对接。'
  }
}

const protocolOptions = computed(() => {
  return BRAND_PROTOCOL_MAP[formData.value.brand] || BRAND_PROTOCOL_MAP['generic']
})

const protocolTip = computed(() => {
  return PROTOCOL_TIPS[formData.value.syncProtocol] || null
})

const showDeviceConnection = computed(() => {
  return ['pull_sdk', 'isapi'].includes(formData.value.syncProtocol)
})

const onBrandChange = () => {
  const options = protocolOptions.value
  if (options.length > 0) {
    formData.value.syncProtocol = options[0].value
  }
  // 根据品牌设置默认端口和通信密码
  const brand = formData.value.brand
  if (brand === 'zkteco' || brand === 'comet' || brand === 'hysoon') {
    formData.value.devicePort = 4370
    formData.value.commPassword = '0'
  } else if (brand === 'hikvision' || brand === 'dahua' || brand === 'uniview') {
    formData.value.devicePort = 80
  } else if (brand === 'deli') {
    formData.value.devicePort = 8080
  }
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  groupList.value = await AttendanceGroupApi.getGroupSimpleList()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await AttendanceMachineApi.getMachine(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as AttendanceMachineVO
    if (formType.value === 'create') {
      await AttendanceMachineApi.createMachine(data)
      message.success(t('common.createSuccess'))
    } else {
      await AttendanceMachineApi.updateMachine(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const resetForm = () => {
  formData.value = {
    id: undefined,
    name: undefined,
    serialNumber: undefined,
    deviceType: 2,
    brand: 'zkteco',
    syncProtocol: 'adms',
    deviceAddress: undefined,
    devicePort: 4370,
    commPassword: '0',
    groupId: undefined,
    location: undefined,
    ipAddress: undefined,
    latitude: undefined,
    longitude: undefined,
    userMappingType: 'user_id',
    firmwareVersion: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
