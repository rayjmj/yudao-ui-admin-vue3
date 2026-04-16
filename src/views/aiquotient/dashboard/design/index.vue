<template>
  <div class="h-screen flex flex-col bg-gray-100">
    <!-- 顶部工具栏 -->
    <div class="h-50px flex items-center justify-between px-4 border-b bg-white shrink-0">
      <div class="flex items-center gap-3">
        <el-button @click="goBack" link><Icon icon="ep:arrow-left" class="mr-1" /> 返回</el-button>
        <el-divider direction="vertical" />
        <el-input v-model="dashboardName" class="!w-200px" placeholder="仪表盘名称" />
      </div>
      <el-button type="primary" @click="handleSave" :loading="saving">
        <Icon icon="ep:check" class="mr-5px" /> 保存
      </el-button>
    </div>
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：组件工具箱 -->
      <div class="w-180px border-r bg-white p-3 flex flex-col gap-2 shrink-0">
        <div class="text-sm font-medium mb-2 text-gray-600">添加组件</div>
        <el-button @click="addWidget('chart')" class="!justify-start !w-full">
          <Icon icon="ep:data-line" class="mr-2" /> 图表
        </el-button>
        <el-button @click="addWidget('table')" class="!justify-start !w-full">
          <Icon icon="ep:grid" class="mr-2" /> 表格
        </el-button>
        <el-button @click="addWidget('text')" class="!justify-start !w-full">
          <Icon icon="ep:document" class="mr-2" /> 文本
        </el-button>
        <el-divider />
        <div class="text-xs text-gray-400">
          点击上方按钮添加组件到画布，选中组件后在右侧面板配置
        </div>
      </div>

      <!-- 中间：画布 -->
      <div class="flex-1 p-4 overflow-auto">
        <div v-if="widgets.length === 0" class="h-full flex items-center justify-center text-gray-400">
          <div class="text-center">
            <Icon icon="ep:plus" class="text-5xl mb-3" />
            <p>点击左侧按钮添加组件</p>
          </div>
        </div>
        <div v-else class="grid grid-cols-12 gap-4" style="grid-auto-rows: 180px;">
          <div
            v-for="(widget, idx) in widgets"
            :key="idx"
            class="bg-white rounded-lg shadow-sm border p-3 cursor-pointer relative group transition-all"
            :class="{ 'ring-2 ring-blue-500 shadow-md': selectedIdx === idx }"
            :style="{
              gridColumn: `span ${widget.width}`,
              gridRow: `span ${widget.height}`
            }"
            @click="selectedIdx = idx"
          >
            <!-- Widget 头部 -->
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm font-medium truncate text-gray-700">
                {{ widget.title || getTypeLabel(widget.type) }}
              </span>
              <el-button
                link type="danger" size="small"
                class="opacity-0 group-hover:opacity-100 transition-opacity"
                @click.stop="removeWidget(idx)"
              >
                <Icon icon="ep:delete" />
              </el-button>
            </div>
            <!-- Widget 内容占位 -->
            <div class="flex items-center justify-center h-[calc(100%-36px)] text-gray-300 border border-dashed rounded">
              <div class="text-center">
                <Icon :icon="getTypeIcon(widget.type)" class="text-4xl mb-1" />
                <div class="text-xs text-gray-400">
                  {{ widget.recordId ? `记录 #${widget.recordId}` : '未绑定数据' }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：配置面板 -->
      <transition name="slide">
        <div v-if="selectedIdx !== null && selectedWidget" class="w-280px border-l bg-white p-4 overflow-y-auto shrink-0">
          <div class="flex items-center justify-between mb-4">
            <span class="text-sm font-medium">组件配置</span>
            <el-button link size="small" @click="selectedIdx = null">
              <Icon icon="ep:close" />
            </el-button>
          </div>
          <el-form label-width="70px" size="small">
            <el-form-item label="类型">
              <el-tag>{{ getTypeLabel(selectedWidget.type) }}</el-tag>
            </el-form-item>
            <el-form-item label="标题">
              <el-input v-model="selectedWidget.title" placeholder="组件标题" />
            </el-form-item>
            <el-form-item label="宽度">
              <el-slider v-model="selectedWidget.width" :min="2" :max="12" :step="1" show-stops />
            </el-form-item>
            <el-form-item label="高度">
              <el-slider v-model="selectedWidget.height" :min="1" :max="4" :step="1" show-stops />
            </el-form-item>
            <template v-if="selectedWidget.type !== 'text'">
              <el-divider content-position="left">数据绑定</el-divider>
              <el-form-item label="记录ID">
                <el-input-number
                  v-model="selectedWidget.recordId"
                  :min="1"
                  controls-position="right"
                  class="!w-full"
                  placeholder="聊天记录ID"
                />
              </el-form-item>
              <div class="text-xs text-gray-400 mb-3 px-1">
                输入聊天记录的 ID，系统将自动加载该记录的查询结果或图表配置
              </div>
            </template>
            <template v-if="selectedWidget.type === 'text'">
              <el-divider content-position="left">文本内容</el-divider>
              <el-form-item label="内容">
                <el-input v-model="selectedWidget.config" type="textarea" :rows="6" placeholder="输入展示文本" />
              </el-form-item>
            </template>
            <el-form-item label="排序">
              <el-input-number v-model="selectedWidget.sort" :min="0" controls-position="right" class="!w-full" />
            </el-form-item>
          </el-form>
        </div>
      </transition>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { AqDashboardApi } from '@/api/aiquotient/dashboard'

defineOptions({ name: 'AqDashboardDesign' })

const route = useRoute()
const router = useRouter()
const message = useMessage()

const dashboardId = computed(() => Number(route.query.id))
const dashboardName = ref('')
const widgets = ref<any[]>([])
const selectedIdx = ref<number | null>(null)
const saving = ref(false)

const selectedWidget = computed(() => {
  if (selectedIdx.value === null || selectedIdx.value >= widgets.value.length) return null
  return widgets.value[selectedIdx.value]
})

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = { chart: '图表', table: '表格', text: '文本' }
  return map[type] || type
}

const getTypeIcon = (type: string) => {
  const map: Record<string, string> = {
    chart: 'ep:data-line',
    table: 'ep:grid',
    text: 'ep:document'
  }
  return map[type] || 'ep:question-filled'
}

/** 添加组件 */
const addWidget = (type: string) => {
  const widget = {
    type,
    title: '',
    config: '',
    recordId: undefined,
    positionX: 0,
    positionY: 0,
    width: type === 'text' ? 4 : 6,
    height: type === 'text' ? 1 : 2,
    sort: widgets.value.length
  }
  widgets.value.push(widget)
  selectedIdx.value = widgets.value.length - 1
}

/** 删除组件 */
const removeWidget = (idx: number) => {
  widgets.value.splice(idx, 1)
  if (selectedIdx.value === idx) selectedIdx.value = null
  else if (selectedIdx.value !== null && selectedIdx.value > idx) selectedIdx.value--
}

/** 保存 */
const handleSave = async () => {
  if (!dashboardId.value) return
  saving.value = true
  try {
    // 更新仪表盘名称
    await AqDashboardApi.updateDashboard({
      id: dashboardId.value,
      name: dashboardName.value,
      status: 0
    } as any)
    // 保存组件列表
    await AqDashboardApi.saveWidgetList(dashboardId.value, widgets.value.map((w, i) => ({
      ...w,
      dashboardId: dashboardId.value,
      sort: i
    })))
    message.success('保存成功')
  } catch {
    message.error('保存失败')
  } finally {
    saving.value = false
  }
}

/** 返回 */
const goBack = () => {
  router.push('/aiquotient/dashboard')
}

/** 加载数据 */
const loadData = async () => {
  if (!dashboardId.value) return
  try {
    const dashboard = await AqDashboardApi.getDashboard(dashboardId.value)
    dashboardName.value = dashboard.name || ''
    const widgetList = await AqDashboardApi.getWidgetList(dashboardId.value)
    widgets.value = widgetList || []
  } catch {}
}

onMounted(() => {
  loadData()
})
</script>
<style scoped>
.slide-enter-active, .slide-leave-active {
  transition: all 0.2s ease;
}
.slide-enter-from, .slide-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
