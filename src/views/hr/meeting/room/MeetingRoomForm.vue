<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="560px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
    >
      <el-form-item :label="t('hr.meeting.form.name')" prop="name">
        <el-input
          v-model="formData.name"
          :placeholder="t('hr.meeting.form.namePlaceholder')"
        />
      </el-form-item>
      <el-form-item :label="t('hr.meeting.form.location')" prop="location">
        <el-input
          v-model="formData.location"
          :placeholder="t('hr.meeting.form.locationPlaceholder')"
        />
      </el-form-item>
      <el-form-item :label="t('hr.meeting.form.capacity')" prop="capacity">
        <el-input-number v-model="formData.capacity" :min="1" :max="500" />
      </el-form-item>
      <el-form-item :label="t('hr.meeting.form.equipment')" prop="equipment">
        <el-input
          v-model="formData.equipment"
          type="textarea"
          :placeholder="t('hr.meeting.form.equipmentPlaceholder')"
        />
      </el-form-item>
      <el-form-item :label="t('hr.meeting.form.needApproval')" prop="needApproval">
        <div class="flex items-center">
          <el-radio-group v-model="formData.needApproval">
            <el-radio :value="false">{{ t('common.no') }}</el-radio>
            <el-radio :value="true">{{ t('common.yes') }}</el-radio>
          </el-radio-group>
          <span class="text-xs text-gray-400 ml-4">
            {{ t('hr.meeting.form.needApprovalTip') }}
          </span>
        </div>
      </el-form-item>
      <el-form-item :label="t('hr.meeting.roomStatus')" prop="status">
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
      <el-form-item :label="t('common.sort')" prop="sort">
        <el-input-number v-model="formData.sort" :min="0" controls-position="right" />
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
import { MeetingRoomApi, MeetingRoomVO } from '@/api/hr/meetingRoom'
import { CommonStatusEnum } from '@/utils/constants'

defineOptions({ name: 'MeetingRoomForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formData = ref<MeetingRoomVO>({
  id: undefined,
  name: '',
  location: '',
  capacity: 10,
  equipment: '',
  needApproval: false,
  status: CommonStatusEnum.ENABLE,
  sort: 0,
  remark: ''
})
/** 用 computed 在语言包与 locale 就绪后再取文案，避免 setup 极早阶段触发 zh-CN→zh 隐式回退告警 */
const formRules = computed(() => ({
  name: [{ required: true, message: t('hr.meeting.form.nameRequired'), trigger: 'blur' }],
  status: [{ required: true, message: t('hr.meeting.form.statusRequired'), trigger: 'change' }]
}))
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? t('hr.meeting.form.add') : t('hr.meeting.form.edit')
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      const data = await MeetingRoomApi.get(id)
      Object.assign(formData.value, data)
    } finally {
      formLoading.value = false
    }
  } else {
    formData.value.status = CommonStatusEnum.ENABLE
    formData.value.sort = 0
    formData.value.capacity = 10
    formData.value.needApproval = false
  }
}

const resetForm = () => {
  formData.value = {
    id: undefined,
    name: '',
    location: '',
    capacity: 10,
    equipment: '',
    needApproval: false,
    status: CommonStatusEnum.ENABLE,
    sort: 0,
    remark: ''
  }
  formRef.value?.resetFields()
}

const emit = defineEmits<{ success: [] }>()
const submitForm = async () => {
  await formRef.value?.validate()
  formLoading.value = true
  try {
    if (formData.value.id) {
      await MeetingRoomApi.update(formData.value)
      message.success(t('common.updateSuccess'))
    } else {
      await MeetingRoomApi.create(formData.value)
      message.success(t('common.createSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

defineExpose({ open })
</script>
