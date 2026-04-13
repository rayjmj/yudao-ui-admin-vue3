<template>
  <div>
    <el-empty v-if="list.length === 0" :description="t('hr.resume.detail.noProjectExp')" />
    <el-timeline v-else>
      <el-timeline-item
v-for="(proj, index) in list" :key="index"
        :timestamp="formatPeriod(proj.startDate, proj.endDate)" placement="top">
        <el-card shadow="never">
          <div class="flex items-center mb-4px">
            <span class="font-bold text-base mr-8px">{{ proj.projectName }}</span>
            <el-tag size="small" v-if="proj.role">{{ proj.role }}</el-tag>
          </div>
          <div v-if="proj.description" class="text-gray-500 mt-4px whitespace-pre-wrap">{{ proj.description }}</div>
        </el-card>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script setup lang="ts">
import type { ResumeProjectExpVO } from '@/api/hr/resume'

const { t } = useI18n()
defineProps<{ list: ResumeProjectExpVO[] }>()

const formatPeriod = (start?: string, end?: string) => {
  const s = start ? start.substring(0, 7) : '?'
  const e = end ? end.substring(0, 7) : t('hr.resume.detail.present')
  return `${s} ~ ${e}`
}
</script>
