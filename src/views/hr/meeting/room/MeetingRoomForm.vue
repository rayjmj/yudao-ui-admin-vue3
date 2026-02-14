<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="560px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="80px"
      v-loading="formLoading"
    >
      <el-form-item label="名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入会议室名称" />
      </el-form-item>
      <el-form-item label="位置" prop="location">
        <el-input v-model="formData.location" placeholder="如：3楼A区" />
      </el-form-item>
      <el-form-item label="容量" prop="capacity">
        <el-input-number v-model="formData.capacity" :min="1" :max="500" placeholder="人数" />
      </el-form-item>
      <el-form-item label="设备" prop="equipment">
        <el-input v-model="formData.equipment" type="textarea" placeholder="如：投影、白板、电话" />
      </el-form-item>
      <el-form-item label="需要审批" prop="needApproval">
        <div class="flex items-center">
          <el-radio-group v-model="formData.needApproval">
            <el-radio :value="false">否</el-radio>
            <el-radio :value="true">是</el-radio>
          </el-radio-group>
          <span class="text-xs text-gray-400 ml-4">开启后，预订此会议室需要审批</span>
        </div>
      </el-form-item>
      <el-form-item label="状态" prop="status">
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
      <el-form-item label="排序" prop="sort">
        <el-input-number v-model="formData.sort" :min="0" controls-position="right" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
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
const formRules = reactive({
  name: [{ required: true, message: '会议室名称不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增会议室' : '编辑会议室'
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
