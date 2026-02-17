<template>
  <el-row v-show="getShow" class="login-form mx-[-10px]">
    <el-col :span="24" class="px-10px">
      <LoginFormTitle class="w-full" />
    </el-col>
    <el-col :span="24" class="px-10px">
      <el-card class="mb-10px text-center" shadow="hover">
        <Qrcode v-if="wechatQrUrl" :text="wechatQrUrl" />
        <div v-else-if="loadError" class="py-20px text-gray-500">
          {{ loadError }}
        </div>
        <div v-else class="py-20px text-gray-500">{{ t('login.wechatQrLoading') }}</div>
      </el-card>
      <p class="text-center text-sm text-gray-500">{{ t('login.wechatQrTip') }}</p>
    </el-col>
    <el-col :span="24" class="px-10px">
      <div class="mt-4 w-full">
        <XButton :title="t('login.backLogin')" class="w-full" @click="handleBackLogin()" />
      </div>
    </el-col>
  </el-row>
</template>
<script lang="ts" setup>
import type { RouteLocationNormalizedLoaded } from 'vue-router'

import { getWechatQrLoginUrl } from '@/api/login'
import LoginFormTitle from './LoginFormTitle.vue'
import { LoginStateEnum, useLoginState } from './useLogin'

defineOptions({ name: 'WeChatQrCodeForm' })

const { t } = useI18n()
const { handleBackLogin, getLoginState } = useLoginState()
const getShow = computed(() => unref(getLoginState) === LoginStateEnum.WECHAT_QR_CODE)
const wechatQrUrl = ref('')
const loadError = ref('')

const redirect = ref('')
const { currentRoute } = useRouter()
watch(
  () => currentRoute.value,
  (route: RouteLocationNormalizedLoaded) => {
    redirect.value = (route?.query?.redirect as string) || ''
  },
  { immediate: true }
)

watch(
  getShow,
  async (show) => {
    wechatQrUrl.value = ''
    loadError.value = ''
    if (!show) return
    try {
      const redirectUri =
        location.origin +
        '/social-login?type=32&redirect=' +
        encodeURIComponent(redirect.value || '/')
      const res = await getWechatQrLoginUrl(redirectUri)
      // 后端 CommonResult 返回 { code, data: url }，axios 解包后 res 为响应 body，URL 在 res.data
      wechatQrUrl.value = (typeof res === 'string' ? res : res?.data ?? res?.url) || ''
      if (!wechatQrUrl.value) {
        loadError.value = t('login.wechatQrNotConfigured')
      }
    } catch {
      loadError.value = t('login.wechatQrNotConfigured')
    }
  },
  { immediate: true }
)
</script>
