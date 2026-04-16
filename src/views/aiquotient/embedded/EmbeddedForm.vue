<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="700">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入名称" />
      </el-form-item>
      <el-form-item label="数据源" prop="datasourceId">
        <el-select v-model="formData.datasourceId" placeholder="请选择数据源" clearable class="!w-full">
          <el-option v-for="item in datasourceList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="模型ID" prop="modelId">
        <el-input-number
          v-model="formData.modelId"
          controls-position="right"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="允许域名" prop="domains">
        <el-input v-model="formData.domains" placeholder="允许域名，逗号分隔" />
      </el-form-item>
      <el-form-item label="欢迎语" prop="welcomeMsg">
        <el-input
          v-model="formData.welcomeMsg"
          type="textarea"
          :rows="3"
          placeholder="请输入欢迎语"
        />
      </el-form-item>
      <el-form-item label="Logo地址" prop="logoUrl">
        <el-input v-model="formData.logoUrl" placeholder="请输入Logo地址" />
      </el-form-item>
      <el-form-item label="主题色" prop="themeColor">
        <el-color-picker v-model="formData.themeColor" />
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
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { AqEmbeddedApi, AqEmbeddedVO } from '@/api/aiquotient/embedded'
import { AqDatasourceApi } from '@/api/aiquotient/datasource'
import { CommonStatusEnum } from '@/utils/constants'

/** 嵌入式助手 表单 */
defineOptions({ name: 'EmbeddedForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  name: '',
  datasourceId: undefined,
  modelId: undefined,
  domains: '',
  welcomeMsg: '',
  logoUrl: '',
  themeColor: '',
  status: CommonStatusEnum.ENABLE
})
const formRules = reactive({
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  datasourceId: [{ required: true, message: '数据源ID不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

// 数据源列表
const datasourceList = ref<any[]>([])
const loadDatasourceList = async () => {
  datasourceList.value = await AqDatasourceApi.getDatasourceList()
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增嵌入式助手' : '编辑嵌入式助手'
  formType.value = type
  resetForm()
  await loadDatasourceList()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await AqEmbeddedApi.getEmbedded(id)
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
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as AqEmbeddedVO
    if (formType.value === 'create') {
      await AqEmbeddedApi.createEmbedded(data)
      message.success(t('common.createSuccess'))
    } else {
      await AqEmbeddedApi.updateEmbedded(data)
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
    name: '',
    datasourceId: undefined,
    modelId: undefined,
    domains: '',
    welcomeMsg: '',
    logoUrl: '',
    themeColor: '',
    status: CommonStatusEnum.ENABLE
  }
  formRef.value?.resetFields()
}
</script>
