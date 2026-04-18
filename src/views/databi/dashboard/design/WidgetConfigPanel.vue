<template>
  <div class="gv-cfg" v-if="widget">
    <!-- Header -->
    <div class="gv-cfg__header">
      <div class="gv-cfg__header-left">
        <span class="gv-cfg__type-dot"></span>
        <span class="gv-cfg__title">{{ localWidget.title || localWidget.widgetType || '组件配置' }}</span>
      </div>
      <el-tooltip content="删除组件" placement="left">
        <button class="gv-cfg__del-btn" @click="emit('delete', localWidget.id)">
          <Icon icon="ep:delete" :size="13" />
        </button>
      </el-tooltip>
    </div>

    <!-- Tab bar -->
    <div class="gv-cfg__tabs">
      <button
        v-for="tab in visibleTabs"
        :key="tab.key"
        class="gv-cfg__tab"
        :class="{ 'gv-cfg__tab--active': activeTab === tab.key }"
        @click="activeTab = tab.key"
      >{{ tab.label }}</button>
    </div>

    <!-- Tab: 数据 -->
    <el-scrollbar v-show="activeTab === 'data'" class="gv-cfg__scroll">
      <div class="gv-cfg__content">
        <template v-if="isChart">
          <InlineChartEditor v-model="chartConfig" @change="handleChartConfigChange" />
        </template>
        <template v-else>
          <!-- Text widget -->
          <template v-if="isType('text', 'rich-text')">
            <div class="gv-cfg__section-title">文本内容</div>
            <el-input v-model="localWidget.config.content" type="textarea" :rows="5" class="gv-cfg__textarea" @input="emitUpdate" />
            <div class="gv-cfg__row">
              <span>字号</span>
              <el-input-number v-model="localWidget.config.fontSize" :min="12" :max="120" :controls="false" size="small" class="gv-cfg__num" @change="emitUpdate" />
            </div>
            <div class="gv-cfg__row">
              <span>颜色</span>
              <el-color-picker v-model="localWidget.config.color" show-alpha @change="emitUpdate" />
            </div>
            <div class="gv-cfg__row">
              <span>对齐</span>
              <el-radio-group v-model="localWidget.config.textAlign" size="small" @change="emitUpdate">
                <el-radio-button value="left">左</el-radio-button>
                <el-radio-button value="center">中</el-radio-button>
                <el-radio-button value="right">右</el-radio-button>
              </el-radio-group>
            </div>
          </template>

          <!-- Image -->
          <template v-else-if="isType('image')">
            <div class="gv-cfg__row"><span>图片地址</span></div>
            <el-input v-model="localWidget.config.imageUrl" placeholder="输入图片URL" size="small" class="mb-8px" @input="emitUpdate" />
            <div class="gv-cfg__row">
              <span>填充方式</span>
              <el-select v-model="localWidget.config.objectFit" size="small" class="gv-cfg__sel" @change="emitUpdate">
                <el-option label="包含" value="contain" />
                <el-option label="覆盖" value="cover" />
                <el-option label="拉伸" value="fill" />
                <el-option label="原始" value="none" />
              </el-select>
            </div>
          </template>

          <!-- Video -->
          <template v-else-if="isType('video')">
            <div class="gv-cfg__row"><span>视频地址</span></div>
            <el-input v-model="localWidget.config.videoUrl" placeholder="输入视频URL" size="small" class="mb-8px" @input="emitUpdate" />
            <div class="gv-cfg__row">
              <span>自动播放</span>
              <el-switch v-model="localWidget.config.autoplay" @change="emitUpdate" />
            </div>
          </template>

          <!-- Filter -->
          <template v-else-if="isType('filter', 'filter-input', 'filter-date', 'filter-number')">
            <div class="gv-cfg__row">
              <span>筛选类型</span>
              <el-select v-model="localWidget.config.filterType" size="small" class="gv-cfg__sel" @change="emitUpdate">
                <el-option label="下拉选择" value="select" />
                <el-option label="日期" value="date" />
                <el-option label="日期范围" value="dateRange" />
                <el-option label="输入" value="input" />
              </el-select>
            </div>
            <div class="gv-cfg__row">
              <span>绑定字段</span>
              <el-input v-model="localWidget.config.field" placeholder="参数名" size="small" class="gv-cfg__input" @input="emitUpdate" />
            </div>
          </template>

          <!-- Tab -->
          <template v-else-if="isType('tab')">
            <div class="gv-cfg__section-title">标签配置</div>
            <div v-for="(t, i) in (localWidget.config.tabs || [])" :key="i" class="gv-cfg__option-row">
              <el-input v-model="t.label" placeholder="标签名" size="small" @input="emitUpdate" />
              <el-input-number v-model="t.chartId" :controls="false" placeholder="图表ID" size="small" style="width:80px" @change="emitUpdate" />
              <button class="gv-cfg__rm-btn" @click="removeTab(i)"><Icon icon="ep:close" :size="12" /></button>
            </div>
            <button class="gv-cfg__add-btn" @click="addTab"><Icon icon="ep:plus" :size="13" /> 添加标签</button>
          </template>
        </template>
      </div>
    </el-scrollbar>

    <!-- Tab: 样式 -->
    <el-scrollbar v-show="activeTab === 'style'" class="gv-cfg__scroll">
      <div class="gv-cfg__content">
        <!-- Chart style sections -->
        <template v-if="isChart">
          <template v-if="styleProps.includes('basic-style')">
            <div class="gv-cfg__group">
              <div class="gv-cfg__group-title">基础样式</div>
              <div class="gv-cfg__row"><span>显示数据标签</span><el-switch v-model="cs.showLabel" size="small" @change="emitChartStyle" /></div>
              <div v-if="cs.showLabel" class="gv-cfg__row"><span>标签位置</span><el-select v-model="cs.labelPosition" size="small" class="gv-cfg__sel" @change="emitChartStyle"><el-option label="顶部" value="top" /><el-option label="内部" value="inside" /><el-option label="外部" value="outside" /></el-select></div>
              <div class="gv-cfg__row"><span>平滑曲线</span><el-switch v-model="cs.smooth" size="small" @change="emitChartStyle" /></div>
              <div class="gv-cfg__row"><span>显示面积</span><el-switch v-model="cs.showArea" size="small" @change="emitChartStyle" /></div>
              <div class="gv-cfg__row"><span>柱宽(%)</span><el-slider v-model="cs.barWidth" :min="10" :max="100" size="small" style="width:110px" @change="emitChartStyle" /></div>
            </div>
          </template>

          <template v-if="styleProps.includes('title')">
            <div class="gv-cfg__group">
              <div class="gv-cfg__group-title">标题</div>
              <div class="gv-cfg__row"><span>显示标题</span><el-switch v-model="cs.showTitle" size="small" @change="emitChartStyle" /></div>
              <template v-if="cs.showTitle">
                <el-input v-model="cs.titleText" size="small" placeholder="标题文字" class="mb-6px" @input="emitChartStyle" />
                <div class="gv-cfg__row"><span>字号</span><el-input-number v-model="cs.titleFontSize" :min="12" :max="36" :controls="false" size="small" class="gv-cfg__num" @change="emitChartStyle" /></div>
                <div class="gv-cfg__row"><span>颜色</span><el-color-picker v-model="cs.titleColor" size="small" @change="emitChartStyle" /></div>
                <div class="gv-cfg__row"><span>对齐</span><el-radio-group v-model="cs.titleAlign" size="small" @change="emitChartStyle"><el-radio-button value="left">左</el-radio-button><el-radio-button value="center">中</el-radio-button><el-radio-button value="right">右</el-radio-button></el-radio-group></div>
              </template>
            </div>
          </template>

          <template v-if="styleProps.includes('legend')">
            <div class="gv-cfg__group">
              <div class="gv-cfg__group-title">图例</div>
              <div class="gv-cfg__row"><span>显示图例</span><el-switch v-model="cs.showLegend" size="small" @change="emitChartStyle" /></div>
              <template v-if="cs.showLegend">
                <div class="gv-cfg__row"><span>位置</span><el-select v-model="cs.legendPosition" size="small" class="gv-cfg__sel" @change="emitChartStyle"><el-option label="顶部" value="top" /><el-option label="底部" value="bottom" /><el-option label="左" value="left" /><el-option label="右" value="right" /></el-select></div>
                <div class="gv-cfg__row"><span>字号</span><el-input-number v-model="cs.legendFontSize" :min="10" :max="18" :controls="false" size="small" class="gv-cfg__num" @change="emitChartStyle" /></div>
                <div class="gv-cfg__row"><span>颜色</span><el-color-picker v-model="cs.legendColor" size="small" @change="emitChartStyle" /></div>
              </template>
            </div>
          </template>

          <template v-if="styleProps.includes('color-scheme')">
            <div class="gv-cfg__group">
              <div class="gv-cfg__group-title">配色方案</div>
              <div class="gv-cfg__schemes">
                <div v-for="(scheme, i) in colorSchemes" :key="i" class="gv-cfg__scheme" :class="{ 'gv-cfg__scheme--active': isActiveScheme(scheme) }" @click="selectScheme(scheme)">
                  <span v-for="(c, ci) in scheme" :key="ci" class="gv-cfg__scheme-dot" :style="{ background: c }"></span>
                </div>
              </div>
            </div>
          </template>

          <template v-if="styleProps.includes('x-axis')">
            <div class="gv-cfg__group">
              <div class="gv-cfg__group-title">X 轴</div>
              <div class="gv-cfg__row"><span>显示标签</span><el-switch v-model="cs.showXLabel" size="small" @change="emitChartStyle" /></div>
              <div class="gv-cfg__row"><span>旋转</span><el-select v-model="cs.xLabelRotate" size="small" class="gv-cfg__sel" @change="emitChartStyle"><el-option label="水平" :value="0" /><el-option label="倾斜" :value="30" /><el-option label="垂直" :value="90" /></el-select></div>
              <div class="gv-cfg__row"><span>轴标题</span><el-input v-model="cs.xAxisName" size="small" class="gv-cfg__input" @input="emitChartStyle" /></div>
              <div class="gv-cfg__row"><span>标签颜色</span><el-color-picker v-model="cs.xLabelColor" size="small" @change="emitChartStyle" /></div>
            </div>
          </template>

          <template v-if="styleProps.includes('y-axis')">
            <div class="gv-cfg__group">
              <div class="gv-cfg__group-title">Y 轴</div>
              <div class="gv-cfg__row"><span>显示标签</span><el-switch v-model="cs.showYLabel" size="small" @change="emitChartStyle" /></div>
              <div class="gv-cfg__row"><span>轴标题</span><el-input v-model="cs.yAxisName" size="small" class="gv-cfg__input" @input="emitChartStyle" /></div>
              <div class="gv-cfg__row"><span>最小值</span><el-input v-model="cs.yMin" size="small" class="gv-cfg__input" placeholder="自动" @input="emitChartStyle" /></div>
              <div class="gv-cfg__row"><span>最大值</span><el-input v-model="cs.yMax" size="small" class="gv-cfg__input" placeholder="自动" @input="emitChartStyle" /></div>
            </div>
          </template>
        </template>

        <!-- Common: background / border / appearance -->
        <div class="gv-cfg__group">
          <div class="gv-cfg__group-title">背景</div>
          <div class="gv-cfg__row"><span>背景色</span><el-color-picker v-model="localWidget.styleConfig.bgColor" show-alpha size="small" @change="emitUpdate" /></div>
          <div class="gv-cfg__row"><span>背景图</span></div>
          <el-input v-model="localWidget.styleConfig.bgImage" size="small" placeholder="背景图URL" class="mb-6px" @input="emitUpdate" />
        </div>

        <div class="gv-cfg__group">
          <div class="gv-cfg__group-title">边框与外观</div>
          <div class="gv-cfg__row">
            <span>边框样式</span>
            <el-select v-model="localWidget.styleConfig.borderStyle" size="small" class="gv-cfg__sel" @change="emitUpdate">
              <el-option label="无" value="none" /><el-option label="实线" value="solid" /><el-option label="虚线" value="dashed" /><el-option label="点线" value="dotted" />
            </el-select>
          </div>
          <template v-if="localWidget.styleConfig.borderStyle && localWidget.styleConfig.borderStyle !== 'none'">
            <div class="gv-cfg__row"><span>边框颜色</span><el-color-picker v-model="localWidget.styleConfig.borderColor" show-alpha size="small" @change="emitUpdate" /></div>
            <div class="gv-cfg__row"><span>边框宽度</span><el-input-number v-model="localWidget.styleConfig.borderWidth" :min="1" :max="10" :controls="false" size="small" class="gv-cfg__num" @change="emitUpdate" /></div>
          </template>
          <div class="gv-cfg__row"><span>圆角(px)</span><el-input-number v-model="localWidget.styleConfig.borderRadius" :min="0" :max="50" :controls="false" size="small" class="gv-cfg__num" @change="emitUpdate" /></div>
          <div class="gv-cfg__row"><span>阴影</span><el-switch v-model="localWidget.styleConfig.shadow" size="small" @change="emitUpdate" /></div>
          <div class="gv-cfg__row"><span>透明度</span><el-slider v-model="localWidget.styleConfig.opacity" :min="10" :max="100" size="small" style="width:110px" @change="emitUpdate" /></div>
          <div class="gv-cfg__row"><span>内边距</span><el-input-number v-model="localWidget.styleConfig.padding" :min="0" :max="40" :controls="false" size="small" class="gv-cfg__num" @change="emitUpdate" /></div>
        </div>
      </div>
    </el-scrollbar>

    <!-- Tab: 高级 -->
    <el-scrollbar v-show="activeTab === 'advanced' && isChart" class="gv-cfg__scroll">
      <div class="gv-cfg__content">
        <div class="gv-cfg__group">
          <div class="gv-cfg__group-title">功能</div>
          <div class="gv-cfg__row"><span>缩略轴</span><el-switch v-model="cs.enableDataZoom" size="small" @change="emitChartStyle" /></div>
          <div class="gv-cfg__row"><span>空值处理</span><el-select v-model="cs.nullHandling" size="small" class="gv-cfg__sel" @change="emitChartStyle"><el-option label="跳过" value="skip" /><el-option label="补零" value="zero" /><el-option label="连接" value="connect" /><el-option label="虚线" value="dash" /></el-select></div>
          <div class="gv-cfg__row"><span>独立刷新(秒)</span><el-input-number v-model="cs.refreshInterval" :min="0" :max="3600" :step="10" :controls="false" size="small" class="gv-cfg__num" @change="emitChartStyle" /></div>
        </div>

        <div class="gv-cfg__group">
          <div class="gv-cfg__group-title">参考线</div>
          <div v-for="(line, i) in (cs.referenceLines || [])" :key="i" class="gv-cfg__option-row">
            <el-input v-model="line.label" size="small" placeholder="名称" style="width:70px" @input="emitChartStyle" />
            <el-input-number v-model="line.value" :controls="false" size="small" style="width:70px" @change="emitChartStyle" />
            <el-color-picker v-model="line.color" size="small" @change="emitChartStyle" />
            <button class="gv-cfg__rm-btn" @click="removeRef(i)"><Icon icon="ep:close" :size="12" /></button>
          </div>
          <button class="gv-cfg__add-btn" @click="addRef"><Icon icon="ep:plus" :size="13" /> 添加参考线</button>
        </div>

        <div class="gv-cfg__group">
          <div class="gv-cfg__group-title">联动与跳转</div>
          <div class="gv-cfg__row"><span>启用联动</span><el-switch v-model="cs.enableLinkage" size="small" @change="emitChartStyle" /></div>
          <div class="gv-cfg__row"><span>启用跳转</span><el-switch v-model="cs.enableJump" size="small" @change="emitChartStyle" /></div>
          <el-input v-if="cs.enableJump" v-model="cs.jumpUrl" size="small" placeholder="跳转URL" class="mt-4px" @input="emitChartStyle" />
        </div>
      </div>
    </el-scrollbar>

    <!-- Tab: 位置 -->
    <el-scrollbar v-show="activeTab === 'position'" class="gv-cfg__scroll">
      <div class="gv-cfg__content">
        <div class="gv-cfg__group">
          <div class="gv-cfg__group-title">网格位置与尺寸</div>
          <div class="gv-cfg__pos-grid">
            <div class="gv-cfg__pos-item"><span class="gv-cfg__pos-label">X</span><el-input-number v-model="localWidget.gridX" :min="0" :controls="false" size="small" @change="emitUpdate" /></div>
            <div class="gv-cfg__pos-item"><span class="gv-cfg__pos-label">Y</span><el-input-number v-model="localWidget.gridY" :min="0" :controls="false" size="small" @change="emitUpdate" /></div>
            <div class="gv-cfg__pos-item"><span class="gv-cfg__pos-label">W</span><el-input-number v-model="localWidget.gridW" :min="1" :controls="false" size="small" @change="emitUpdate" /></div>
            <div class="gv-cfg__pos-item"><span class="gv-cfg__pos-label">H</span><el-input-number v-model="localWidget.gridH" :min="1" :controls="false" size="small" @change="emitUpdate" /></div>
          </div>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import InlineChartEditor from '@/views/databi/components/InlineChartEditor.vue'
import { colorSchemes, getChartTypeClass, getStyleProperties } from '@/views/databi/components/chartTypeData'

defineOptions({ name: 'WidgetConfigPanel' })

const props = defineProps<{ widget: any }>()
const emit = defineEmits<{ update: [widget: any]; delete: [id: any] }>()

const activeTab = ref('data')
const localWidget = ref<any>({ config: {}, styleConfig: {} })
const chartConfig = ref<any>({})

const tabs = [
  { key: 'data',     label: '数据' },
  { key: 'style',    label: '样式' },
  { key: 'advanced', label: '高级', chartOnly: true },
  { key: 'position', label: '位置' }
]

const isChart = computed(() => {
  const t = localWidget.value.widgetType || localWidget.value.type || ''
  return t.startsWith('chart')
})

const visibleTabs = computed(() => tabs.filter(t => !t.chartOnly || isChart.value))

const isType = (...types: string[]) => types.includes(localWidget.value.widgetType || localWidget.value.type || '')

const chartType = computed(() => localWidget.value.config?.chartConfig?.chartType || 'column')
const typeClass  = computed(() => getChartTypeClass(chartType.value))
const styleProps = computed(() => getStyleProperties(typeClass.value))

// Chart style config
const defaultCs = {
  showLegend: true, legendPosition: 'top', legendFontSize: 12, legendColor: '#c4cfe5',
  showTitle: false, titleText: '', titleFontSize: 16, titleColor: '#e2e8f5', titleAlign: 'center', titleBold: false, titleItalic: false,
  showTooltip: true, tooltipBgColor: 'rgba(0,0,0,0.8)', tooltipFontColor: '#fff',
  showLabel: false, labelPosition: 'top', labelContent: 'value', labelFontSize: 12, labelColor: '#8a94aa',
  smooth: false, showArea: false, barWidth: 50,
  enableDataZoom: false, nullHandling: 'skip', refreshInterval: 0,
  showXLabel: true, xLabelRotate: 0, xAxisName: '', xLabelColor: '#5a6480', xAxisLineColor: '#252d42',
  showYLabel: true, yAxisName: '', yMin: '', yMax: '', yLabelColor: '#5a6480',
  colorScheme: null as string[] | null,
  referenceLines: [] as any[], conditionalStyles: [] as any[],
  enableLinkage: false, enableJump: false, jumpUrl: ''
}
const cs = ref<any>({ ...defaultCs })

watch(() => props.widget, (w) => {
  const copy = JSON.parse(JSON.stringify(w || { config: {}, styleConfig: {} }))
  if (!copy.config) copy.config = {}
  if (!copy.styleConfig) copy.styleConfig = {}
  localWidget.value = copy
  chartConfig.value = copy.config?.chartConfig || {}
  cs.value = { ...defaultCs, ...(chartConfig.value.styleConfig || {}) }
}, { immediate: true, deep: true })

const emitUpdate = () => emit('update', { ...localWidget.value })

const handleChartConfigChange = () => {
  if (!localWidget.value.config) localWidget.value.config = {}
  localWidget.value.config.chartConfig = { ...chartConfig.value }
  emitUpdate()
}

const emitChartStyle = () => {
  chartConfig.value.styleConfig = { ...cs.value }
  handleChartConfigChange()
}

const isActiveScheme = (s: string[]) => JSON.stringify(cs.value.colorScheme) === JSON.stringify(s)
const selectScheme   = (s: string[]) => { cs.value.colorScheme = [...s]; emitChartStyle() }

const addRef    = () => { if (!cs.value.referenceLines) cs.value.referenceLines = []; cs.value.referenceLines.push({ label: '', value: 0, color: '#f59e0b' }); emitChartStyle() }
const removeRef = (i: number) => { cs.value.referenceLines.splice(i, 1); emitChartStyle() }

const addTab    = () => { if (!localWidget.value.config.tabs) localWidget.value.config.tabs = []; localWidget.value.config.tabs.push({ label: '标签', chartId: null }); emitUpdate() }
const removeTab = (i: number) => { localWidget.value.config.tabs.splice(i, 1); emitUpdate() }
</script>

<style lang="scss" scoped>
$bg:       #161b27;
$bg-s:     #1c2233;
$bg-hover: rgba(255,255,255,.04);
$border:   #252d42;
$text-1:   #e2e8f5;
$text-2:   #8a94aa;
$text-3:   #5a6480;
$primary:  #4f80ff;
$danger:   #f56c6c;

.gv-cfg {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: $bg;
  color: $text-1;
}

// ── Header ─────────────────────────────────────────────────────────────────
.gv-cfg__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  padding: 0 14px;
  border-bottom: 1px solid $border;
  flex-shrink: 0;
}
.gv-cfg__header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.gv-cfg__type-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: $primary;
  flex-shrink: 0;
  box-shadow: 0 0 6px $primary;
}
.gv-cfg__title {
  font-size: 13px;
  font-weight: 600;
  color: $text-1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gv-cfg__del-btn {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: $text-3;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all .12s;
  flex-shrink: 0;
  &:hover { background: rgba($danger, .12); color: $danger; }
}

// ── Tab bar ────────────────────────────────────────────────────────────────
.gv-cfg__tabs {
  display: flex;
  border-bottom: 1px solid $border;
  flex-shrink: 0;
  background: $bg;
}
.gv-cfg__tab {
  flex: 1;
  padding: 9px 4px;
  font-size: 12px;
  color: $text-2;
  border: none;
  background: transparent;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all .12s;
  &:hover { color: $text-1; }
  &--active { color: $primary; border-bottom-color: $primary; font-weight: 600; }
}

.gv-cfg__scroll { flex: 1; }

// ── Content ────────────────────────────────────────────────────────────────
.gv-cfg__content { padding: 12px 12px 24px; }

.gv-cfg__section-title {
  font-size: 11px;
  color: $text-3;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .4px;
  margin-bottom: 8px;
}

.gv-cfg__group {
  margin-bottom: 16px;
  background: $bg-s;
  border-radius: 8px;
  border: 1px solid $border;
  padding: 10px 12px 12px;
}
.gv-cfg__group-title {
  font-size: 11px;
  color: $text-3;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .4px;
  margin-bottom: 10px;
}

.gv-cfg__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: $text-2;
  min-height: 30px;
  &:not(:last-child) { border-bottom: 1px solid rgba(255,255,255,.04); }
}

.gv-cfg__sel   { width: 100px; }
.gv-cfg__input { width: 100px; }
.gv-cfg__num   { width: 80px; }

.gv-cfg__textarea {
  width: 100%;
  margin-bottom: 8px;
  :deep(.el-textarea__inner) {
    background: rgba(255,255,255,.04);
    border-color: $border;
    color: $text-1;
    font-size: 12px;
    resize: vertical;
  }
}

// ── Color schemes ──────────────────────────────────────────────────────────
.gv-cfg__schemes { display: flex; flex-direction: column; gap: 4px; }
.gv-cfg__scheme {
  display: flex;
  gap: 4px;
  padding: 5px 8px;
  border-radius: 5px;
  border: 1.5px solid transparent;
  cursor: pointer;
  transition: all .12s;
  &:hover { background: rgba(255,255,255,.04); }
  &--active { border-color: $primary; background: rgba($primary, .08); }
}
.gv-cfg__scheme-dot { width: 15px; height: 15px; border-radius: 50%; flex-shrink: 0; }

// ── Option rows (reference lines / tabs) ──────────────────────────────────
.gv-cfg__option-row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 5px;
  .el-input { flex: 1; }
}
.gv-cfg__rm-btn {
  width: 22px; height: 22px;
  border: none; border-radius: 4px;
  background: transparent;
  color: $text-3; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  &:hover { background: rgba($danger,.12); color: $danger; }
}
.gv-cfg__add-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: $primary;
  background: transparent;
  border: 1px dashed rgba($primary,.35);
  border-radius: 5px;
  padding: 5px 10px;
  cursor: pointer;
  width: 100%;
  justify-content: center;
  margin-top: 4px;
  transition: all .12s;
  &:hover { background: rgba($primary,.08); }
}

// ── Position grid ──────────────────────────────────────────────────────────
.gv-cfg__pos-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.gv-cfg__pos-item {
  display: flex;
  align-items: center;
  gap: 6px;
  .el-input-number { flex: 1; }
}
.gv-cfg__pos-label {
  font-size: 12px;
  font-weight: 700;
  color: $primary;
  width: 14px;
  text-align: center;
  flex-shrink: 0;
}

// ── El component overrides ─────────────────────────────────────────────────
:deep(.el-input__wrapper) {
  background: rgba(255,255,255,.05) !important;
  border-color: $border !important;
  box-shadow: none !important;
}
:deep(.el-input__inner) { color: $text-1 !important; font-size: 12px !important; }
:deep(.el-select .el-input__wrapper) { background: rgba(255,255,255,.05) !important; }
:deep(.el-input-number .el-input__wrapper) { background: rgba(255,255,255,.05) !important; }
:deep(.el-switch__core) { border-color: $border; background: #2e3a52; }
:deep(.el-switch.is-checked .el-switch__core) { background: $primary; border-color: $primary; }
:deep(.el-radio-button__inner) {
  background: transparent !important;
  border-color: $border !important;
  color: $text-2 !important;
}
:deep(.el-radio-button.is-active .el-radio-button__inner) {
  background: rgba($primary,.2) !important;
  border-color: $primary !important;
  color: $primary !important;
}
</style>
