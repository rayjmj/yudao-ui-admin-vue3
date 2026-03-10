<template>
  <el-row v-show="getShow" class="login-form mx-[-10px]">
    <el-col :span="24" class="px-10px">
      <LoginFormTitle class="w-full" />
    </el-col>
    <el-col :span="24" class="px-10px">
      <el-card class="mb-10px text-center" shadow="hover">
        <Qrcode v-if="qrText" :logo="logoImg" :text="qrText" />
        <div v-else class="py-20px text-gray-500">{{ t('login.qrcodeLoading') }}</div>
      </el-card>
    </el-col>
    <el-divider class="enter-x">{{ t('login.qrcode') }}</el-divider>
    <el-col :span="24" class="px-10px">
      <div class="mt-4 w-full">
        <XButton :title="t('login.backLogin')" class="w-full" @click="handleBackLogin()" />
      </div>
    </el-col>
  </el-row>
</template>
<script lang="ts" setup>
import type { RouteLocationNormalizedLoaded } from 'vue-router'

import logoImg from '@/assets/imgs/logo.png'

import { setToken } from '@/utils/auth'
import { usePermissionStore } from '@/store/modules/permission'
import { createScanLoginTicket, pollScanLogin } from '@/api/login'
import LoginFormTitle from './LoginFormTitle.vue'
import { LoginStateEnum, useLoginState } from './useLogin'
import { ElLoading } from 'element-plus'

defineOptions({ name: 'QrCodeForm' })

const { t } = useI18n()
const { handleBackLogin, getLoginState } = useLoginState()
const { currentRoute, push } = useRouter()
const permissionStore = usePermissionStore()
const getShow = computed(() => unref(getLoginState) === LoginStateEnum.QR_CODE)
const ticketId = ref<string>('')
const redirect = ref<string>('')
const qrText = computed(() =>
  ticketId.value ? `yudaoapp://scan-login?ticketId=${ticketId.value}` : ''
)

let pollTimer: ReturnType<typeof setInterval> | null = null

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
    if (pollTimer) {
      clearInterval(pollTimer)
      pollTimer = null
    }
    if (!show) {
      ticketId.value = ''
      return
    }
    try {
      ticketId.value = await createScanLoginTicket()
      startPoll()
    } catch {
      ticketId.value = ''
    }
  },
  { immediate: true }
)

function startPoll() {
  if (!ticketId.value) return
  pollTimer = setInterval(async () => {
    if (!ticketId.value) return
    try {
      const res = await pollScanLogin(ticketId.value)
      if (res.status === 'confirmed' && res.accessToken && res.refreshToken) {
        if (pollTimer) {
          clearInterval(pollTimer)
          pollTimer = null
        }
        ElLoading.service({
          lock: true,
          text: t('login.loadingText'),
          background: 'rgba(0, 0, 0, 0.7)'
        })
        setToken({ accessToken: res.accessToken, refreshToken: res.refreshToken })
        push({ path: redirect.value || '/' || permissionStore.addRouters[0]?.path })
        setTimeout(() => {
          const loadingInstance = ElLoading.service()
          loadingInstance.close()
        }, 400)
      } else if (res.status === 'expired') {
        if (pollTimer) {
          clearInterval(pollTimer)
          pollTimer = null
        }
        ticketId.value = ''
      }
    } catch {
      // ignore poll errors
    }
  }, 2000)
}

onUnmounted(() => {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
})
</script>
