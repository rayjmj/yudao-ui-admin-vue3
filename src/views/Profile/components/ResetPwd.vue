<template>
  <div class="profile-form-shell">
    <el-form ref="formRef" :model="password" :rules="rules" class="profile-pwd-form" :label-width="200">
      <el-form-item :label="t('profile.password.oldPassword')" prop="oldPassword">
        <InputPassword v-model="password.oldPassword" />
      </el-form-item>
      <el-form-item :label="t('profile.password.newPassword')" prop="newPassword">
        <InputPassword v-model="password.newPassword" strength />
      </el-form-item>
      <el-form-item :label="t('profile.password.confirmPassword')" prop="confirmPassword">
        <InputPassword v-model="password.confirmPassword" strength />
      </el-form-item>
      <el-form-item class="profile-form-actions profile-form-actions--inline">
        <XButton :title="t('common.save')" type="primary" @click="submit(formRef)" />
        <XButton :title="t('common.reset')" plain @click="reset(formRef)" />
      </el-form-item>
    </el-form>
  </div>
</template>
<script lang="ts" setup>
import type { FormInstance, FormRules } from 'element-plus'

import { InputPassword } from '@/components/InputPassword'
import { updateUserPassword } from '@/api/system/user/profile'

defineOptions({ name: 'ResetPwd' })

const { t } = useI18n()
const message = useMessage()
const formRef = ref<FormInstance>()
const password = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 表单校验
const equalToPassword = (_rule, value, callback) => {
  if (password.newPassword !== value) {
    callback(new Error(t('profile.password.diffPwd')))
  } else {
    callback()
  }
}

const rules = reactive<FormRules>({
  oldPassword: [
    { required: true, message: t('profile.password.oldPwdMsg'), trigger: 'blur' },
    { min: 4, max: 16, message: t('profile.password.pwdRules'), trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: t('profile.password.newPwdMsg'), trigger: 'blur' },
    { min: 4, max: 16, message: t('profile.password.pwdRules'), trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: t('profile.password.cfPwdMsg'), trigger: 'blur' },
    { required: true, validator: equalToPassword, trigger: 'blur' }
  ]
})

const submit = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid) => {
    if (valid) {
      await updateUserPassword(password.oldPassword, password.newPassword)
      message.success(t('common.updateSuccess'))
    }
  })
}

const reset = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.resetFields()
}
</script>

<style scoped lang="scss">
.profile-form-shell {
  width: 100%;
  max-width: min(560px, 100%);
}

:deep(.profile-pwd-form .el-form-item__label) {
  font-weight: 500;
  color: var(--el-text-color-regular);
}

.profile-form-actions--inline {
  :deep(.el-form-item__content) {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
}
</style>
