<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item :label="t('hr.attendance.group.name')" prop="name">
        <el-input
          v-model="queryParams.name"
          :placeholder="t('hr.attendance.group.searchNamePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('hr.attendance.group.type')" prop="type">
        <el-select
          v-model="queryParams.type"
          :placeholder="t('hr.attendance.group.typePlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_GROUP_TYPE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('hr.attendance.group.status')" prop="status">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('hr.attendance.group.statusPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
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
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['attendance:group:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('hr.attendance.group.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" class="w-full" :show-overflow-tooltip="true">
      <el-table-column :label="t('common.index')" align="center" prop="id" min-width="80" />
      <el-table-column :label="t('hr.attendance.group.name')" align="center" prop="name" min-width="160" />
      <el-table-column :label="t('hr.attendance.group.type')" align="center" prop="type" min-width="120">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_GROUP_TYPE" :value="scope.row.type" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.group.memberCount')" align="center" min-width="120">
        <template #default="scope">
          {{ (scope.row.memberUserIds?.length || 0) + (scope.row.memberDeptIds?.length || 0) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.group.status')" align="center" prop="status" min-width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column
        :label="t('common.createTime')"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        min-width="170"
      />
      <el-table-column :label="t('common.operate')" align="center" min-width="160" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['attendance:group:update']"
          >
            {{ t('action.edit') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['attendance:group:delete']"
          >
            {{ t('action.delete') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗 -->
  <GroupForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { AttendanceGroupApi, AttendanceGroupVO } from '@/api/hr/attendance/group'
import GroupForm from './GroupForm.vue'

defineOptions({ name: 'AttendanceGroup' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<AttendanceGroupVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined,
  type: undefined,
  status: undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await AttendanceGroupApi.getGroupPage(queryParams)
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

const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await AttendanceGroupApi.deleteGroup(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => {
  getList()
})
</script>
