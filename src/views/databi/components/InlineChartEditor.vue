<template>
  <div class="ybi-inline-chart-editor">
    <!-- Dataset selector -->
    <div class="ybi-inline-chart-editor__section">
      <div class="ybi-inline-chart-editor__section-label">选择数据集</div>
      <div class="ybi-inline-chart-editor__dataset-row">
        <el-select
          v-model="config.datasetId"
          placeholder="请选择数据集"
          size="small"
          filterable
          class="ybi-inline-chart-editor__dataset-select"
          @change="handleDatasetChange"
        >
          <el-option
            v-for="ds in datasetList"
            :key="ds.id"
            :label="ds.name"
            :value="ds.id"
          />
        </el-select>
        <el-button
          size="small"
          :icon="Search"
          circle
          :loading="loadingDatasets"
          @click="loadDatasets"
        />
      </div>
    </div>

    <!-- Chart type picker -->
    <div class="ybi-inline-chart-editor__section">
      <div class="ybi-inline-chart-editor__section-label">切换图表</div>
      <el-popover
        :visible="chartPickerVisible"
        placement="bottom-start"
        :width="520"
        :popper-class="'ybi-chart-picker-popover'"
        @update:visible="chartPickerVisible = $event"
      >
        <template #reference>
          <div class="ybi-inline-chart-editor__chart-trigger" @click="chartPickerVisible = !chartPickerVisible">
            <div class="ybi-inline-chart-editor__chart-thumb" v-html="getThumb(config.chartType)"></div>
            <span class="ybi-inline-chart-editor__chart-name">{{ getChartLabel(config.chartType) }}</span>
            <Icon icon="ep:arrow-down" :size="12" class="ybi-inline-chart-editor__chart-arrow" />
          </div>
        </template>
        <div class="ybi-inline-chart-editor__picker">
          <div class="ybi-inline-chart-editor__picker-nav">
            <div
              v-for="cat in chartCategories"
              :key="cat.key"
              class="ybi-inline-chart-editor__picker-nav-item"
              :class="{ active: pickerActiveTab === cat.key }"
              @click="pickerActiveTab = cat.key"
            >{{ cat.name }}</div>
          </div>
          <div class="ybi-inline-chart-editor__picker-grid">
            <div class="ybi-inline-chart-editor__picker-title">{{ pickerActiveCategory?.name }}</div>
            <div class="ybi-inline-chart-editor__picker-items">
              <div
                v-for="item in pickerActiveCategory?.types || []"
                :key="item.value"
                class="ybi-inline-chart-editor__picker-card"
                :class="{ active: config.chartType === item.value }"
                @click="handleChartTypeSelect(item.value)"
              >
                <div class="ybi-inline-chart-editor__picker-card-thumb" v-html="getThumb(item.value)"></div>
                <span class="ybi-inline-chart-editor__picker-card-label">{{ item.label }}</span>
              </div>
            </div>
          </div>
        </div>
      </el-popover>
    </div>

    <!-- Dimension / Metric zones (varies by chart type class) -->
    <div class="ybi-inline-chart-editor__zones">
      <!-- table-info: single combined zone -->
      <template v-if="currentTypeClass === 'table-info'">
        <div class="ybi-inline-chart-editor__zone">
          <div class="ybi-inline-chart-editor__zone-header">
            <span class="ybi-inline-chart-editor__zone-title">列</span>
            <span class="ybi-inline-chart-editor__zone-count">{{ config.dimensions.length + config.metrics.length }}</span>
            <span
              v-if="config.dimensions.length + config.metrics.length > 0"
              class="ybi-inline-chart-editor__zone-clear"
              @click="clearAllColumns"
            >
              <Icon icon="ep:close" :size="12" />
            </span>
          </div>
          <div
            class="ybi-inline-chart-editor__zone-body"
            :class="{ 'ybi-inline-chart-editor__zone-body--over': dragOverTarget === 'columns' }"
            @dragover.prevent="dragOverTarget = 'columns'"
            @dragleave="dragOverTarget = null"
            @drop="handleDropColumn($event)"
          >
            <template v-if="config.dimensions.length + config.metrics.length === 0">
              <span class="ybi-inline-chart-editor__zone-placeholder">拖拽字段到此处</span>
            </template>
            <div v-for="(dim, idx) in config.dimensions" :key="'d-' + idx" class="ybi-inline-chart-editor__chip ybi-inline-chart-editor__chip--dim">
              <span class="ybi-inline-chart-editor__chip-name">{{ dim.alias || dim.originName }}</span>
              <el-select
                v-if="isDateField(dim)"
                v-model="dim.granularity"
                size="small"
                class="ybi-inline-chart-editor__chip-gran"
                @change="emitChange"
              >
                <el-option label="年" value="year" />
                <el-option label="季" value="quarter" />
                <el-option label="月" value="month" />
                <el-option label="周" value="week" />
                <el-option label="日" value="day" />
                <el-option label="时" value="hour" />
              </el-select>
              <el-button link size="small" @click="removeDimension(idx)">
                <Icon icon="ep:close" :size="10" />
              </el-button>
            </div>
            <div v-for="(metric, idx) in config.metrics" :key="'m-' + idx" class="ybi-inline-chart-editor__chip ybi-inline-chart-editor__chip--metric">
              <span class="ybi-inline-chart-editor__chip-name">{{ metric.alias || metric.originName }}</span>
              <el-select v-model="metric.aggregation" size="small" class="ybi-inline-chart-editor__chip-agg" @change="emitChange">
                <el-option label="SUM" value="SUM" />
                <el-option label="AVG" value="AVG" />
                <el-option label="COUNT" value="COUNT" />
                <el-option label="MAX" value="MAX" />
                <el-option label="MIN" value="MIN" />
                <el-option label="COUNT_DISTINCT" value="COUNT_DISTINCT" />
              </el-select>
              <el-button link size="small" @click="removeMetric(idx)">
                <Icon icon="ep:close" :size="10" />
              </el-button>
            </div>
          </div>
        </div>
      </template>

      <!-- table-normal: row dim + col dim + metric -->
      <template v-else-if="currentTypeClass === 'table-normal'">
        <div class="ybi-inline-chart-editor__zone">
          <div class="ybi-inline-chart-editor__zone-header">
            <span class="ybi-inline-chart-editor__zone-title">行维度</span>
            <span class="ybi-inline-chart-editor__zone-count">{{ config.dimensions.length }}</span>
            <span v-if="config.dimensions.length > 0" class="ybi-inline-chart-editor__zone-clear" @click="config.dimensions = []; emitChange()">
              <Icon icon="ep:close" :size="12" />
            </span>
          </div>
          <div
            class="ybi-inline-chart-editor__zone-body"
            :class="{ 'ybi-inline-chart-editor__zone-body--over': dragOverTarget === 'dimensions' }"
            @dragover.prevent="dragOverTarget = 'dimensions'"
            @dragleave="dragOverTarget = null"
            @drop="handleDropDimension($event)"
          >
            <span v-if="config.dimensions.length === 0" class="ybi-inline-chart-editor__zone-placeholder">拖拽维度字段到此处</span>
            <div v-for="(dim, idx) in config.dimensions" :key="idx" class="ybi-inline-chart-editor__chip ybi-inline-chart-editor__chip--dim">
              <span class="ybi-inline-chart-editor__chip-name">{{ dim.alias || dim.originName }}</span>
              <el-select v-if="isDateField(dim)" v-model="dim.granularity" size="small" class="ybi-inline-chart-editor__chip-gran" @change="emitChange">
                <el-option label="年" value="year" />
                <el-option label="季" value="quarter" />
                <el-option label="月" value="month" />
                <el-option label="周" value="week" />
                <el-option label="日" value="day" />
                <el-option label="时" value="hour" />
              </el-select>
              <el-button link size="small" @click="removeDimension(idx)"><Icon icon="ep:close" :size="10" /></el-button>
            </div>
          </div>
        </div>

        <div class="ybi-inline-chart-editor__zone">
          <div class="ybi-inline-chart-editor__zone-header">
            <span class="ybi-inline-chart-editor__zone-title">列维度</span>
            <span class="ybi-inline-chart-editor__zone-count">{{ (config.columnDimensions || []).length }}</span>
            <span v-if="(config.columnDimensions || []).length > 0" class="ybi-inline-chart-editor__zone-clear" @click="config.columnDimensions = []; emitChange()">
              <Icon icon="ep:close" :size="12" />
            </span>
          </div>
          <div
            class="ybi-inline-chart-editor__zone-body"
            :class="{ 'ybi-inline-chart-editor__zone-body--over': dragOverTarget === 'columnDimensions' }"
            @dragover.prevent="dragOverTarget = 'columnDimensions'"
            @dragleave="dragOverTarget = null"
            @drop="handleDropColumnDimension($event)"
          >
            <span v-if="(config.columnDimensions || []).length === 0" class="ybi-inline-chart-editor__zone-placeholder">拖拽列维度字段到此处</span>
            <div v-for="(dim, idx) in (config.columnDimensions || [])" :key="idx" class="ybi-inline-chart-editor__chip ybi-inline-chart-editor__chip--dim">
              <span class="ybi-inline-chart-editor__chip-name">{{ dim.alias || dim.originName }}</span>
              <el-button link size="small" @click="removeColumnDimension(idx)"><Icon icon="ep:close" :size="10" /></el-button>
            </div>
          </div>
        </div>

        <div class="ybi-inline-chart-editor__zone">
          <div class="ybi-inline-chart-editor__zone-header">
            <span class="ybi-inline-chart-editor__zone-title">数值</span>
            <span class="ybi-inline-chart-editor__zone-count">{{ config.metrics.length }}</span>
            <span v-if="config.metrics.length > 0" class="ybi-inline-chart-editor__zone-clear" @click="config.metrics = []; emitChange()">
              <Icon icon="ep:close" :size="12" />
            </span>
          </div>
          <div
            class="ybi-inline-chart-editor__zone-body"
            :class="{ 'ybi-inline-chart-editor__zone-body--over': dragOverTarget === 'metrics' }"
            @dragover.prevent="dragOverTarget = 'metrics'"
            @dragleave="dragOverTarget = null"
            @drop="handleDropMetric($event)"
          >
            <span v-if="config.metrics.length === 0" class="ybi-inline-chart-editor__zone-placeholder">拖拽指标字段到此处</span>
            <div v-for="(metric, idx) in config.metrics" :key="idx" class="ybi-inline-chart-editor__chip ybi-inline-chart-editor__chip--metric">
              <span class="ybi-inline-chart-editor__chip-name">{{ metric.alias || metric.originName }}</span>
              <el-select v-model="metric.aggregation" size="small" class="ybi-inline-chart-editor__chip-agg" @change="emitChange">
                <el-option label="SUM" value="SUM" />
                <el-option label="AVG" value="AVG" />
                <el-option label="COUNT" value="COUNT" />
                <el-option label="MAX" value="MAX" />
                <el-option label="MIN" value="MIN" />
                <el-option label="COUNT_DISTINCT" value="COUNT_DISTINCT" />
              </el-select>
              <el-button link size="small" @click="removeMetric(idx)"><Icon icon="ep:close" :size="10" /></el-button>
            </div>
          </div>
        </div>
      </template>

      <!-- indicator: metrics-only -->
      <template v-else-if="currentTypeClass === 'indicator'">
        <div class="ybi-inline-chart-editor__zone">
          <div class="ybi-inline-chart-editor__zone-header">
            <span class="ybi-inline-chart-editor__zone-title">指标</span>
            <span class="ybi-inline-chart-editor__zone-count">{{ config.metrics.length }}</span>
            <span v-if="config.metrics.length > 0" class="ybi-inline-chart-editor__zone-clear" @click="config.metrics = []; emitChange()">
              <Icon icon="ep:close" :size="12" />
            </span>
          </div>
          <div
            class="ybi-inline-chart-editor__zone-body"
            :class="{ 'ybi-inline-chart-editor__zone-body--over': dragOverTarget === 'metrics' }"
            @dragover.prevent="dragOverTarget = 'metrics'"
            @dragleave="dragOverTarget = null"
            @drop="handleDropMetric($event)"
          >
            <span v-if="config.metrics.length === 0" class="ybi-inline-chart-editor__zone-placeholder">拖拽指标字段到此处</span>
            <div v-for="(metric, idx) in config.metrics" :key="idx" class="ybi-inline-chart-editor__chip ybi-inline-chart-editor__chip--metric">
              <span class="ybi-inline-chart-editor__chip-name">{{ metric.alias || metric.originName }}</span>
              <el-select v-model="metric.aggregation" size="small" class="ybi-inline-chart-editor__chip-agg" @change="emitChange">
                <el-option label="SUM" value="SUM" />
                <el-option label="AVG" value="AVG" />
                <el-option label="COUNT" value="COUNT" />
                <el-option label="MAX" value="MAX" />
                <el-option label="MIN" value="MIN" />
                <el-option label="COUNT_DISTINCT" value="COUNT_DISTINCT" />
              </el-select>
              <el-button link size="small" @click="removeMetric(idx)"><Icon icon="ep:close" :size="10" /></el-button>
            </div>
          </div>
        </div>
      </template>

      <!-- default chart: dimension + metric -->
      <template v-else>
        <div class="ybi-inline-chart-editor__zone">
          <div class="ybi-inline-chart-editor__zone-header">
            <span class="ybi-inline-chart-editor__zone-title">维度</span>
            <span class="ybi-inline-chart-editor__zone-count">{{ config.dimensions.length }}</span>
            <span v-if="config.dimensions.length > 0" class="ybi-inline-chart-editor__zone-clear" @click="config.dimensions = []; emitChange()">
              <Icon icon="ep:close" :size="12" />
            </span>
          </div>
          <div
            class="ybi-inline-chart-editor__zone-body"
            :class="{ 'ybi-inline-chart-editor__zone-body--over': dragOverTarget === 'dimensions' }"
            @dragover.prevent="dragOverTarget = 'dimensions'"
            @dragleave="dragOverTarget = null"
            @drop="handleDropDimension($event)"
          >
            <span v-if="config.dimensions.length === 0" class="ybi-inline-chart-editor__zone-placeholder">拖拽维度字段到此处</span>
            <div v-for="(dim, idx) in config.dimensions" :key="idx" class="ybi-inline-chart-editor__chip ybi-inline-chart-editor__chip--dim">
              <span class="ybi-inline-chart-editor__chip-name">{{ dim.alias || dim.originName }}</span>
              <el-select v-if="isDateField(dim)" v-model="dim.granularity" size="small" class="ybi-inline-chart-editor__chip-gran" @change="emitChange">
                <el-option label="年" value="year" />
                <el-option label="季" value="quarter" />
                <el-option label="月" value="month" />
                <el-option label="周" value="week" />
                <el-option label="日" value="day" />
                <el-option label="时" value="hour" />
              </el-select>
              <el-button link size="small" @click="removeDimension(idx)"><Icon icon="ep:close" :size="10" /></el-button>
            </div>
          </div>
        </div>

        <div class="ybi-inline-chart-editor__zone">
          <div class="ybi-inline-chart-editor__zone-header">
            <span class="ybi-inline-chart-editor__zone-title">指标</span>
            <span class="ybi-inline-chart-editor__zone-count">{{ config.metrics.length }}</span>
            <span v-if="config.metrics.length > 0" class="ybi-inline-chart-editor__zone-clear" @click="config.metrics = []; emitChange()">
              <Icon icon="ep:close" :size="12" />
            </span>
          </div>
          <div
            class="ybi-inline-chart-editor__zone-body"
            :class="{ 'ybi-inline-chart-editor__zone-body--over': dragOverTarget === 'metrics' }"
            @dragover.prevent="dragOverTarget = 'metrics'"
            @dragleave="dragOverTarget = null"
            @drop="handleDropMetric($event)"
          >
            <span v-if="config.metrics.length === 0" class="ybi-inline-chart-editor__zone-placeholder">拖拽指标字段到此处</span>
            <div v-for="(metric, idx) in config.metrics" :key="idx" class="ybi-inline-chart-editor__chip ybi-inline-chart-editor__chip--metric">
              <span class="ybi-inline-chart-editor__chip-name">{{ metric.alias || metric.originName }}</span>
              <el-select v-model="metric.aggregation" size="small" class="ybi-inline-chart-editor__chip-agg" @change="emitChange">
                <el-option label="SUM" value="SUM" />
                <el-option label="AVG" value="AVG" />
                <el-option label="COUNT" value="COUNT" />
                <el-option label="MAX" value="MAX" />
                <el-option label="MIN" value="MIN" />
                <el-option label="COUNT_DISTINCT" value="COUNT_DISTINCT" />
              </el-select>
              <el-button link size="small" @click="removeMetric(idx)"><Icon icon="ep:close" :size="10" /></el-button>
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- Collapsible sections: filter, sort, style, result limit -->
    <el-collapse v-model="expandedSections" class="ybi-inline-chart-editor__collapse">
      <!-- Filter -->
      <el-collapse-item title="筛选" name="filter">
        <div class="ybi-inline-chart-editor__filter-list">
          <div v-for="(filter, idx) in config.filters" :key="idx" class="ybi-inline-chart-editor__filter-row">
            <span class="ybi-inline-chart-editor__filter-tag">{{ filter.field }}</span>
            <el-select v-model="filter.operator" size="small" class="ybi-inline-chart-editor__filter-op" @change="emitChange">
              <el-option label="=" value="eq" />
              <el-option label="!=" value="ne" />
              <el-option label=">" value="gt" />
              <el-option label=">=" value="gte" />
              <el-option label="<" value="lt" />
              <el-option label="<=" value="lte" />
              <el-option label="包含" value="in" />
              <el-option label="不包含" value="not_in" />
              <el-option label="为空" value="is_null" />
              <el-option label="不为空" value="is_not_null" />
              <el-option label="介于" value="between" />
              <el-option label="模糊匹配" value="like" />
            </el-select>
            <el-input
              v-if="!['is_null', 'is_not_null'].includes(filter.operator)"
              v-model="filter.values"
              placeholder="值"
              size="small"
              class="ybi-inline-chart-editor__filter-val"
              @change="emitChange"
            />
            <el-button link size="small" type="danger" @click="removeFilter(idx)">
              <Icon icon="ep:close" :size="10" />
            </el-button>
          </div>
          <el-button size="small" text type="primary" @click="addFilter">
            <Icon icon="ep:plus" class="mr-4px" />添加筛选
          </el-button>
        </div>
      </el-collapse-item>

      <!-- Sort -->
      <el-collapse-item title="排序" name="sort">
        <div class="ybi-inline-chart-editor__sort-list">
          <div v-for="(sort, idx) in config.sorts" :key="idx" class="ybi-inline-chart-editor__sort-row">
            <span class="ybi-inline-chart-editor__sort-tag">{{ sort.field }}</span>
            <el-select v-model="sort.direction" size="small" class="ybi-inline-chart-editor__sort-dir" @change="emitChange">
              <el-option label="升序 ASC" value="ASC" />
              <el-option label="降序 DESC" value="DESC" />
            </el-select>
            <el-button link size="small" type="danger" @click="removeSort(idx)">
              <Icon icon="ep:close" :size="10" />
            </el-button>
          </div>
          <el-button size="small" text type="primary" @click="addSort">
            <Icon icon="ep:plus" class="mr-4px" />添加排序
          </el-button>
        </div>
      </el-collapse-item>

      <!-- Style -->
      <el-collapse-item title="样式" name="style">
        <div class="ybi-inline-chart-editor__style-section">
          <div class="ybi-inline-chart-editor__style-row">
            <span>图例</span>
            <el-switch v-model="config.styleConfig.showLegend" size="small" @change="emitChange" />
          </div>
          <div class="ybi-inline-chart-editor__style-row">
            <span>标题</span>
            <el-switch v-model="config.styleConfig.showTitle" size="small" @change="emitChange" />
          </div>
          <div class="ybi-inline-chart-editor__style-row">
            <span>提示框</span>
            <el-switch v-model="config.styleConfig.showTooltip" size="small" @change="emitChange" />
          </div>
          <div class="ybi-inline-chart-editor__style-row">
            <span>缩略轴</span>
            <el-switch v-model="config.styleConfig.enableDataZoom" size="small" @change="emitChange" />
          </div>
          <div class="ybi-inline-chart-editor__style-row">
            <span>空值处理</span>
            <el-select v-model="config.nullHandling" size="small" class="ybi-inline-chart-editor__style-select" @change="emitChange">
              <el-option label="跳过" value="skip" />
              <el-option label="补零" value="zero" />
              <el-option label="连接" value="connect" />
              <el-option label="虚线" value="dash" />
            </el-select>
          </div>
          <div class="ybi-inline-chart-editor__style-row">
            <span>配色方案</span>
          </div>
          <div class="ybi-inline-chart-editor__color-schemes">
            <div
              v-for="(scheme, idx) in colorSchemes"
              :key="idx"
              class="ybi-inline-chart-editor__color-scheme"
              :class="{ active: isActiveScheme(scheme) }"
              @click="selectColorScheme(scheme)"
            >
              <span v-for="(c, ci) in scheme" :key="ci" class="ybi-inline-chart-editor__color-dot" :style="{ background: c }"></span>
            </div>
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>

    <!-- Result limit -->
    <div class="ybi-inline-chart-editor__section">
      <div class="ybi-inline-chart-editor__section-label">结果展示</div>
      <div class="ybi-inline-chart-editor__result-row">
        <el-radio-group v-model="resultLimitMode" size="small" @change="handleResultLimitModeChange">
          <el-radio-button value="all">全部</el-radio-button>
          <el-radio-button value="limit">限制</el-radio-button>
        </el-radio-group>
        <el-input-number
          v-if="resultLimitMode === 'limit'"
          v-model="config.resultLimit"
          :min="1"
          :max="100000"
          :step="100"
          size="small"
          :controls="false"
          class="ybi-inline-chart-editor__result-num"
          @change="emitChange"
        />
      </div>
    </div>

    <!-- Update button -->
    <div class="ybi-inline-chart-editor__footer">
      <el-button type="primary" class="ybi-inline-chart-editor__update-btn" @click="emitChange">
        更新图表数据
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { DatasetApi } from '@/api/databi/dataset'
import type { DatasetFieldVO } from '@/api/databi/dataset'
import {
  chartCategories,
  getChartLabel,
  getThumb,
  colorSchemes,
  getChartTypeClass,
  getCategoryForType
} from '@/views/databi/components/chartTypeData'

defineOptions({ name: 'InlineChartEditor' })

interface DimensionItem {
  originName: string
  alias?: string
  fieldType: string
  role: string
  granularity?: string
  dateFormat?: string
}

interface MetricItem {
  originName: string
  alias?: string
  fieldType: string
  role: string
  aggregation: string
}

interface FilterItem {
  field: string
  operator: string
  values: string
}

interface SortItem {
  field: string
  direction: string
}

interface StyleConfig {
  showLegend: boolean
  showTitle: boolean
  showTooltip: boolean
  enableDataZoom: boolean
  colorScheme: string[] | null
}

interface ChartConfig {
  chartType: string
  datasetId: number | null
  dimensions: DimensionItem[]
  columnDimensions?: DimensionItem[]
  metrics: MetricItem[]
  filters: FilterItem[]
  sorts: SortItem[]
  styleConfig: StyleConfig
  nullHandling: string
  resultLimit: number
}

const props = defineProps<{ modelValue?: any }>()
const emit = defineEmits<{
  'update:modelValue': [value: any]
  change: []
}>()

// Default config
const defaultConfig = (): ChartConfig => ({
  chartType: 'column',
  datasetId: null,
  dimensions: [],
  columnDimensions: [],
  metrics: [],
  filters: [],
  sorts: [],
  styleConfig: {
    showLegend: true,
    showTitle: false,
    showTooltip: true,
    enableDataZoom: false,
    colorScheme: null
  },
  nullHandling: 'skip',
  resultLimit: 1000
})

const config = ref<ChartConfig>(defaultConfig())

// Sync from parent v-model
watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      const merged = { ...defaultConfig(), ...val }
      if (!merged.dimensions) merged.dimensions = []
      if (!merged.metrics) merged.metrics = []
      if (!merged.filters) merged.filters = []
      if (!merged.sorts) merged.sorts = []
      if (!merged.styleConfig) merged.styleConfig = { showLegend: true, showTitle: false, showTooltip: true, enableDataZoom: false, colorScheme: null }
      config.value = merged
    }
  },
  { immediate: true, deep: true }
)

// Chart type class
const currentTypeClass = computed(() => getChartTypeClass(config.value.chartType))

// Dataset loading
const datasetList = ref<any[]>([])
const loadingDatasets = ref(false)
const _datasetFields = ref<DatasetFieldVO[]>([])

const loadDatasets = async () => {
  loadingDatasets.value = true
  try {
    datasetList.value = await DatasetApi.getDatasetList()
  } catch {
    // silently fail
  } finally {
    loadingDatasets.value = false
  }
}

const loadDatasetFields = async (datasetId: number) => {
  try {
    _datasetFields.value = await DatasetApi.getDatasetFieldList(datasetId)
  } catch {
    _datasetFields.value = []
  }
}

const handleDatasetChange = (dsId: number) => {
  config.value.dimensions = []
  config.value.columnDimensions = []
  config.value.metrics = []
  config.value.filters = []
  config.value.sorts = []
  if (dsId) loadDatasetFields(dsId)
  emitChange()
}

// Load datasets on mount
onMounted(() => {
  loadDatasets()
})

// Chart type picker
const chartPickerVisible = ref(false)
const pickerActiveTab = ref(getCategoryForType(config.value.chartType))
const pickerActiveCategory = computed(() => chartCategories.find((c) => c.key === pickerActiveTab.value))

const handleChartTypeSelect = (value: string) => {
  config.value.chartType = value
  chartPickerVisible.value = false
  emitChange()
}

// Drag/drop targets
const dragOverTarget = ref<string | null>(null)

const isDateField = (field: DimensionItem): boolean => {
  const dateTypes = ['date', 'datetime', 'timestamp', 'DATE', 'DATETIME', 'TIMESTAMP']
  return dateTypes.includes(field.fieldType)
}

const parseDropData = (event: DragEvent): any | null => {
  dragOverTarget.value = null
  if (!event.dataTransfer) return null
  const raw = event.dataTransfer.getData('application/json')
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

// Drop handlers
const handleDropDimension = (event: DragEvent) => {
  const field = parseDropData(event)
  if (!field) return
  if (config.value.dimensions.some((d) => d.originName === field.originName)) return
  config.value.dimensions.push({
    originName: field.originName,
    alias: field.alias,
    fieldType: field.fieldType,
    role: field.role,
    dateFormat: field.dateFormat,
    granularity: isDateField(field) ? 'day' : undefined
  })
  emitChange()
}

const handleDropMetric = (event: DragEvent) => {
  const field = parseDropData(event)
  if (!field) return
  if (config.value.metrics.some((m) => m.originName === field.originName)) return
  config.value.metrics.push({
    originName: field.originName,
    alias: field.alias,
    fieldType: field.fieldType,
    role: field.role,
    aggregation: 'SUM'
  })
  emitChange()
}

const handleDropColumn = (event: DragEvent) => {
  const field = parseDropData(event)
  if (!field) return
  // For table-info, add as dimension or metric depending on field type
  const iconType = (field.fieldType || '').toUpperCase()
  const isNumeric = ['NUMBER', 'DECIMAL', 'INT', 'INTEGER', 'BIGINT', 'FLOAT', 'DOUBLE'].includes(iconType)
  if (isNumeric) {
    if (config.value.metrics.some((m) => m.originName === field.originName)) return
    config.value.metrics.push({
      originName: field.originName,
      alias: field.alias,
      fieldType: field.fieldType,
      role: field.role,
      aggregation: 'SUM'
    })
  } else {
    if (config.value.dimensions.some((d) => d.originName === field.originName)) return
    config.value.dimensions.push({
      originName: field.originName,
      alias: field.alias,
      fieldType: field.fieldType,
      role: field.role,
      dateFormat: field.dateFormat,
      granularity: isDateField(field) ? 'day' : undefined
    })
  }
  emitChange()
}

const handleDropColumnDimension = (event: DragEvent) => {
  const field = parseDropData(event)
  if (!field) return
  if (!config.value.columnDimensions) config.value.columnDimensions = []
  if (config.value.columnDimensions.some((d) => d.originName === field.originName)) return
  config.value.columnDimensions.push({
    originName: field.originName,
    alias: field.alias,
    fieldType: field.fieldType,
    role: field.role
  })
  emitChange()
}

// Remove helpers
const removeDimension = (idx: number) => {
  config.value.dimensions.splice(idx, 1)
  emitChange()
}
const removeMetric = (idx: number) => {
  config.value.metrics.splice(idx, 1)
  emitChange()
}
const removeColumnDimension = (idx: number) => {
  if (config.value.columnDimensions) config.value.columnDimensions.splice(idx, 1)
  emitChange()
}
const clearAllColumns = () => {
  config.value.dimensions = []
  config.value.metrics = []
  emitChange()
}

// Filter
const addFilter = () => {
  config.value.filters.push({ field: '', operator: 'eq', values: '' })
}
const removeFilter = (idx: number) => {
  config.value.filters.splice(idx, 1)
  emitChange()
}

// Sort
const addSort = () => {
  config.value.sorts.push({ field: '', direction: 'ASC' })
}
const removeSort = (idx: number) => {
  config.value.sorts.splice(idx, 1)
  emitChange()
}

// Style - color scheme
const isActiveScheme = (scheme: string[]) => {
  const current = config.value.styleConfig.colorScheme
  if (!current) return false
  return JSON.stringify(current) === JSON.stringify(scheme)
}
const selectColorScheme = (scheme: string[]) => {
  config.value.styleConfig.colorScheme = [...scheme]
  emitChange()
}

// Result limit mode
const resultLimitMode = ref<'all' | 'limit'>('limit')

watch(() => config.value.resultLimit, (val) => {
  resultLimitMode.value = val === 0 ? 'all' : 'limit'
}, { immediate: true })

const handleResultLimitModeChange = (mode: 'all' | 'limit') => {
  if (mode === 'all') {
    config.value.resultLimit = 0
  } else {
    config.value.resultLimit = 1000
  }
  emitChange()
}

// Collapsed sections
const expandedSections = ref<string[]>([])

// Emit change to parent
const emitChange = () => {
  emit('update:modelValue', { ...config.value })
  nextTick(() => emit('change'))
}
</script>

<style scoped lang="scss">
.ybi-inline-chart-editor {
  padding: 0 4px;
}

// ─── Section ────────────────────────────────────────────────────────────────
.ybi-inline-chart-editor__section {
  padding: 10px 8px;
  border-bottom: 1px solid #f0f0f0;
}

.ybi-inline-chart-editor__section-label {
  font-size: 12px;
  font-weight: 500;
  color: #1f2329;
  margin-bottom: 8px;
}

// ─── Dataset row ────────────────────────────────────────────────────────────
.ybi-inline-chart-editor__dataset-row {
  display: flex;
  gap: 6px;
  align-items: center;
}

.ybi-inline-chart-editor__dataset-select {
  flex: 1;
}

// ─── Chart type trigger ─────────────────────────────────────────────────────
.ybi-inline-chart-editor__chart-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: #3370ff;
  }
}

.ybi-inline-chart-editor__chart-thumb {
  width: 28px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  :deep(svg) {
    width: 100%;
    height: 100%;
  }
}

.ybi-inline-chart-editor__chart-name {
  flex: 1;
  font-size: 13px;
  color: #1f2329;
}

.ybi-inline-chart-editor__chart-arrow {
  color: #646a73;
  transition: transform 0.2s;
}

// ─── Chart picker popover ───────────────────────────────────────────────────
.ybi-inline-chart-editor__picker {
  display: flex;
  height: 380px;
}

.ybi-inline-chart-editor__picker-nav {
  width: 82px;
  flex-shrink: 0;
  border-right: 1px solid #e8e8e8;
  padding-right: 6px;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.08);
    border-radius: 2px;
  }
}

.ybi-inline-chart-editor__picker-nav-item {
  padding: 8px 10px;
  font-size: 12px;
  color: #646a73;
  cursor: pointer;
  border-radius: 6px;
  margin-bottom: 2px;
  transition: all 0.15s;

  &:hover {
    color: #3370ff;
    background: rgba(51, 112, 255, 0.06);
  }

  &.active {
    color: #3370ff;
    font-weight: 600;
    background: rgba(51, 112, 255, 0.1);
  }
}

.ybi-inline-chart-editor__picker-grid {
  flex: 1;
  padding-left: 10px;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.08);
    border-radius: 2px;
  }
}

.ybi-inline-chart-editor__picker-title {
  font-size: 12px;
  font-weight: 600;
  color: #1f2329;
  margin-bottom: 8px;
  padding-left: 4px;
}

.ybi-inline-chart-editor__picker-items {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.ybi-inline-chart-editor__picker-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 4px 6px;
  cursor: pointer;
  border-radius: 6px;
  border: 2px solid transparent;
  background: #f7f8fa;
  transition: all 0.2s;

  &:hover {
    background: #eef3ff;
    border-color: rgba(51, 112, 255, 0.3);
  }

  &.active {
    background: #eef3ff;
    border-color: #3370ff;
  }

  &:active {
    transform: scale(0.96);
  }
}

.ybi-inline-chart-editor__picker-card-thumb {
  width: 60px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 4px;
  overflow: hidden;
  padding: 3px;

  :deep(svg) {
    width: 100%;
    height: 100%;
  }
}

.ybi-inline-chart-editor__picker-card-label {
  font-size: 10px;
  color: #646a73;
  text-align: center;
  line-height: 1.2;
}

// ─── Zones ──────────────────────────────────────────────────────────────────
.ybi-inline-chart-editor__zones {
  padding: 0 8px;
}

.ybi-inline-chart-editor__zone {
  margin-bottom: 8px;
}

.ybi-inline-chart-editor__zone-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 0;
}

.ybi-inline-chart-editor__zone-title {
  font-size: 12px;
  font-weight: 500;
  color: #1f2329;
}

.ybi-inline-chart-editor__zone-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 9px;
  background: #f0f0f0;
  font-size: 10px;
  color: #646a73;
  font-weight: 500;
}

.ybi-inline-chart-editor__zone-clear {
  margin-left: auto;
  cursor: pointer;
  color: #999;
  display: flex;
  align-items: center;

  &:hover {
    color: #f54a45;
  }
}

.ybi-inline-chart-editor__zone-body {
  min-height: 36px;
  padding: 6px;
  border: 1px dashed #e8e8e8;
  border-radius: 6px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  transition: all 0.2s;

  &--over {
    border-color: #3370ff;
    background: rgba(51, 112, 255, 0.04);
  }
}

.ybi-inline-chart-editor__zone-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  font-size: 11px;
  color: #c0c4cc;
}

// ─── Chips ──────────────────────────────────────────────────────────────────
.ybi-inline-chart-editor__chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12px;

  &--dim {
    border: 1px solid #3370ff;
    background: #fff;
    color: #3370ff;
  }

  &--metric {
    border: 1px solid #00a870;
    background: rgba(0, 168, 112, 0.04);
    color: #00a870;
  }
}

.ybi-inline-chart-editor__chip-name {
  max-width: 80px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ybi-inline-chart-editor__chip-gran {
  width: 52px;
}

.ybi-inline-chart-editor__chip-agg {
  width: 68px;
}

// ─── Collapse ───────────────────────────────────────────────────────────────
.ybi-inline-chart-editor__collapse {
  border: none;
  margin: 0 8px;

  :deep(.el-collapse-item__header) {
    height: 34px;
    line-height: 34px;
    font-size: 12px;
    font-weight: 500;
    background: transparent;
    border-bottom: 1px solid #f0f0f0;
    padding: 0 4px;
    color: #1f2329;
  }

  :deep(.el-collapse-item__wrap) {
    border: none;
    background: transparent;
  }

  :deep(.el-collapse-item__content) {
    padding: 6px 0 10px;
  }
}

// ─── Filter rows ────────────────────────────────────────────────────────────
.ybi-inline-chart-editor__filter-list,
.ybi-inline-chart-editor__sort-list {
  padding: 0 4px;
}

.ybi-inline-chart-editor__filter-row,
.ybi-inline-chart-editor__sort-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}

.ybi-inline-chart-editor__filter-tag,
.ybi-inline-chart-editor__sort-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 11px;
  white-space: nowrap;
  flex-shrink: 0;
  max-width: 80px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ybi-inline-chart-editor__filter-tag {
  background: rgba(230, 162, 60, 0.1);
  border: 1px solid rgba(230, 162, 60, 0.3);
  color: #e6a23c;
}

.ybi-inline-chart-editor__sort-tag {
  background: rgba(144, 147, 153, 0.1);
  border: 1px solid rgba(144, 147, 153, 0.3);
  color: #909399;
}

.ybi-inline-chart-editor__filter-op {
  width: 80px;
  flex-shrink: 0;
}

.ybi-inline-chart-editor__filter-val {
  flex: 1;
  min-width: 0;
}

.ybi-inline-chart-editor__sort-dir {
  flex: 1;
  min-width: 0;
}

// ─── Style section ──────────────────────────────────────────────────────────
.ybi-inline-chart-editor__style-section {
  padding: 0 4px;
}

.ybi-inline-chart-editor__style-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #646a73;
  min-height: 30px;
}

.ybi-inline-chart-editor__style-select {
  width: 90px;
}

.ybi-inline-chart-editor__color-schemes {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 4px;
}

.ybi-inline-chart-editor__color-scheme {
  display: flex;
  gap: 3px;
  padding: 4px 6px;
  border-radius: 4px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s;

  &:hover {
    border-color: #ddd;
  }

  &.active {
    border-color: #3370ff;
    background: rgba(51, 112, 255, 0.06);
  }
}

.ybi-inline-chart-editor__color-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
}

// ─── Result limit ───────────────────────────────────────────────────────────
.ybi-inline-chart-editor__result-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ybi-inline-chart-editor__result-num {
  width: 100px;
}

// ─── Footer ─────────────────────────────────────────────────────────────────
.ybi-inline-chart-editor__footer {
  padding: 12px 8px;
}

.ybi-inline-chart-editor__update-btn {
  width: 100%;
  background: #3370ff;
  border-color: #3370ff;

  &:hover {
    background: #4e83ff;
    border-color: #4e83ff;
  }
}
</style>

<style lang="scss">
.ybi-chart-picker-popover {
  padding: 10px !important;
  border-radius: 10px !important;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(0, 0, 0, 0.04) !important;
}
</style>
