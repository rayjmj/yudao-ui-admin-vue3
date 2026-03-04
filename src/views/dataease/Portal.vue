<template>
  <div class="p-16px">
    <el-card shadow="never" class="mb-12px">
      <template #header>
        <div class="font-bold">分析平台</div>
      </template>
      <div class="text-14px text-[var(--el-text-color-secondary)] mb-12px">
        进入 DataEase 进行数据源、数据集、大屏、报表的创建与配置。
        具体大屏/报表展示请在「系统管理 → 菜单管理」中为菜单配置 dvId 后，由对应菜单嵌入展示。
      </div>
      <el-button type="primary" @click="openFullDataEase" v-hasPermi="['system:dataease:dashboard']">
        进入 DataEase
      </el-button>
    </el-card>
  </div>
</template>

<script lang="ts" setup>
defineOptions({ name: 'DataEasePortal' })

const router = useRouter()

// DataEase 默认 hash 路由（数据大屏/工作台）
const DATAEASE_DEFAULT_TARGET = '/#/panel'

const openFullDataEase = () => {
  router.push('/dataease/container?target=' + encodeURIComponent(DATAEASE_DEFAULT_TARGET))
}
</script>
