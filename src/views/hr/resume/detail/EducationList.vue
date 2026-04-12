<template>
  <div>
    <el-empty v-if="list.length === 0" description="暂无教育经历" />
    <el-timeline v-else>
      <el-timeline-item
v-for="(edu, index) in list" :key="index" :timestamp="formatPeriod(edu.startDate, edu.endDate)"
        placement="top">
        <el-card shadow="never">
          <div class="flex items-center mb-4px">
            <span class="font-bold text-base mr-8px">{{ edu.school }}</span>
            <el-tag size="small" v-if="edu.degree">
              <dict-tag :type="DICT_TYPE.HR_EDUCATION" :value="edu.degree" />
            </el-tag>
          </div>
          <div class="text-gray-500">专业：{{ edu.major || '-' }}</div>
          <div v-if="edu.description" class="text-gray-500 mt-4px whitespace-pre-wrap">{{ edu.description }}</div>
        </el-card>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import type { ResumeEducationVO } from '@/api/hr/resume'

defineProps<{ list: ResumeEducationVO[] }>()

const formatPeriod = (start?: string, end?: string) => {
  const s = start ? start.substring(0, 7) : '?'
  const e = end ? end.substring(0, 7) : '至今'
  return `${s} ~ ${e}`
}
</script>
