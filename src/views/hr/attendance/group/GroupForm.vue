<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
    >
      <el-form-item :label="t('hr.attendance.group.name')" prop="name">
        <el-input
          v-model="formData.name"
          :placeholder="t('hr.attendance.group.form.nameRequired')"
        />
      </el-form-item>
      <el-form-item :label="t('hr.attendance.group.type')" prop="type">
        <el-radio-group v-model="formData.type">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_GROUP_TYPE)"
            :key="dict.value"
            :value="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('hr.attendance.group.form.deptPlaceholder')" prop="memberDeptIds">
        <el-tree-select
          v-model="formData.memberDeptIds"
          :data="deptTree"
          :props="{ label: 'name', value: 'id', children: 'children' }"
          multiple
          filterable
          check-strictly
          :placeholder="t('hr.attendance.group.form.deptPlaceholder')"
          class="!w-1/1"
        />
      </el-form-item>
      <el-form-item :label="t('hr.attendance.group.form.leadersPlaceholder')" prop="leaderUserIds">
        <el-input
          v-model="leaderUserIdsStr"
          :placeholder="t('hr.attendance.group.form.leadersPlaceholder')"
        />
      </el-form-item>
      <el-form-item :label="t('hr.attendance.group.status')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :value="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('hr.attendance.group.form.remark')" prop="remark">
        <el-input
          v-model="formData.remark"
          type="textarea"
          :placeholder="t('hr.attendance.group.form.remarkPlaceholder')"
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
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { AttendanceGroupApi, AttendanceGroupVO } from '@/api/hr/attendance/group'
import { CommonStatusEnum } from '@/utils/constants'
import * as DeptApi from '@/api/system/dept'

defineOptions({ name: 'AttendanceGroupForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<any>({
  id: undefined,
  name: undefined,
  type: 1,
  memberUserIds: [],
  memberDeptIds: [],
  leaderUserIds: [],
  status: CommonStatusEnum.ENABLE,
  remark: undefined
})
const formRules = reactive({
  name: [{ required: true, message: t('hr.attendance.group.form.nameRequired'), trigger: 'blur' }],
  type: [{ required: true, message: t('hr.attendance.group.form.typeRequired'), trigger: 'change' }],
  status: [{ required: true, message: t('hr.attendance.group.form.statusRequired'), trigger: 'change' }]
})
const formRef = ref()
const deptTree = ref<any[]>([])

// 负责人 ID 字符串（逗号分隔）
const leaderUserIdsStr = computed({
  get: () => (formData.value.leaderUserIds || []).join(','),
  set: (val: string) => {
    formData.value.leaderUserIds = val
      .split(',')
      .map((s: string) => parseInt(s.trim()))
      .filter((n: number) => !isNaN(n))
  }
})

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 加载部门树
  deptTree.value = await DeptApi.getSimpleDeptList()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await AttendanceGroupApi.getGroup(id)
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
    const data = formData.value as unknown as AttendanceGroupVO
    if (formType.value === 'create') {
      await AttendanceGroupApi.createGroup(data)
      message.success(t('common.createSuccess'))
    } else {
      await AttendanceGroupApi.updateGroup(data)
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
    type: 1,
    memberUserIds: [],
    memberDeptIds: [],
    leaderUserIds: [],
    status: CommonStatusEnum.ENABLE,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
