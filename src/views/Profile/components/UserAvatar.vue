<template>
  <div class="change-avatar">
    <CropperAvatar
      ref="cropperRef"
      :btnProps="{ preIcon: 'ant-design:cloud-upload-outlined' }"
      :showBtn="false"
      :value="img"
      width="120px"
      @change="handelUpload"
    />
  </div>
</template>
<script lang="ts" setup>
import { propTypes } from '@/utils/propTypes'
import { updateUserProfile } from '@/api/system/user/profile'
import { CropperAvatar } from '@/components/Cropper'
import { useUserStore } from '@/store/modules/user'
import { useUpload } from '@/components/UploadFile/src/useUpload'
import { UploadRequestOptions } from 'element-plus/es/components/upload/src/upload'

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
  img {
    display: block;
    margin-bottom: 15px;
    border-radius: 50%;
  }
}
</style>
