<template>
  <div class="h-full w-full flex items-center justify-center">
    <el-result
      :icon="statusIcon"
      :title="statusTitle"
      :sub-title="statusSubTitle"
    >
      <template #extra>
        <el-button type="primary" @click="goNext">{{ t('dataease.callback.continue') }}</el-button>
      </template>
    </el-result>
  </div>
</template>

<script lang="ts" setup>
import * as authUtil from '@/utils/auth'
import { callbackLogin } from '@/api/dataease'

defineOptions({ name: 'DataEaseCallback' })

const { t } = useI18n() // 国际化

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const callbackError = ref<string | null>(null)
const OIDC_STATE_KEY = 'dataease:oidc:state'
const OIDC_NONCE_KEY = 'dataease:oidc:nonce'
const OIDC_POST_LOGIN_PATH_KEY = 'dataease:oidc:post_login_path'

const hasError = computed(() => Boolean(route.query.error) || Boolean(callbackError.value))
const statusIcon = computed(() => (hasError.value ? 'error' : 'success'))
const statusTitle = computed(() => (hasError.value ? t('dataease.callback.loginFailedTitle') : t('dataease.callback.loginSuccessTitle')))
const statusSubTitle = computed(() => {
  if (loading.value) return t('dataease.callback.verifyingLogin')
  if (!hasError.value) return t('dataease.callback.redirecting')
  if (callbackError.value) return callbackError.value
  return String(route.query.error_description || route.query.error || t('dataease.callback.pleaseRetryLater'))
})

const goNext = () => {
  const redirect =
    (route.query.redirect as string) ||
    sessionStorage.getItem(OIDC_POST_LOGIN_PATH_KEY) ||
    '/dataease/container'
  sessionStorage.removeItem(OIDC_POST_LOGIN_PATH_KEY)
  if (window.top && window.top !== window.self) {
    window.top.location.href = `${window.location.origin}${redirect}`
    return
  }
  router.replace(redirect)
}

const doCallbackLogin = async () => {
  const code = route.query.code as string
  const state = route.query.state as string
  if (!code || !state) return
  loading.value = true
  try {
    const expectedState = sessionStorage.getItem(OIDC_STATE_KEY)
    const expectedNonce = sessionStorage.getItem(OIDC_NONCE_KEY)
    const nonce = expectedNonce || (route.query.nonce as string) || ''
    if (expectedState && expectedState !== state) {
      throw new Error(t('dataease.callback.stateMismatch'))
    }
    if (!nonce) {
      throw new Error(t('dataease.callback.nonceMissing'))
    }
    if (expectedNonce && expectedNonce !== nonce) {
      throw new Error(t('dataease.callback.nonceMismatch'))
    }
    const redirectUri = `${window.location.origin}/dataease-callback`
    const resp = await callbackLogin({ code, state, nonce, redirectUri })
    authUtil.setToken({
      accessToken: resp.accessToken,
      refreshToken: resp.refreshToken
    })
    if (resp.tenantId != null) {
      authUtil.setTenantId(resp.tenantId)
    }
    sessionStorage.removeItem(OIDC_STATE_KEY)
    sessionStorage.removeItem(OIDC_NONCE_KEY)
  } catch (error: any) {
    callbackError.value = String(error?.message || t('dataease.callback.callbackLoginFailed'))
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await doCallbackLogin().catch(() => undefined)
  if (!hasError.value) {
    goNext()
  }
})
</script>
