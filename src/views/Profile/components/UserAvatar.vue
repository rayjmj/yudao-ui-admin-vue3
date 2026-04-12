<template>
  <div class="change-avatar">
    <div class="change-avatar__hero">
      <CropperAvatar
        ref="cropperRef"
        :btnProps="{ preIcon: 'ant-design:cloud-upload-outlined' }"
        :showBtn="false"
        :value="displayAvatar"
        width="120px"
        @change="handelUpload"
      />
    </div>
    <p class="avatar-hint">{{ t('profile.avatar.clickToUpload') }}</p>
    <el-collapse v-model="defaultLibOpen" class="avatar-default-collapse">
      <el-collapse-item name="lib">
        <template #title>
          <span class="avatar-default-collapse__title">
            <Icon class="avatar-default-collapse__title-icon" icon="ep:grid" />
            {{ t('profile.avatar.defaultAvatarLibrary') }}
          </span>
        </template>
        <p class="default-avatar-desc">{{ t('profile.avatar.defaultAvatarHint') }}</p>
        <div class="default-avatar-grid">
          <button
            v-for="url in defaultAvatarUrls"
            :key="url"
            type="button"
            class="default-avatar-item"
            :class="{ 'is-active': isCurrentAvatar(url) }"
            :title="t('profile.avatar.useThisAvatar')"
            @click="selectDefaultAvatar(url)"
          >
            <img :src="url" alt="" />
          </button>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>
<script lang="ts" setup>
import { computed, ref } from 'vue'
import { propTypes } from '@/utils/propTypes'
import { updateUserProfile } from '@/api/system/user/profile'
import { CropperAvatar } from '@/components/Cropper'
import { useUserStore } from '@/store/modules/user'
import { useUpload } from '@/components/UploadFile/src/useUpload'
import { UploadRequestOptions } from 'element-plus/es/components/upload/src/upload'
import { getDefaultAvatarUrlList, resolveUserAvatarUrl } from '@/utils/avatar'

defineOptions({ name: 'UserAvatar' })

const props = defineProps({
  img: propTypes.string.def('')
})

const userStore = useUserStore()
const emit = defineEmits<{
  (e: 'success', avatar: string): void
}>()
const { t } = useI18n()
const message = useMessage()

const cropperRef = ref<InstanceType<typeof CropperAvatar> | null>(null)

const avatarSeed = computed(() =>
  String(userStore.user.id || userStore.user.nickname || '0')
)

const displayAvatar = computed(() =>
  resolveUserAvatarUrl(props.img, avatarSeed.value)
)

const defaultAvatarUrls = getDefaultAvatarUrlList()

/** 默认折叠，避免 8 枚头像平铺占高；展开后再选（显式 ref，避免仅依赖 auto-import 时模板拿不到绑定） */
const defaultLibOpen = ref<Array<string | number>>([])

const isCurrentAvatar = (url: string) => {
  const saved = props.img?.trim()
  if (saved) return saved === url
  return displayAvatar.value === url
}

const selectDefaultAvatar = async (url: string) => {
  if (isCurrentAvatar(url)) return
  try {
    await updateUserProfile({ avatar: url })
    await userStore.setUserAvatarAction(url)
    emit('success', url)
    message.success(t('common.updateSuccess'))
  } catch (error) {
    console.error(error)
    message.error(t('common.updateFail'))
  }
}

const handelUpload = async ({ data }: { data: Blob }) => {
  try {
    const { httpRequest } = useUpload()
    const res = (await httpRequest({
      file: data,
      filename: 'avatar.png'
    } as UploadRequestOptions)) as unknown as { data: string }

    const avatar = res.data

    await updateUserProfile({ avatar })
    await userStore.setUserAvatarAction(avatar)

    // 通知父组件刷新本地头像
    emit('success', avatar)

    // 关闭弹窗
    cropperRef.value?.close()
    message.success(t('common.updateSuccess'))
  } catch (error) {
    console.error(error)
    message.error(t('common.updateFail'))
  }
}
</script>

<style lang="scss" scoped>
.change-avatar {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.change-avatar__hero {
  display: flex;
  justify-content: center;
  width: 100%;
}

.change-avatar img {
  display: block;
  border-radius: 50%;
}

.change-avatar :deep(.user-info-head) {
  display: flex;
  justify-content: center;
  width: 100%;
  margin: 0 auto;

  .el-avatar {
    cursor: pointer;
    flex-shrink: 0;
    box-shadow:
      0 0 0 3px var(--el-bg-color),
      0 0 0 1px color-mix(in srgb, var(--el-border-color) 80%, transparent),
      0 14px 32px rgba(15, 23, 42, 0.12);
    transition:
      box-shadow 0.2s ease,
      transform 0.2s ease;
  }

  &:hover .el-avatar {
    box-shadow:
      0 0 0 3px var(--el-bg-color),
      0 0 0 2px color-mix(in srgb, var(--el-color-primary) 45%, transparent),
      0 18px 40px rgba(15, 23, 42, 0.14);
    transform: translateY(-1px);
  }
}

.avatar-hint {
  max-width: 280px;
  margin: 14px 0 12px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--el-text-color-secondary);
  text-align: center;
}

.avatar-default-collapse {
  width: 100%;
  border: none;

  :deep(.el-collapse-item__header) {
    height: 44px;
    padding: 0 4px 0 2px;
    font-size: 13px;
    font-weight: 600;
    line-height: 44px;
    color: var(--el-text-color-primary);
    background: transparent;
    border: none;
  }

  :deep(.el-collapse-item__wrap) {
    border: none;
  }

  :deep(.el-collapse-item__content) {
    padding-bottom: 4px;
  }

  :deep(.el-collapse-item__arrow) {
    margin: 0 0 0 6px;
  }
}

.avatar-default-collapse__title {
  display: inline-flex;
  gap: 6px;
  align-items: center;
}

.avatar-default-collapse__title-icon {
  font-size: 16px;
  color: var(--el-color-primary);
}

.default-avatar-desc {
  margin: 0 0 12px;
  font-size: 12px;
  line-height: 1.45;
  color: var(--el-text-color-secondary);
  text-align: left;
}

.default-avatar-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.default-avatar-item {
  display: block;
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  background: var(--el-fill-color-light);
  border: 2px solid transparent;
  border-radius: 50%;
  outline: none;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.15s ease;

  img {
    display: block;
    width: 100%;
    height: 100%;
    aspect-ratio: 1;
    object-fit: cover;
    border-radius: 50%;
  }

  &:hover {
    border-color: color-mix(in srgb, var(--el-color-primary) 45%, transparent);
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.12);
    transform: scale(1.04);
  }

  &.is-active {
    border-color: var(--el-color-primary);
    box-shadow: 0 0 0 1px var(--el-color-primary);
  }
}
</style>
