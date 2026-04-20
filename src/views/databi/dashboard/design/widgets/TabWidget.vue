<template>
  <el-tabs style="width:100%;height:100%" :model-value="activeKey">
    <el-tab-pane v-for="tab in tabs" :key="tab.key" :label="tab.label" :name="tab.key" />
  </el-tabs>
</template>
<script setup lang="ts">
import { ref, computed } from 'vue'
import type { DashboardWidget, TabExtra } from '@/databi-core/types'
const props = defineProps<{ widget: DashboardWidget }>()
const extra = computed(() => props.widget.extra as TabExtra)
const tabs = computed(() => extra.value.tabs || [{ key: 'tab1', label: 'Tab 1' }])
const activeKey = ref(tabs.value[0]?.key || 'tab1')
</script>
