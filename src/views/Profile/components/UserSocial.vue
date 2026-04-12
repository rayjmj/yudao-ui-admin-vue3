<template>
  <div class="profile-social">
    <el-table :data="socialUsers" :show-header="false" class="profile-social__table">
      <el-table-column fixed="left" :title="t('profile.table.indexColumn')" type="seq" width="56" />
      <el-table-column align="left" :label="t('profile.pgForm.socialPlatform')" min-width="160">
        <template #default="{ row }">
          <div class="profile-social__platform">
            <img :src="row.img" alt="" class="profile-social__logo" />
            <span class="profile-social__title">{{ row.title }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column align="right" :label="t('profile.table.operation')" min-width="180">
        <template #default="{ row }">
          <div class="profile-social__ops">
            <span v-if="row.openid" class="profile-social__status profile-social__status--on">
              {{ t('profile.social.bound') }}
            </span>
            <span v-else class="profile-social__status profile-social__status--off">
              {{ t('profile.social.unbound') }}
            </span>
            <XTextButton
              v-if="row.openid"
              :title="t('profile.u.jieBang')"
              type="primary"
              @click="unbind(row)"
            />
            <XTextButton v-else :title="t('profile.u.bangDing')" type="primary" @click="bind(row)" />
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<script lang="ts" setup>
import { SystemUserSocialTypeEnum } from '@/utils/constants'
import { getBindSocialUserList } from '@/api/system/social/user'
import { socialAuthRedirect, socialBind, socialUnbind } from '@/api/system/user/socialUser'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'UserSocial' })
defineProps<{
  activeName: string
}>()
const message = useMessage()
const socialUsers = ref<any[]>([])

const initSocial = async () => {
  socialUsers.value = [] // 重置避免无限增长
  // 获取已绑定的社交用户列表
  const bindSocialUserList = await getBindSocialUserList()
  // 检查该社交平台是否已绑定
  for (const i in SystemUserSocialTypeEnum) {
    const socialUser = { ...SystemUserSocialTypeEnum[i] }
    socialUsers.value.push(socialUser)
    if (bindSocialUserList && bindSocialUserList.length > 0) {
      for (const bindUser of bindSocialUserList) {
        if (socialUser.type === bindUser.type) {
          socialUser.openid = bindUser.openid
          break
        }
      }
    }
  }
}
const route = useRoute()
const emit = defineEmits<{
  (e: 'update:activeName', v: string): void
}>()
const bindSocial = () => {
  // 社交绑定
  const type = getUrlValue('type')
  const code = route.query.code
  const state = route.query.state
  if (!code) {
    return
  }
  socialBind(type, code, state).then(() => {
    message.success(t('profile.social.bindSuccess'))
    emit('update:activeName', 'userSocial')
  })
}

// 双层 encode 需要在回调后进行 decode
function getUrlValue(key: string): string {
  const url = new URL(decodeURIComponent(location.href))
  return url.searchParams.get(key) ?? ''
}

const bind = (row) => {
  // 双层 encode 解决钉钉回调 type 参数丢失的问题
  const redirectUri = location.origin + '/user/profile?' + encodeURIComponent(`type=${row.type}`)
  // 进行跳转
  socialAuthRedirect(row.type, encodeURIComponent(redirectUri)).then((res) => {
    window.location.href = res
  })
}
const unbind = async (row) => {
  const res = await socialUnbind(row.type, row.openid)
  if (res) {
    row.openid = undefined
  }
  message.success(t('profile.social.unbindSuccess'))
}

onMounted(async () => {
  await initSocial()
})

watch(
  () => route,
  () => {
    bindSocial()
  },
  {
    immediate: true
  }
)
</script>

<style scoped lang="scss">
.profile-social {
  margin: 0 -4px;
}

:deep(.profile-social__table) {
  --el-table-border-color: var(--el-border-color-lighter);
  --el-table-row-hover-bg-color: color-mix(in srgb, var(--el-fill-color-light) 90%, transparent);

  overflow: hidden;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 12px;
}

:deep(.profile-social__table .el-table__inner-wrapper::before) {
  display: none;
}

:deep(.profile-social__table td.el-table__cell) {
  padding: 14px 12px;
  vertical-align: middle;
  border-bottom: 1px solid var(--el-border-color-extra-light);
}

:deep(.profile-social__table tr:last-child td.el-table__cell) {
  border-bottom: none;
}

.profile-social__platform {
  display: inline-flex;
  gap: 12px;
  align-items: center;
  min-width: 0;
}

.profile-social__logo {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.profile-social__title {
  font-size: 14px;
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.profile-social__ops {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  align-items: center;
  justify-content: flex-end;
}

.profile-social__status {
  padding: 2px 10px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  border-radius: 999px;

  &--on {
    color: color-mix(in srgb, var(--el-color-success) 92%, var(--el-text-color-primary));
    background: color-mix(in srgb, var(--el-color-success) 14%, var(--el-bg-color));
  }

  &--off {
    color: var(--el-text-color-secondary);
    background: var(--el-fill-color-light);
  }
}
</style>
