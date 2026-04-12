<script lang="ts" setup>
import { ElMessageBox } from 'element-plus'

import { useDesign } from '@/hooks/web/useDesign'
import { resolveUserAvatarUrl } from '@/utils/avatar'
import { useTagsViewStore } from '@/store/modules/tagsView'
import { useUserStore } from '@/store/modules/user'
import LockDialog from './components/LockDialog.vue'
import LockPage from './components/LockPage.vue'
import { useLockStore } from '@/store/modules/lock'

defineOptions({ name: 'UserInfo' })

const { t } = useI18n()

const { push, replace } = useRouter()

const userStore = useUserStore()

const tagsViewStore = useTagsViewStore()

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('user-info')

const avatarSeed = computed(() => String(userStore.user.id || userStore.user.nickname || '0'))
const avatar = computed(() =>
  resolveUserAvatarUrl(userStore.user.avatar, avatarSeed.value)
)
const userName = computed(() => userStore.user.nickname ?? 'Admin')

// 锁定屏幕
const lockStore = useLockStore()
const getIsLock = computed(() => lockStore.getLockInfo?.isLock ?? false)
const dialogVisible = ref<boolean>(false)
const lockScreen = () => {
  dialogVisible.value = true
}

const loginOut = async () => {
  try {
    await ElMessageBox.confirm(t('common.loginOutMessage'), t('common.reminder'), {
      confirmButtonText: t('common.ok'),
      cancelButtonText: t('common.cancel'),
      type: 'warning'
    })
    await userStore.loginOut()
    tagsViewStore.delAllViews()
    replace('/login?redirect=/index')
  } catch {}
}
const toProfile = async () => {
  push('/user/profile')
}
const toDocument = () => {
  window.open('https://doc.iocoder.cn/')
}
</script>

<template>
  <div class="v-user-info-root">
    <ElDropdown
      class="app-user-info-trigger"
      :class="prefixCls"
      trigger="click"
      popper-class="app-tool-header-popper"
    >
      <div class="flex max-w-[200px] items-center gap-8px">
        <ElAvatar :src="avatar" alt="" class="user-info-avatar rounded-[50%]" />
        <span
          class="user-info-name truncate text-[13px] text-[var(--top-header-text-color)] font-semibold tracking-tight <lg:hidden"
        >
          {{ userName }}
        </span>
      </div>
      <template #dropdown>
        <ElDropdownMenu>
          <ElDropdownItem class="app-user-dropdown-item" @click="toProfile">
            <Icon class="app-user-dropdown-item__icon" icon="ep:user" />
            <span class="app-user-dropdown-item__label">{{ t('common.profile') }}</span>
          </ElDropdownItem>
          <ElDropdownItem class="app-user-dropdown-item" divided @click="lockScreen">
            <Icon class="app-user-dropdown-item__icon" icon="ep:lock" />
            <span class="app-user-dropdown-item__label">{{ t('lock.lockScreen') }}</span>
          </ElDropdownItem>
          <ElDropdownItem
            class="app-user-dropdown-item app-user-dropdown-item--danger"
            divided
            @click="loginOut"
          >
            <Icon class="app-user-dropdown-item__icon" icon="ep:switch-button" />
            <span class="app-user-dropdown-item__label">{{ t('common.loginOut') }}</span>
          </ElDropdownItem>
        </ElDropdownMenu>
      </template>
    </ElDropdown>

    <LockDialog v-if="dialogVisible" v-model="dialogVisible" />

    <teleport to="body">
      <transition name="fade-bottom" mode="out-in">
        <LockPage v-if="getIsLock" />
      </transition>
    </teleport>
  </div>
</template>

<style scoped lang="scss">
/* 单根包裹：父级可合并 class（如 tool-header__user-slot）；min-width 避免 flex 子项撑破省略 */
.v-user-info-root {
  min-width: 0;
}

.app-user-info-trigger {
  margin: 0;
  padding: 3px 12px 3px 5px;
  cursor: pointer;
  border-radius: 999px;
  outline: none;
  transition:
    background-color 0.18s ease,
    box-shadow 0.18s ease;

  &:hover {
    background-color: rgba(15, 23, 42, 0.06);
  }

  &:focus-visible {
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--el-color-primary) 40%, transparent);
  }
}

.user-info-avatar {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border: 2px solid #fff;
  box-shadow:
    0 2px 6px rgba(15, 23, 42, 0.12),
    0 0 0 1px rgba(15, 23, 42, 0.08);
}

html.dark .app-user-info-trigger:hover {
  background-color: rgba(255, 255, 255, 0.08);
}

html.dark .user-info-avatar {
  border-color: rgba(255, 255, 255, 0.22);
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.35),
    0 0 0 1px rgba(255, 255, 255, 0.1);
}

.fade-bottom-enter-active,
.fade-bottom-leave-active {
  transition:
    opacity 0.25s,
    transform 0.3s;
}

.fade-bottom-enter-from {
  opacity: 0;
  transform: translateY(-10%);
}

.fade-bottom-leave-to {
  opacity: 0;
  transform: translateY(10%);
}
</style>
