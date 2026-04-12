<script lang="ts" setup>
import pageError from '@/assets/svgs/404.svg'
import networkError from '@/assets/svgs/500.svg'
import noPermission from '@/assets/svgs/403.svg'
import { propTypes } from '@/utils/propTypes'

defineOptions({ name: 'Error' })

const { t, locale } = useI18n()

const props = defineProps({
  type: propTypes.string.validate((v: string) => ['404', '500', '403'].includes(v)).def('404')
})

const emit = defineEmits(['errorClick'])

const errorImg = computed(() => {
  const m: Record<string, string> = {
    '404': pageError,
    '500': networkError,
    '403': noPermission
  }
  return m[props.type]
})

/** 显式依赖 locale，避免 computed 未订阅 i18n 状态导致首屏或切换语言后仍显示 key */
const errorMessage = computed(() => {
  void locale.value
  if (props.type === '500') return t('error.networkError')
  if (props.type === '403') return t('error.noPermission')
  return t('error.page404')
})

const btnClick = () => {
  emit('errorClick', props.type)
}
</script>

<template>
  <div class="flex justify-center">
    <div class="text-center">
      <img :src="errorImg" alt="" width="350" />
      <div class="text-14px text-[var(--el-color-info)]">{{ errorMessage }}</div>
      <div class="mt-20px">
        <ElButton type="primary" @click="btnClick">{{ t('error.returnToHome') }}</ElButton>
      </div>
    </div>
  </div>
</template>
