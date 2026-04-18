<template>
  <el-button
:icon="favorited ? 'ep:star-filled' : 'ep:star'" :type="favorited ? 'warning' : ''"
    link @click="handleToggle" :loading="toggling">
    {{ favorited ? '已收藏' : '收藏' }}
  </el-button>
</template>

<script setup lang="ts">
import { FavoriteApi } from '@/api/databi/favorite'

const props = defineProps<{
  resourceType: number
  resourceId: number
  favorited: boolean
}>()
const emit = defineEmits(['update:favorited'])
const message = useMessage()
const toggling = ref(false)

const handleToggle = async () => {
  toggling.value = true
  try {
    if (props.favorited) {
      await FavoriteApi.removeFavorite({ resourceType: props.resourceType, resourceId: props.resourceId })
      emit('update:favorited', false)
      message.success('已取消收藏')
    } else {
      await FavoriteApi.addFavorite({ resourceType: props.resourceType, resourceId: props.resourceId })
      emit('update:favorited', true)
      message.success('已收藏')
    }
  } catch (e: any) {
    message.error(e.message || '操作失败')
  } finally {
    toggling.value = false
  }
}
</script>
