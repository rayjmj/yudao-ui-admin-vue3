<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item :label="t('pageLabels.pb834cc010a')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('pageLabels.p76f5524410')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p412f54dc38')">
        <el-input v-model="formData.description" :placeholder="t('pageLabels.pcb8698877e')" type="textarea" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.pc1ee9f0190')" prop="userIds">
        <el-select
          v-model="formData.userIds"
          class="!w-1/1"
          multiple
          filterable
          remote
          reserve-keyword
          :loading="userRemoteLoading"
          :remote-method="onUserRemoteSearch"
          :placeholder="t('pageLabels.p257d2cb4bd')"
          @visible-change="onUserSelectVisible"
        >
          <el-option
            v-for="user in userOptions"
            :key="user.id"
            :label="`${user.nickname}（${user.username}）`"
            :value="user.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p62e951a692')" prop="status">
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
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">{{ t('pageLabels.p31f9d85693') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('pageLabels.pd54aeadcbe') }}</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { CommonStatusEnum } from '@/utils/constants'
import * as UserGroupApi from '@/api/bpm/userGroup'
import * as UserApi from '@/api/system/user'
import type { UserVO } from '@/api/system/user'

defineOptions({ name: 'UserGroupForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  name: undefined,
  description: undefined,
  userIds: undefined,
  status: CommonStatusEnum.ENABLE
})
const formRules = reactive({
  name: [{ required: true, message: '组名不能为空', trigger: 'blur' }],
  description: [{ required: true, message: '描述不能为空', trigger: 'blur' }],
  userIds: [{ required: true, message: '成员不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref
const userOptions = ref<UserVO[]>([])
const userRemoteLoading = ref(false)

const mergeUsersByIds = async (ids: number[] | undefined) => {
  if (!ids?.length) return
  const existing = new Set(userOptions.value.map((u) => u.id))
  for (const id of ids) {
    if (existing.has(id)) continue
    try {
      userOptions.value.push(await UserApi.getUser(id))
      existing.add(id)
    } catch {
      // ignore
    }
  }
}

const onUserRemoteSearch = async (query: string) => {
  userRemoteLoading.value = true
  try {
    const data = await UserApi.getUserPage({
      pageNo: 1,
      pageSize: 20,
      keyword: query || undefined
    })
    const list = data.list || []
    const map = new Map(userOptions.value.map((u) => [u.id, u]))
    for (const u of list) map.set(u.id, u)
    userOptions.value = [...map.values()]
  } finally {
    userRemoteLoading.value = false
  }
}

const onUserSelectVisible = async (open: boolean) => {
  if (open) await mergeUsersByIds(formData.value.userIds)
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  userOptions.value = []
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await UserGroupApi.getUserGroup(id)
      await mergeUsersByIds(formData.value.userIds)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as UserGroupApi.UserGroupVO
    if (formType.value === 'create') {
      await UserGroupApi.createUserGroup(data)
      message.success(t('common.createSuccess'))
    } else {
      await UserGroupApi.updateUserGroup(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    name: undefined,
    description: undefined,
    userIds: undefined,
    status: CommonStatusEnum.ENABLE
  }
  formRef.value?.resetFields()
}
</script>
