<template>
  <div class="gv-dash-cfg">
    <div class="gv-dash-cfg__header">
      <Icon icon="ep:data-board" :size="14" class="gv-dash-cfg__header-icon" />
      <span>仪表板配置</span>
    </div>

    <el-scrollbar class="gv-dash-cfg__scroll">
      <div class="gv-dash-cfg__body">

        <!-- 主题风格 -->
        <div class="gv-dash-cfg__group">
          <div class="gv-dash-cfg__group-title">主题风格</div>
          <div class="gv-dash-cfg__theme-grid">
            <div
              v-for="t in themes"
              :key="t.value"
              class="gv-dash-cfg__theme-card"
              :class="{ 'gv-dash-cfg__theme-card--active': (globalStyle.theme || 'dark') === t.value }"
              @click="updateGs('theme', t.value)"
            >
              <div class="gv-dash-cfg__theme-preview" :style="t.style"></div>
              <span>{{ t.label }}</span>
            </div>
          </div>
        </div>

        <!-- 画布背景 -->
        <div class="gv-dash-cfg__group">
          <div class="gv-dash-cfg__group-title">画布背景</div>
          <div class="gv-dash-cfg__row">
            <span>类型</span>
            <el-radio-group :model-value="globalStyle.bgType || 'color'" size="small" @update:model-value="v => updateGs('bgType', v)">
              <el-radio-button value="color">纯色</el-radio-button>
              <el-radio-button value="image">图片</el-radio-button>
              <el-radio-button value="gradient">渐变</el-radio-button>
            </el-radio-group>
          </div>
          <div class="gv-dash-cfg__row">
            <span>背景色</span>
            <el-color-picker :model-value="globalStyle.bgColor || '#0a0d14'" show-alpha @update:model-value="v => updateGs('bgColor', v)" />
          </div>
          <template v-if="globalStyle.bgType === 'image'">
            <div class="gv-dash-cfg__row"><span>图片URL</span></div>
            <el-input :model-value="globalStyle.bgImage || ''" size="small" placeholder="输入图片地址" @update:model-value="v => updateGs('bgImage', v)" />
          </template>
        </div>

        <!-- 整体布局 -->
        <div class="gv-dash-cfg__group">
          <div class="gv-dash-cfg__group-title">整体布局</div>
          <div class="gv-dash-cfg__row">
            <span>列数</span>
            <el-input-number :model-value="layoutConfig.cols || 24" :min="6" :max="48" :controls="false" size="small" class="gv-dash-cfg__num" @update:model-value="v => updateLayout('cols', v)" />
          </div>
          <div class="gv-dash-cfg__row">
            <span>行高(px)</span>
            <el-input-number :model-value="layoutConfig.rowHeight || 40" :min="20" :max="200" :step="5" :controls="false" size="small" class="gv-dash-cfg__num" @update:model-value="v => updateLayout('rowHeight', v)" />
          </div>
          <div class="gv-dash-cfg__row">
            <span>间距(px)</span>
            <el-input-number :model-value="layoutConfig.gap || 8" :min="0" :max="40" :step="2" :controls="false" size="small" class="gv-dash-cfg__num" @update:model-value="v => updateLayout('gap', v)" />
          </div>
        </div>

        <!-- 图表容器 -->
        <div class="gv-dash-cfg__group">
          <div class="gv-dash-cfg__group-title">图表容器</div>
          <div class="gv-dash-cfg__row">
            <span>背景色</span>
            <el-color-picker :model-value="globalStyle.chartBgColor || 'rgba(22,27,39,0.85)'" show-alpha @update:model-value="v => updateGs('chartBgColor', v)" />
          </div>
          <div class="gv-dash-cfg__row">
            <span>圆角(px)</span>
            <el-input-number :model-value="globalStyle.chartRadius ?? 6" :min="0" :max="24" :controls="false" size="small" class="gv-dash-cfg__num" @update:model-value="v => updateGs('chartRadius', v)" />
          </div>
          <div class="gv-dash-cfg__row">
            <span>内边距(px)</span>
            <el-input-number :model-value="globalStyle.padding ?? 8" :min="0" :max="40" :controls="false" size="small" class="gv-dash-cfg__num" @update:model-value="v => updateGs('padding', v)" />
          </div>
          <div class="gv-dash-cfg__row">
            <span>阴影</span>
            <el-switch :model-value="globalStyle.shadow ?? true" @update:model-value="v => updateGs('shadow', v)" />
          </div>
          <div class="gv-dash-cfg__row">
            <span>显示边框</span>
            <el-switch :model-value="globalStyle.chartBorder ?? false" @update:model-value="v => updateGs('chartBorder', v)" />
          </div>
          <div v-if="globalStyle.chartBorder" class="gv-dash-cfg__row">
            <span>边框颜色</span>
            <el-color-picker :model-value="globalStyle.chartBorderColor || '#252d42'" @update:model-value="v => updateGs('chartBorderColor', v)" />
          </div>
        </div>

        <!-- 图表配色 -->
        <div class="gv-dash-cfg__group">
          <div class="gv-dash-cfg__group-title">图表配色</div>
          <div class="gv-dash-cfg__schemes">
            <div
              v-for="(scheme, idx) in colorSchemes"
              :key="idx"
              class="gv-dash-cfg__scheme"
              :class="{ 'gv-dash-cfg__scheme--active': (globalStyle.colorSchemeIndex ?? 0) === idx }"
              @click="updateGs('colorSchemeIndex', idx)"
            >
              <span v-for="(c, ci) in scheme" :key="ci" class="gv-dash-cfg__dot" :style="{ background: c }"></span>
            </div>
          </div>
        </div>

        <!-- 图表标题 -->
        <div class="gv-dash-cfg__group">
          <div class="gv-dash-cfg__group-title">图表标题</div>
          <div class="gv-dash-cfg__row">
            <span>显示标题</span>
            <el-switch :model-value="globalStyle.showTitle ?? true" @update:model-value="v => updateGs('showTitle', v)" />
          </div>
          <template v-if="globalStyle.showTitle !== false">
            <div class="gv-dash-cfg__row">
              <span>字号(px)</span>
              <el-input-number :model-value="globalStyle.titleFontSize || 14" :min="10" :max="32" :controls="false" size="small" class="gv-dash-cfg__num" @update:model-value="v => updateGs('titleFontSize', v)" />
            </div>
            <div class="gv-dash-cfg__row">
              <span>颜色</span>
              <el-color-picker :model-value="globalStyle.titleColor || '#e2e8f5'" @update:model-value="v => updateGs('titleColor', v)" />
            </div>
            <div class="gv-dash-cfg__row">
              <span>位置</span>
              <el-radio-group :model-value="globalStyle.titlePosition || 'left'" size="small" @update:model-value="v => updateGs('titlePosition', v)">
                <el-radio-button value="left">左</el-radio-button>
                <el-radio-button value="center">中</el-radio-button>
                <el-radio-button value="right">右</el-radio-button>
              </el-radio-group>
            </div>
          </template>
        </div>

        <!-- 数字格式 -->
        <div class="gv-dash-cfg__group">
          <div class="gv-dash-cfg__group-title">数字格式</div>
          <div class="gv-dash-cfg__row">
            <span>千分位</span>
            <el-switch :model-value="globalStyle.thousandSep ?? true" @update:model-value="v => updateGs('thousandSep', v)" />
          </div>
          <div class="gv-dash-cfg__row">
            <span>小数位数</span>
            <el-input-number :model-value="globalStyle.decimalPlaces ?? 2" :min="0" :max="10" :controls="false" size="small" class="gv-dash-cfg__num" @update:model-value="v => updateGs('decimalPlaces', v)" />
          </div>
        </div>

        <!-- 水印 -->
        <div class="gv-dash-cfg__group">
          <div class="gv-dash-cfg__group-title">水印</div>
          <div class="gv-dash-cfg__row">
            <span>启用水印</span>
            <el-switch :model-value="watermarkEnabled" @update:model-value="emit('update:watermark-enabled', $event)" />
          </div>
          <div v-if="watermarkEnabled" class="gv-dash-cfg__row"><span>水印内容</span></div>
          <el-input v-if="watermarkEnabled" :model-value="watermarkContent" size="small" placeholder="输入水印文字" @update:model-value="emit('update:watermark-content', $event)" />
        </div>

      </div>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { colorSchemes } from '@/views/databi/components/chartTypeData'

defineOptions({ name: 'DashboardConfigPanel' })

const props = defineProps<{
  layoutConfig: Record<string, any>
  globalStyle: Record<string, any>
  watermarkEnabled: boolean
  watermarkContent: string
}>()

const emit = defineEmits<{
  'update:layout-config': [v: any]
  'update:global-style': [v: any]
  'update:watermark-enabled': [v: boolean]
  'update:watermark-content': [v: string]
}>()

const themes = [
  { value: 'dark',  label: '深色', style: { background: '#0a0d14', border: '1px solid #252d42' } },
  { value: 'light', label: '浅色', style: { background: '#f5f6f7', border: '1px solid #d0d5dd' } },
  { value: 'blue',  label: '蓝色', style: { background: 'linear-gradient(135deg,#0d1b3e,#1a3a6e)', border: '1px solid #1e4080' } }
]

const updateGs = (key: string, val: any) => emit('update:global-style', { ...props.globalStyle, [key]: val })
const updateLayout = (key: string, val: any) => emit('update:layout-config', { ...props.layoutConfig, [key]: val })
</script>

<style lang="scss" scoped>
$bg:     #161b27;
$bg-s:   #1c2233;
$border: #252d42;
$text-1: #e2e8f5;
$text-2: #8a94aa;
$text-3: #5a6480;
$primary: #4f80ff;

.gv-dash-cfg {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: $bg;
  color: $text-1;
}
.gv-dash-cfg__header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 14px 10px;
  font-size: 13px;
  font-weight: 700;
  color: $text-1;
  border-bottom: 1px solid $border;
  flex-shrink: 0;
}
.gv-dash-cfg__header-icon { color: $primary; }
.gv-dash-cfg__scroll { flex: 1; }
.gv-dash-cfg__body { padding: 12px 12px 32px; }

.gv-dash-cfg__group {
  margin-bottom: 12px;
  background: $bg-s;
  border-radius: 8px;
  border: 1px solid $border;
  padding: 10px 12px 12px;
}
.gv-dash-cfg__group-title {
  font-size: 11px;
  color: $text-3;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .4px;
  margin-bottom: 10px;
}
.gv-dash-cfg__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: $text-2;
  min-height: 30px;
  &:not(:last-child) { border-bottom: 1px solid rgba(255,255,255,.04); }
}
.gv-dash-cfg__num { width: 80px; }

.gv-dash-cfg__theme-grid { display: flex; gap: 10px; }
.gv-dash-cfg__theme-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  span { font-size: 11px; color: $text-2; }
  &--active span { color: $primary; }
  &--active .gv-dash-cfg__theme-preview { box-shadow: 0 0 0 2px $primary; }
}
.gv-dash-cfg__theme-preview { width: 64px; height: 38px; border-radius: 6px; }

.gv-dash-cfg__schemes { display: flex; flex-direction: column; gap: 4px; }
.gv-dash-cfg__scheme {
  display: flex; gap: 4px;
  padding: 5px 8px;
  border-radius: 5px;
  border: 1.5px solid transparent;
  cursor: pointer;
  transition: all .12s;
  &:hover { background: rgba(255,255,255,.04); }
  &--active { border-color: $primary; background: rgba($primary, .08); }
}
.gv-dash-cfg__dot { width: 15px; height: 15px; border-radius: 50%; flex-shrink: 0; }

// El overrides
:deep(.el-input__wrapper) { background: rgba(255,255,255,.05) !important; border-color: $border !important; box-shadow: none !important; }
:deep(.el-input__inner) { color: $text-1 !important; font-size: 12px !important; }
:deep(.el-switch__core) { border-color: $border; background: #2e3a52; }
:deep(.el-switch.is-checked .el-switch__core) { background: $primary; border-color: $primary; }
:deep(.el-radio-button__inner) { background: transparent !important; border-color: $border !important; color: $text-2 !important; }
:deep(.el-radio-button.is-active .el-radio-button__inner) { background: rgba($primary,.2) !important; border-color: $primary !important; color: $primary !important; }
:deep(.el-color-picker__trigger) { border-color: $border !important; background: rgba(255,255,255,.05) !important; }
</style>
