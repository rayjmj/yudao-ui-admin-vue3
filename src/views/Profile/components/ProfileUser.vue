<template>
  <div class="profile-user">
    <div class="profile-user__avatar">
      <UserAvatar :img="userInfo?.avatar" @success="handleAvatarSuccess" />
    </div>
    <ul class="profile-user__list">
      <li class="profile-user__row">
        <span class="profile-user__icon-wrap" aria-hidden="true">
          <Icon class="profile-user__icon" icon="ep:user" />
        </span>
        <span class="profile-user__label">{{ t('profile.user.username') }}</span>
        <span class="profile-user__value">{{ userInfo?.username }}</span>
      </li>
      <li class="profile-user__row">
        <span class="profile-user__icon-wrap" aria-hidden="true">
          <Icon class="profile-user__icon" icon="ep:phone" />
        </span>
        <span class="profile-user__label">{{ t('profile.user.mobile') }}</span>
        <span class="profile-user__value">{{ userInfo?.mobile }}</span>
      </li>
      <li class="profile-user__row">
        <span class="profile-user__icon-wrap" aria-hidden="true">
          <Icon class="profile-user__icon" icon="fontisto:email" />
        </span>
        <span class="profile-user__label">{{ t('profile.user.email') }}</span>
        <span class="profile-user__value">{{ userInfo?.email }}</span>
      </li>
      <li class="profile-user__row">
        <span class="profile-user__icon-wrap" aria-hidden="true">
          <Icon class="profile-user__icon" icon="carbon:tree-view-alt" />
        </span>
        <span class="profile-user__label">{{ t('profile.user.dept') }}</span>
        <span class="profile-user__value">{{ userInfo?.dept?.name }}</span>
      </li>
      <li class="profile-user__row">
        <span class="profile-user__icon-wrap" aria-hidden="true">
          <Icon class="profile-user__icon" icon="ep:suitcase" />
        </span>
        <span class="profile-user__label">{{ t('profile.user.posts') }}</span>
        <span class="profile-user__value">
          {{ userInfo?.posts?.map((post) => post.name).join(', ') }}
        </span>
      </li>
      <li class="profile-user__row">
        <span class="profile-user__icon-wrap" aria-hidden="true">
          <Icon class="profile-user__icon" icon="icon-park-outline:peoples" />
        </span>
        <span class="profile-user__label">{{ t('profile.user.roles') }}</span>
        <span class="profile-user__value">
          {{ userInfo?.roles?.map((role) => role.name).join(', ') }}
        </span>
      </li>
      <li class="profile-user__row profile-user__row--last">
        <span class="profile-user__icon-wrap" aria-hidden="true">
          <Icon class="profile-user__icon" icon="ep:calendar" />
        </span>
        <span class="profile-user__label">{{ t('profile.user.createTime') }}</span>
        <span class="profile-user__value">{{ formatDate(userInfo?.createTime) }}</span>
      </li>
    </ul>
  </div>
</template>
<script lang="ts" setup>
import { formatDate } from '@/utils/formatTime'
import UserAvatar from './UserAvatar.vue'
import { useUserStore } from '@/store/modules/user'

import { getUserProfile, ProfileVO } from '@/api/system/user/profile'

defineOptions({ name: 'ProfileUser' })

const { t } = useI18n()
const userStore = useUserStore()
const userInfo = ref({} as ProfileVO)

const getUserInfo = async () => {
  const users = await getUserProfile()
  userInfo.value = users
}

const handleAvatarSuccess = (avatar: string) => {
  if (userInfo.value) {
    userInfo.value.avatar = avatar
  }
}

// 监听 userStore 中头像的变化，同步更新本地 userInfo（兜底逻辑）
watch(
  () => userStore.user.avatar,
  (newAvatar) => {
    if (newAvatar && userInfo.value) {
      userInfo.value.avatar = newAvatar
    }
  }
)

// 暴露刷新方法
defineExpose({
  refresh: getUserInfo
})

onMounted(async () => {
  await getUserInfo()
})
</script>

<style scoped lang="scss">
.profile-user__avatar {
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  width: 100%;
  padding: 4px 0 12px;
  margin-bottom: 4px;
}

.profile-user__list {
  padding: 0;
  margin: 0;
  list-style: none;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 12px;
  background: color-mix(in srgb, var(--el-fill-color-light) 55%, var(--el-bg-color));
}

.profile-user__row {
  display: grid;
  grid-template-columns: 36px 1fr minmax(0, 1.2fr);
  gap: 8px 10px;
  align-items: center;
  min-height: 48px;
  padding: 10px 14px 10px 12px;
  font-size: 13px;
  line-height: 1.45;
  border-bottom: 1px solid var(--el-border-color-extra-light);

  &--last {
    border-bottom: none;
  }
}

.profile-user__icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--el-color-primary) 10%, var(--el-bg-color));
}

.profile-user__icon {
  font-size: 16px;
  color: color-mix(in srgb, var(--el-color-primary) 88%, var(--el-text-color-regular));
}

.profile-user__label {
  min-width: 0;
  font-weight: 500;
  color: var(--el-text-color-secondary);
}

.profile-user__value {
  min-width: 0;
  font-weight: 500;
  color: var(--el-text-color-primary);
  text-align: right;
  word-break: break-word;
}
</style>
