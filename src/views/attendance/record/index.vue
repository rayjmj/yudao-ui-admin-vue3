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
      <el-form-item label="员工" prop="userId">
        <el-input
          v-model="queryParams.userId"
          placeholder="请输入员工 ID"
          clearable
          @keyup.enter="handleQuery"
          class="!w-160px"
        />
      </el-form-item>
      <el-form-item label="考勤组" prop="groupId">
        <el-select
          v-model="queryParams.groupId"
          placeholder="请选择考勤组"
          clearable
          class="!w-200px"
        >
          <el-option
            v-for="item in groupList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="打卡类型" prop="type">
        <el-select
          v-model="queryParams.type"
          placeholder="请选择类型"
          clearable
          class="!w-160px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_CHECK_TYPE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="打卡状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
          clearable
          class="!w-160px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_CHECK_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="日期范围" prop="attendanceDate">
        <el-date-picker
          v-model="queryParams.attendanceDate"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          v-hasPermi="['attendance:record:export']"
          :loading="exportLoading"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="编号" align="center" prop="id" width="80" />
      <el-table-column label="员工" align="center" prop="userName" width="120" />
      <el-table-column label="部门" align="center" prop="deptName" width="120" />
      <el-table-column label="考勤日期" align="center" prop="attendanceDate" width="120">
        <template #default="scope">
          {{ scope.row.attendanceDate?.substring(0, 10) }}
        </template>
      </el-table-column>
      <el-table-column label="打卡类型" align="center" prop="type" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_CHECK_TYPE" :value="scope.row.type" />
        </template>
      </el-table-column>
      <el-table-column label="打卡时间" align="center" prop="checkTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="打卡状态" align="center" prop="status" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_CHECK_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column label="定位结果" align="center" prop="locationResult" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_LOCATION_RESULT" :value="scope.row.locationResult" />
        </template>
      </el-table-column>
      <el-table-column label="打卡地址" align="center" prop="address" min-width="180" />
      <el-table-column label="打卡来源" align="center" prop="source" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_RECORD_SOURCE" :value="scope.row.source" />
        </template>
      </el-table-column>
      <el-table-column label="拍照" align="center" prop="photoUrl" width="80">
        <template #default="scope">
          <el-image
            v-if="scope.row.photoUrl"
            :src="scope.row.photoUrl"
            :preview-src-list="[scope.row.photoUrl]"
            style="width: 40px; height: 40px"
            fit="cover"
          />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" width="120" />
    </el-table>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { AttendanceRecordApi, AttendanceRecordVO } from '@/api/attendance/record'
import { AttendanceGroupApi } from '@/api/attendance/group'
import download from '@/utils/download'

defineOptions({ name: 'AttendanceRecord' })

const message = useMessage()

const loading = ref(true)
const list = ref<AttendanceRecordVO[]>([])
const total = ref(0)
const exportLoading = ref(false)
const groupList = ref<any[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userId: undefined,
  groupId: undefined,
  type: undefined,
  status: undefined,
  attendanceDate: []
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await AttendanceRecordApi.getRecordPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await AttendanceRecordApi.exportRecord(queryParams)
    download.excel(data, '打卡记录.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

onMounted(async () => {
  await getList()
  groupList.value = await AttendanceGroupApi.getGroupSimpleList()
})
</script>
