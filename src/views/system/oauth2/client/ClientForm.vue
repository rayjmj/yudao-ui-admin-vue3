<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="560px" max-height="70vh" scroll>
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="160px"
    >
      <el-form-item :label="t('pageLabels.p090a075b86')" prop="clientId">
        <el-input v-model="formData.clientId" :placeholder="t('pageLabels.p146a2f93f9')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p65f8d895a1')" prop="secret">
        <el-input v-model="formData.secret" :placeholder="t('pageLabels.p3da81e00d5')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p6c19fe0177')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('pageLabels.p445d8859ce')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.pf93d423da3')">
        <UploadImg v-model="formData.logo" :limit="1" height="100px" width="100px" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p92dad4cc1d')">
        <el-input v-model="formData.description" :placeholder="t('pageLabels.pc104eaf5c4')" type="textarea" :rows="3" />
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
      <el-form-item :label="t('pageLabels.paa4907c872')" prop="accessTokenValiditySeconds">
        <el-input-number v-model="formData.accessTokenValiditySeconds" :placeholder="t('pageLabels.pa8be7968c4')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p904a9d4944')" prop="refreshTokenValiditySeconds">
        <el-input-number v-model="formData.refreshTokenValiditySeconds" :placeholder="t('pageLabels.pa8be7968c4')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p3006e441ca')" prop="authorizedGrantTypes">
        <el-select
          v-model="formData.authorizedGrantTypes"
          filterable
          multiple
          :placeholder="t('pageLabels.p7564cd2865')"
          style="width: 500px"
        >
          <el-option
            v-for="dict in getDictOptions(DICT_TYPE.SYSTEM_OAUTH2_GRANT_TYPE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p00e778c519')" prop="scopes">
        <el-select
          v-model="formData.scopes"
          filterable
          multiple
          allow-create
          :placeholder="t('pageLabels.p2e110e3ae0')"
          style="width: 500px"
        >
          <el-option v-for="scope in formData.scopes" :key="scope" :label="scope" :value="scope" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p8f13730a95')" prop="autoApproveScopes">
        <el-select
          v-model="formData.autoApproveScopes"
          filterable
          multiple
          :placeholder="t('pageLabels.p2e110e3ae0')"
          style="width: 500px"
        >
          <el-option v-for="scope in formData.scopes" :key="scope" :label="scope" :value="scope" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p3c3c5137ab')" prop="redirectUris">
        <el-select
          v-model="formData.redirectUris"
          allow-create
          filterable
          multiple
          :placeholder="t('pageLabels.p68c23ca3e6')"
          style="width: 500px"
        >
          <el-option
            v-for="redirectUri in formData.redirectUris"
            :key="redirectUri"
            :label="redirectUri"
            :value="redirectUri"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p560165a6d7')" prop="authorities">
        <el-select
          v-model="formData.authorities"
          allow-create
          filterable
          multiple
          :placeholder="t('pageLabels.p3b039a4c0e')"
          style="width: 500px"
        >
          <el-option
            v-for="authority in formData.authorities"
            :key="authority"
            :label="authority"
            :value="authority"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.pc5ca3950cb')" prop="resourceIds">
        <el-select
          v-model="formData.resourceIds"
          allow-create
          filterable
          multiple
          :placeholder="t('pageLabels.p5405c1e937')"
          style="width: 500px"
        >
          <el-option
            v-for="resourceId in formData.resourceIds"
            :key="resourceId"
            :label="resourceId"
            :value="resourceId"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.pb14734ef19')" prop="additionalInformation">
        <el-input
          v-model="formData.additionalInformation"
          :placeholder="t('pageLabels.p613d70a7d5')"
          type="textarea"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">{{ t('pageLabels.p31f9d85693') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('pageLabels.pd54aeadcbe') }}</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getDictOptions, getIntDictOptions } from '@/utils/dict'
import { CommonStatusEnum } from '@/utils/constants'
import * as ClientApi from '@/api/system/oauth2/client'

defineOptions({ name: 'SystemOAuth2ClientForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  clientId: undefined,
  secret: undefined,
  name: undefined,
  logo: undefined,
  description: undefined,
  status: CommonStatusEnum.ENABLE,
  accessTokenValiditySeconds: 30 * 60,
  refreshTokenValiditySeconds: 30 * 24 * 60,
  redirectUris: [],
  authorizedGrantTypes: [],
  scopes: [],
  autoApproveScopes: [],
  authorities: [],
  resourceIds: [],
  additionalInformation: undefined
})
const formRules = reactive({
  clientId: [{ required: true, message: '客户端编号不能为空', trigger: 'blur' }],
  secret: [{ required: true, message: '客户端密钥不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '应用名不能为空', trigger: 'blur' }],
  logo: [{ required: true, message: '应用图标不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'blur' }],
  accessTokenValiditySeconds: [
    { required: true, message: '访问令牌的有效期不能为空', trigger: 'blur' }
  ],
  refreshTokenValiditySeconds: [
    { required: true, message: '刷新令牌的有效期不能为空', trigger: 'blur' }
  ],
  redirectUris: [{ required: true, message: '可重定向的 URI 地址不能为空', trigger: 'blur' }],
  authorizedGrantTypes: [{ required: true, message: '授权类型不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ClientApi.getOAuth2Client(id)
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
    const data = formData.value as unknown as ClientApi.OAuth2ClientVO
    if (formType.value === 'create') {
      await ClientApi.createOAuth2Client(data)
      message.success(t('common.createSuccess'))
    } else {
      await ClientApi.updateOAuth2Client(data)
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
    clientId: undefined,
    secret: undefined,
    name: undefined,
    logo: undefined,
    description: undefined,
    status: CommonStatusEnum.ENABLE,
    accessTokenValiditySeconds: 30 * 60,
    refreshTokenValiditySeconds: 30 * 24 * 60,
    redirectUris: [],
    authorizedGrantTypes: [],
    scopes: [],
    autoApproveScopes: [],
    authorities: [],
    resourceIds: [],
    additionalInformation: undefined
  }
  formRef.value?.resetFields()
}
</script>
