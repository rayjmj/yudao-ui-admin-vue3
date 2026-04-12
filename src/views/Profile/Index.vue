<template>
  <div class="profile-page">
    <div class="profile-layout">
      <el-card class="profile-card profile-card--aside" shadow="never">
        <template #header>
          <div class="profile-card__header">
            <span class="profile-card__title">{{ t('profile.user.title') }}</span>
          </div>
        </template>
        <ProfileUser ref="profileUserRef" />
      </el-card>
      <el-card class="profile-card profile-card--main" shadow="never">
        <el-tabs v-model="activeName" class="profile-tabs" tab-position="top">
          <el-tab-pane :label="t('profile.info.basicInfo')" name="basicInfo">
            <BasicInfo @success="handleBasicInfoSuccess" />
          </el-tab-pane>
          <el-tab-pane :label="t('profile.info.resetPwd')" name="resetPwd">
            <ResetPwd />
          </el-tab-pane>
          <el-tab-pane :label="t('profile.info.userSocial')" name="userSocial">
            <UserSocial v-model:activeName="activeName" />
          </el-tab-pane>
        </el-tabs>
      </el-card>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { BasicInfo, ProfileUser, ResetPwd, UserSocial } from './components'

const { t } = useI18n()
defineOptions({ name: 'Profile' })
const activeName = ref('basicInfo')
const profileUserRef = ref()

// 处理基本信息更新成功
const handleBasicInfoSuccess = async () => {
  await profileUserRef.value?.refresh()
}
</script>
<style scoped lang="scss">
/* 与 AppView 主内容区共用背景，勿再叠一层渐变块，避免标签栏与卡片之间出现多余色带 */
.profile-page {
  box-sizing: border-box;
  padding: 0 0 16px;
  /* 抵消部分 AppView 上边距（--app-content-padding），收紧与 TagsView 的间距 */
  margin-top: -12px;
  background: transparent;
}

.profile-layout {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  /* 勿与左侧登高的卡片拉伸同高，否则右侧表单下会出现大块留白 */
  align-items: flex-start;
}

.profile-card {
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--el-border-color) 75%, transparent);
  border-radius: 14px;
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.04),
    0 12px 32px rgba(15, 23, 42, 0.06);

  &--aside {
    flex: 0 1 360px;
    max-width: 420px;
    align-self: flex-start;
  }

  &--main {
    flex: 1.6 1 420px;
    min-width: 0;
    align-self: flex-start;
    width: 100%;
    max-width: 100%;
  }
}

.profile-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.profile-card__title {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--el-text-color-primary);
}

:deep(.profile-card .el-card__header) {
  padding: 16px 20px !important;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

:deep(.profile-card .el-card__body) {
  padding: 20px 20px 22px !important;
}

:deep(.profile-tabs) {
  .el-tabs__header {
    margin: 0;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .el-tabs__nav-wrap::after {
    height: 1px;
    background-color: transparent;
  }

  .el-tabs__item {
    height: 46px;
    padding: 0 4px;
    margin-right: 28px;
    font-size: 14px;
    font-weight: 500;
    color: var(--el-text-color-secondary);
    transition: color 0.2s ease;

    &.is-active {
      font-weight: 600;
      color: var(--el-color-primary);
    }

    &:hover {
      color: var(--el-text-color-primary);
    }
  }

  .el-tabs__active-bar {
    height: 3px;
    border-radius: 3px 3px 0 0;
  }

  .el-tabs__content {
    padding: 24px 4px 8px;
    color: var(--el-text-color-regular);
  }
}

.el-tabs--left .el-tabs__content {
  height: 100%;
}
</style>
