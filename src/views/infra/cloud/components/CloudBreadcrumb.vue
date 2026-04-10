<template>
  <div class="cloud-breadcrumb">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item @click="handleClick(null)">
        <span class="breadcrumb-item" :class="{ clickable: path.length > 0 }">
          <Icon :icon="rootIcon" class="root-icon" />
          {{ displayRootLabel }}
        </span>
      </el-breadcrumb-item>
      <el-breadcrumb-item
        v-for="(item, index) in path"
        :key="item.id"
        @click="handleClick(item, index)"
      >
        <span class="breadcrumb-item" :class="{ clickable: index < path.length - 1 }">
          {{ item.name }}
        </span>
      </el-breadcrumb-item>
    </el-breadcrumb>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import type { CloudFolderVO } from '@/api/infra/cloud/types'
import { SPACE_TYPE } from '@/utils/cloudDrive/constants'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'CloudBreadcrumb' })

const props = withDefaults(
  defineProps<{
    path: CloudFolderVO[]
    spaceType?: number
    /** 不传则使用「全部文件」多语言（cloud.breadcrumb.allFiles） */
    rootLabel?: string
  }>(),
  {
    spaceType: SPACE_TYPE.PERSONAL,
    rootLabel: undefined
  }
)

const displayRootLabel = computed(() => props.rootLabel ?? t('cloud.breadcrumb.allFiles'))

const emit = defineEmits<{
  (e: 'navigate', folder: CloudFolderVO | null): void
}>()

// 根据空间类型获取图标
const rootIcon = computed(() => {
  switch (props.spaceType) {
    case SPACE_TYPE.PERSONAL:
      return 'ep:user'
    case SPACE_TYPE.DEPARTMENT:
      return 'ep:office-building'
    case SPACE_TYPE.ENTERPRISE:
      return 'ep:files'
    default:
      return 'ep:folder'
  }
})

// 点击面包屑项
const handleClick = (item: CloudFolderVO | null, index?: number) => {
  // 如果点击的是最后一项，不触发导航
  if (index !== undefined && index === props.path.length - 1) {
    return
  }
  emit('navigate', item)
}
</script>

<style lang="scss" scoped>
.cloud-breadcrumb {
  padding: 12px 16px;
  background: var(--el-bg-color);
  border-bottom: 1px solid var(--el-border-color-lighter);

  :deep(.el-breadcrumb) {
    font-size: 14px;

    .el-breadcrumb__item {
      .el-breadcrumb__inner {
        font-weight: normal;
        color: var(--el-text-color-regular);
      }

      &:last-child {
        .el-breadcrumb__inner {
          color: var(--el-text-color-primary);
        }
      }
    }
  }

  .breadcrumb-item {
    display: inline-flex;
    align-items: center;

    &.clickable {
      cursor: pointer;

      &:hover {
        color: var(--el-color-primary);
      }
    }

    .root-icon {
      margin-right: 4px;
    }
  }
}
</style>
