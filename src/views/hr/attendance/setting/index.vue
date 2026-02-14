<template>
  <ContentWrap>
    <el-tabs v-model="activeTab">
      <!-- 班次管理 -->
      <el-tab-pane label="班次管理" name="shift">
        <div class="mb-16px">
          <el-select
            v-model="currentGroupId"
            placeholder="请选择考勤组"
            class="!w-240px mr-10px"
            @change="loadShifts"
          >
            <el-option
              v-for="item in groupList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
          <el-button
            type="primary"
            plain
            :disabled="!currentGroupId"
            @click="openShiftForm('create')"
            v-hasPermi="['attendance:shift:create']"
          >
            <Icon icon="ep:plus" class="mr-5px" /> 新增班次
          </el-button>
        </div>
        <el-table v-loading="shiftLoading" :data="shiftList" :stripe="true" border>
          <el-table-column label="班次名称" align="center" prop="name" />
          <el-table-column label="上班时间" align="center" prop="checkInTime" />
          <el-table-column label="最早打卡" align="center" prop="checkInStart" />
          <el-table-column label="最晚打卡" align="center" prop="checkInEnd" />
          <el-table-column label="下班时间" align="center" prop="checkOutTime" />
          <el-table-column label="最早打卡" align="center" prop="checkOutStart" />
          <el-table-column label="最晚打卡" align="center" prop="checkOutEnd" />
          <el-table-column label="弹性(分)" align="center" prop="flexibleMinutes" width="90" />
          <el-table-column label="操作" align="center" width="150">
            <template #default="scope">
              <el-button link type="primary" @click="openShiftForm('update', scope.row)">
                编辑
              </el-button>
              <el-button link type="danger" @click="handleDeleteShift(scope.row.id)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- 打卡地点管理 -->
      <el-tab-pane label="打卡地点" name="location">
        <div class="mb-16px">
          <el-select
            v-model="currentGroupId"
            placeholder="请选择考勤组"
            class="!w-240px mr-10px"
            @change="loadLocations"
          >
            <el-option
              v-for="item in groupList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
          <el-button
            type="primary"
            plain
            :disabled="!currentGroupId"
            @click="openLocationForm('create')"
            v-hasPermi="['attendance:location:create']"
          >
            <Icon icon="ep:plus" class="mr-5px" /> 新增地点
          </el-button>
        </div>
        <el-table v-loading="locationLoading" :data="locationList" :stripe="true" border>
          <el-table-column label="地点名称" align="center" prop="name" />
          <el-table-column label="地址" align="center" prop="address" min-width="200" />
          <el-table-column label="经度" align="center" prop="longitude" width="120" />
          <el-table-column label="纬度" align="center" prop="latitude" width="120" />
          <el-table-column label="范围(米)" align="center" prop="radius" width="90" />
          <el-table-column label="操作" align="center" width="150">
            <template #default="scope">
              <el-button link type="primary" @click="openLocationForm('update', scope.row)">
                编辑
              </el-button>
              <el-button link type="danger" @click="handleDeleteLocation(scope.row.id)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- 防作弊配置 -->
      <el-tab-pane label="防作弊配置" name="antiCheat">
        <div class="mb-16px">
          <el-select
            v-model="currentGroupId"
            placeholder="请选择考勤组"
            class="!w-240px"
            @change="loadAntiCheat"
          >
            <el-option
              v-for="item in groupList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </div>
        <el-form
          v-if="currentGroupId"
          ref="antiCheatFormRef"
          :model="antiCheatForm"
          label-width="140px"
          v-loading="antiCheatLoading"
          class="max-w-600px"
        >
          <el-form-item label="拍照打卡">
            <el-switch v-model="antiCheatForm.requirePhoto" />
          </el-form-item>
          <el-form-item label="模拟定位检测">
            <el-switch v-model="antiCheatForm.detectMockLocation" />
          </el-form-item>
          <el-form-item label="允许PC打卡">
            <el-switch v-model="antiCheatForm.allowPcCheck" />
          </el-form-item>
          <el-form-item label="设备数量限制">
            <el-switch v-model="antiCheatForm.limitDevice" />
          </el-form-item>
          <el-form-item v-if="antiCheatForm.limitDevice" label="最大设备数">
            <el-input-number v-model="antiCheatForm.maxDeviceCount" :min="1" :max="5" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="saveAntiCheat" :loading="antiCheatSaving">
              保存配置
            </el-button>
          </el-form-item>
        </el-form>
        <div v-else class="text-center text-gray-400 py-40px">请先选择考勤组</div>
      </el-tab-pane>
    </el-tabs>
  </ContentWrap>

  <!-- 班次表单弹窗 -->
  <Dialog :title="shiftDialogTitle" v-model="shiftDialogVisible" width="500px">
    <el-form ref="shiftFormRef" :model="shiftForm" :rules="shiftRules" label-width="100px">
      <el-form-item label="班次名称" prop="name">
        <el-input v-model="shiftForm.name" placeholder="请输入班次名称" />
      </el-form-item>
      <el-form-item label="上班时间" prop="checkInTime">
        <el-time-picker v-model="shiftForm.checkInTime" format="HH:mm" value-format="HH:mm" placeholder="选择时间" />
      </el-form-item>
      <el-form-item label="最早打卡" prop="checkInStart">
        <el-time-picker v-model="shiftForm.checkInStart" format="HH:mm" value-format="HH:mm" placeholder="选择时间" />
      </el-form-item>
      <el-form-item label="最晚打卡" prop="checkInEnd">
        <el-time-picker v-model="shiftForm.checkInEnd" format="HH:mm" value-format="HH:mm" placeholder="选择时间" />
      </el-form-item>
      <el-form-item label="下班时间" prop="checkOutTime">
        <el-time-picker v-model="shiftForm.checkOutTime" format="HH:mm" value-format="HH:mm" placeholder="选择时间" />
      </el-form-item>
      <el-form-item label="最早打卡" prop="checkOutStart">
        <el-time-picker v-model="shiftForm.checkOutStart" format="HH:mm" value-format="HH:mm" placeholder="选择时间" />
      </el-form-item>
      <el-form-item label="最晚打卡" prop="checkOutEnd">
        <el-time-picker v-model="shiftForm.checkOutEnd" format="HH:mm" value-format="HH:mm" placeholder="选择时间" />
      </el-form-item>
      <el-form-item label="弹性分钟" prop="flexibleMinutes">
        <el-input-number v-model="shiftForm.flexibleMinutes" :min="0" :max="120" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitShift" type="primary" :loading="shiftSaving">确 定</el-button>
      <el-button @click="shiftDialogVisible = false">取 消</el-button>
    </template>
  </Dialog>

  <!-- 地点表单弹窗 -->
  <Dialog :title="locationDialogTitle" v-model="locationDialogVisible" width="500px">
    <el-form ref="locationFormRef" :model="locationForm" :rules="locationRules" label-width="100px">
      <el-form-item label="地点名称" prop="name">
        <el-input v-model="locationForm.name" placeholder="请输入地点名称" />
      </el-form-item>
      <el-form-item label="详细地址" prop="address">
        <el-input v-model="locationForm.address" placeholder="请输入地址" />
      </el-form-item>
      <el-form-item label="经度" prop="longitude">
        <el-input-number v-model="locationForm.longitude" :precision="6" :step="0.000001" class="!w-1/1" />
      </el-form-item>
      <el-form-item label="纬度" prop="latitude">
        <el-input-number v-model="locationForm.latitude" :precision="6" :step="0.000001" class="!w-1/1" />
      </el-form-item>
      <el-form-item label="范围(米)" prop="radius">
        <el-input-number v-model="locationForm.radius" :min="50" :max="5000" :step="50" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitLocation" type="primary" :loading="locationSaving">确 定</el-button>
      <el-button @click="locationDialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { AttendanceGroupApi } from '@/api/attendance/group'
import { AttendanceShiftApi, AttendanceShiftVO } from '@/api/attendance/shift'
import { AttendanceLocationApi, AttendanceLocationVO } from '@/api/attendance/location'
import { AttendanceAntiCheatApi } from '@/api/attendance/antiCheat'

defineOptions({ name: 'AttendanceSetting' })

const message = useMessage()
const { t } = useI18n()

const activeTab = ref('shift')
const currentGroupId = ref<number>()
const groupList = ref<any[]>([])

// ==================== 班次管理 ====================
const shiftLoading = ref(false)
const shiftList = ref<AttendanceShiftVO[]>([])
const shiftDialogVisible = ref(false)
const shiftDialogTitle = ref('')
const shiftSaving = ref(false)
const shiftForm = ref<any>({})
const shiftFormRef = ref()
const shiftRules = reactive({
  name: [{ required: true, message: '班次名称不能为空', trigger: 'blur' }],
  checkInTime: [{ required: true, message: '上班时间不能为空', trigger: 'change' }],
  checkOutTime: [{ required: true, message: '下班时间不能为空', trigger: 'change' }]
})

const loadShifts = async () => {
  if (!currentGroupId.value) return
  shiftLoading.value = true
  try {
    shiftList.value = await AttendanceShiftApi.getShiftList(currentGroupId.value)
  } finally {
    shiftLoading.value = false
  }
}

const openShiftForm = (type: string, row?: any) => {
  shiftDialogTitle.value = type === 'create' ? '新增班次' : '编辑班次'
  if (row) {
    shiftForm.value = { ...row }
  } else {
    shiftForm.value = {
      groupId: currentGroupId.value,
      name: '',
      checkInTime: '09:00',
      checkInStart: '07:00',
      checkInEnd: '10:00',
      checkOutTime: '18:00',
      checkOutStart: '17:00',
      checkOutEnd: '23:00',
      flexibleMinutes: 0
    }
  }
  shiftDialogVisible.value = true
}

const submitShift = async () => {
  await shiftFormRef.value.validate()
  shiftSaving.value = true
  try {
    if (shiftForm.value.id) {
      await AttendanceShiftApi.updateShift(shiftForm.value)
      message.success(t('common.updateSuccess'))
    } else {
      await AttendanceShiftApi.createShift(shiftForm.value)
      message.success(t('common.createSuccess'))
    }
    shiftDialogVisible.value = false
    await loadShifts()
  } finally {
    shiftSaving.value = false
  }
}

const handleDeleteShift = async (id: number) => {
  try {
    await message.delConfirm()
    await AttendanceShiftApi.deleteShift(id)
    message.success(t('common.delSuccess'))
    await loadShifts()
  } catch {}
}

// ==================== 打卡地点管理 ====================
const locationLoading = ref(false)
const locationList = ref<AttendanceLocationVO[]>([])
const locationDialogVisible = ref(false)
const locationDialogTitle = ref('')
const locationSaving = ref(false)
const locationForm = ref<any>({})
const locationFormRef = ref()
const locationRules = reactive({
  name: [{ required: true, message: '地点名称不能为空', trigger: 'blur' }],
  address: [{ required: true, message: '地址不能为空', trigger: 'blur' }],
  longitude: [{ required: true, message: '经度不能为空', trigger: 'blur' }],
  latitude: [{ required: true, message: '纬度不能为空', trigger: 'blur' }],
  radius: [{ required: true, message: '范围不能为空', trigger: 'blur' }]
})

const loadLocations = async () => {
  if (!currentGroupId.value) return
  locationLoading.value = true
  try {
    locationList.value = await AttendanceLocationApi.getLocationList(currentGroupId.value)
  } finally {
    locationLoading.value = false
  }
}

const openLocationForm = (type: string, row?: any) => {
  locationDialogTitle.value = type === 'create' ? '新增地点' : '编辑地点'
  if (row) {
    locationForm.value = { ...row }
  } else {
    locationForm.value = {
      groupId: currentGroupId.value,
      name: '',
      address: '',
      longitude: 116.397428,
      latitude: 39.90923,
      radius: 500
    }
  }
  locationDialogVisible.value = true
}

const submitLocation = async () => {
  await locationFormRef.value.validate()
  locationSaving.value = true
  try {
    if (locationForm.value.id) {
      await AttendanceLocationApi.updateLocation(locationForm.value)
      message.success(t('common.updateSuccess'))
    } else {
      await AttendanceLocationApi.createLocation(locationForm.value)
      message.success(t('common.createSuccess'))
    }
    locationDialogVisible.value = false
    await loadLocations()
  } finally {
    locationSaving.value = false
  }
}

const handleDeleteLocation = async (id: number) => {
  try {
    await message.delConfirm()
    await AttendanceLocationApi.deleteLocation(id)
    message.success(t('common.delSuccess'))
    await loadLocations()
  } catch {}
}

// ==================== 防作弊配置 ====================
const antiCheatLoading = ref(false)
const antiCheatSaving = ref(false)
const antiCheatForm = ref<any>({
  requirePhoto: false,
  detectMockLocation: true,
  allowPcCheck: false,
  limitDevice: false,
  maxDeviceCount: 1
})
const antiCheatFormRef = ref()

const loadAntiCheat = async () => {
  if (!currentGroupId.value) return
  antiCheatLoading.value = true
  try {
    const data = await AttendanceAntiCheatApi.getAntiCheat(currentGroupId.value)
    if (data) {
      antiCheatForm.value = data
    }
  } finally {
    antiCheatLoading.value = false
  }
}

const saveAntiCheat = async () => {
  antiCheatSaving.value = true
  try {
    antiCheatForm.value.groupId = currentGroupId.value
    await AttendanceAntiCheatApi.updateAntiCheat(antiCheatForm.value)
    message.success('保存成功')
  } finally {
    antiCheatSaving.value = false
  }
}

/** 初始化 */
onMounted(async () => {
  groupList.value = await AttendanceGroupApi.getGroupSimpleList()
})
</script>
