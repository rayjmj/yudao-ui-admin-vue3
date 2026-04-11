<template>
  <div
    :class="prefixCls"
    class="relative h-[100%] lt-md:px-10px lt-sm:px-10px lt-xl:px-10px lt-xl:px-10px"
  >
    <div class="relative mx-auto h-full flex">
      <div
        :class="`${prefixCls}__left flex-1 relative p-30px lt-xl:hidden overflow-x-hidden overflow-y-auto`"
      >
        <!-- 左上角的 logo + 系统标题 -->
        <div class="relative z-1 flex items-center text-white">
          <img alt="" class="mr-10px h-48px w-48px rounded-full" src="@/assets/imgs/logo.png" />
          <span class="text-20px font-bold tracking-tight">{{ underlineToHump(appStore.getTitle) }}</span>
        </div>
        <!-- 左侧仅保留品牌主视觉（文案由右上角/右侧表单承担，避免重复与拥挤） -->
        <div class="relative z-1 h-[calc(100%-60px)] flex items-center justify-center px-12px">
          <Transition appear enter-active-class="animate__animated animate__bounceInLeft">
            <img
              alt=""
              class="w-full max-w-[400px] h-auto drop-shadow-[0_24px_56px_rgba(0,0,0,0.28)]"
              src="@/assets/svgs/login-box-bg.svg"
            />
          </Transition>
        </div>
      </div>
      <div
        class="relative flex-1 p-30px dark:bg-[var(--login-bg-color)] lt-sm:p-10px overflow-x-hidden overflow-y-auto"
      >
        <!-- 右上角的主题、语言选择 -->
        <div
          class="flex items-center justify-between at-2xl:justify-end at-xl:justify-end"
          style="color: var(--el-text-color-primary)"
        >
          <div class="flex items-center at-2xl:hidden at-xl:hidden">
            <img alt="" class="mr-10px h-48px w-48px rounded-full" src="@/assets/imgs/logo.png" />
            <span class="text-20px font-bold">{{ underlineToHump(appStore.getTitle) }}</span>
          </div>
          <div class="flex items-center justify-end space-x-10px h-48px">
            <ThemeSwitch />
            <LocaleDropdown />
          </div>
        </div>
        <!-- 右边的登录界面 -->
        <Transition appear enter-active-class="animate__animated animate__bounceInRight">
          <div
            class="m-auto h-[calc(100%-60px)] w-full max-w-500px flex items-center justify-center"
          >
            <!-- 账号登录 -->
            <LoginForm class="mx-auto w-full max-w-[380px] h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" />
            <!-- 手机号登录 -->
            <MobileForm class="mx-auto w-full max-w-[380px] h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" />
            <!-- 二维码登录 -->
            <QrCodeForm class="mx-auto w-full max-w-[380px] h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" />
            <!-- 注册 -->
            <RegisterForm class="mx-auto w-full max-w-[380px] h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" />
            <!-- 三方登录 -->
            <SSOLoginVue class="mx-auto w-full max-w-[380px] h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" />
            <!-- 忘记密码 -->
            <ForgetPasswordForm class="mx-auto w-full max-w-[380px] h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" />
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { underlineToHump } from '@/utils'

import { useDesign } from '@/hooks/web/useDesign'
import { useAppStore } from '@/store/modules/app'
import { ThemeSwitch } from '@/layout/components/ThemeSwitch'
import { LocaleDropdown } from '@/layout/components/LocaleDropdown'

import {
  LoginForm,
  MobileForm,
  QrCodeForm,
  RegisterForm,
  SSOLoginVue,
  ForgetPasswordForm
} from './components'

defineOptions({ name: 'Login' })

const appStore = useAppStore()
const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('login')
</script>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-login;

.#{$prefix-cls} {
  overflow: auto;

  &__left {
    color-scheme: dark;
    background-color: #0f1b2e;
    background-image:
      radial-gradient(ellipse 120% 80% at 0% 0%, rgba(56, 189, 248, 0.22) 0%, transparent 52%),
      radial-gradient(ellipse 90% 70% at 100% 100%, rgba(14, 165, 233, 0.14) 0%, transparent 48%),
      linear-gradient(168deg, #1a2f4a 0%, #142a42 42%, #0c1829 100%);
    border-right: 1px solid rgba(255, 255, 255, 0.06);

    &::before {
      position: absolute;
      inset: 0;
      z-index: 0;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
      background-size: 56px 56px;
      background-position: center top;
      mask-image: radial-gradient(ellipse 85% 75% at 50% 40%, #000 20%, transparent 72%);
      pointer-events: none;
      content: '';
    }

    &::after {
      position: absolute;
      inset: 0;
      z-index: 0;
      background: radial-gradient(
        ellipse 55% 45% at 50% 18%,
        rgba(255, 255, 255, 0.09) 0%,
        transparent 65%
      );
      pointer-events: none;
      content: '';
    }
  }
}
</style>

<style lang="scss">
.dark .login-form {
  .el-divider__text {
    background-color: var(--login-bg-color);
  }

  .el-card {
    background-color: var(--login-bg-color);
  }
}
</style>
