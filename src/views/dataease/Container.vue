<template>
  <div class="h-full w-full bg-[#f5f7fa]">
    <div v-if="loading" class="h-full w-full flex items-center justify-center">
      <el-result icon="info" :title="t('dataease.container.loadingTitle')" :sub-title="t('dataease.container.loadingSubTitle')" />
    </div>
    <div v-else-if="error" class="h-full w-full flex items-center justify-center">
      <el-result icon="error" :title="t('dataease.container.loadFailedTitle')" :sub-title="error">
        <template #extra>
          <el-button type="primary" @click="loadDataEase">{{ t('dataease.container.retry') }}</el-button>
        </template>
      </el-result>
    </div>
    <iframe
      v-else
      :src="iframeSrc"
      class="h-full w-full border-0"
      allow="fullscreen"
      referrerpolicy="strict-origin-when-cross-origin"
      sandbox="allow-same-origin allow-scripts allow-forms allow-top-navigation"
    ></iframe>
  </div>
</template>

<script lang="ts" setup>
import { getDataEaseAuthorizeUrl } from '@/api/dataease'

defineOptions({ name: 'DataEaseContainer' })

const { t } = useI18n() // 国际化

// DataEase 默认 hash 路由（数据大屏/工作台），仅允许此 target 防止任意跳转
const DATAEASE_DEFAULT_TARGET = '/#/panel'

const route = useRoute()
const loading = ref(false)
const error = ref<string | null>(null)
const iframeSrc = ref('')
const OIDC_STATE_KEY = 'dataease:oidc:state'
const OIDC_NONCE_KEY = 'dataease:oidc:nonce'
const OIDC_POST_LOGIN_PATH_KEY = 'dataease:oidc:post_login_path'

const loadDataEase = async () => {
  if (loading.value) return
  loading.value = true
  error.value = null
  try {
    const rawTarget = (route.query.target as string) || DATAEASE_DEFAULT_TARGET
    const target = rawTarget === DATAEASE_DEFAULT_TARGET ? rawTarget : DATAEASE_DEFAULT_TARGET
    const currentPath = `/dataease/container?target=${encodeURIComponent(target)}`
    sessionStorage.setItem(OIDC_POST_LOGIN_PATH_KEY, currentPath)
    const redirectUri = `${window.location.origin}/dataease-callback`
    const res = await getDataEaseAuthorizeUrl({ target, redirectUri })
    if (!res?.authorizeUrl) {
      throw new Error(t('dataease.container.missingAuthorizeUrl'))
    }
    if (res.state) sessionStorage.setItem(OIDC_STATE_KEY, res.state)
    if (res.nonce) sessionStorage.setItem(OIDC_NONCE_KEY, res.nonce)
    iframeSrc.value = res.authorizeUrl
  } catch (e: any) {
    error.value = e?.message || t('dataease.container.pleaseRetryLater')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDataEase().catch(() => undefined)
})
</script>
