<template>
  <div class="screen-prop-panel">
    <!-- 标题 -->
    <div class="panel-header">
      <el-input
        :model-value="component.title"
        placeholder="组件标题"
        size="small"
        style="flex:1"
        @update:model-value="emit('update', { title: $event })"
      />
    </div>

    <el-tabs v-model="activeTab" class="prop-tabs">

      <!-- ─── 属性 Tab ─── -->
      <el-tab-pane label="属性" name="props">
        <div class="tab-content">
          <!-- 位置尺寸精确输入 -->
          <div class="prop-section">
            <div class="section-title">位置 & 尺寸</div>
            <div class="pixel-grid">
              <div class="pixel-input-wrap">
                <label>X</label>
                <el-input-number :model-value="component.pixel.x" :min="0" size="small" :controls="false" @change="emit('update', { pixel: { ...component.pixel, x: $event } })" />
              </div>
              <div class="pixel-input-wrap">
                <label>Y</label>
                <el-input-number :model-value="component.pixel.y" :min="0" size="small" :controls="false" @change="emit('update', { pixel: { ...component.pixel, y: $event } })" />
              </div>
              <div class="pixel-input-wrap">
                <label>W</label>
                <el-input-number :model-value="component.pixel.w" :min="10" size="small" :controls="false" @change="emit('update', { pixel: { ...component.pixel, w: $event } })" />
              </div>
              <div class="pixel-input-wrap">
                <label>H</label>
                <el-input-number :model-value="component.pixel.h" :min="10" size="small" :controls="false" @change="emit('update', { pixel: { ...component.pixel, h: $event } })" />
              </div>
              <div class="pixel-input-wrap">
                <label>Z</label>
                <el-input-number :model-value="component.pixel.z" size="small" :controls="false" @change="emit('update', { pixel: { ...component.pixel, z: $event } })" />
              </div>
              <div class="pixel-input-wrap">
                <label>旋转°</label>
                <el-input-number :model-value="component.pixel.rotation || 0" :min="-180" :max="180" size="small" :controls="false" @change="emit('update', { pixel: { ...component.pixel, rotation: $event } })" />
              </div>
            </div>
          </div>

          <!-- 自动刷新 -->
          <div class="prop-section" v-if="isChart">
            <div class="section-title">自动刷新</div>
            <el-select
              :model-value="component.style.refreshInterval || 0"
              size="small"
              style="width:100%"
              @change="emit('updateStyle', { refreshInterval: $event })"
            >
              <el-option :value="0" label="不刷新" />
              <el-option :value="5" label="5 秒" />
              <el-option :value="10" label="10 秒" />
              <el-option :value="30" label="30 秒" />
              <el-option :value="60" label="1 分钟" />
            </el-select>
          </div>
        </div>
      </el-tab-pane>

      <!-- ─── 样式 Tab ─── -->
      <el-tab-pane label="样式" name="style">
        <div class="tab-content dark-style-editor">
          <div class="prop-section">
            <div class="section-title">背景</div>
            <el-color-picker
              :model-value="component.style.bgColor || 'transparent'"
              show-alpha
              @change="emit('updateStyle', { bgColor: $event })"
            />
          </div>
          <div class="prop-section">
            <div class="section-title">圆角 (px)</div>
            <el-slider :model-value="component.style.borderRadius || 0" :max="50" @update:model-value="emit('updateStyle', { borderRadius: $event })" />
          </div>
          <div class="prop-section">
            <div class="section-title">透明度</div>
            <el-slider :model-value="component.style.bgOpacity ?? 100" @update:model-value="emit('updateStyle', { bgOpacity: $event })" />
          </div>
        </div>
      </el-tab-pane>

      <!-- ─── 动画 Tab（大屏专属，核心功能修复）─── -->
      <el-tab-pane label="动画" name="animation">
        <div class="tab-content">
          <div class="prop-section">
            <div class="section-title">入场动画</div>
            <el-select
              :model-value="component.animation.enterType"
              size="small"
              style="width:100%"
              @change="emit('updateAnimation', { enterType: $event })"
            >
              <el-option value="none" label="无动画" />
              <el-option-group label="淡入">
                <el-option value="fadeIn" label="渐显" />
                <el-option value="fadeInUp" label="向上渐显" />
                <el-option value="fadeInDown" label="向下渐显" />
                <el-option value="fadeInLeft" label="从左渐显" />
                <el-option value="fadeInRight" label="从右渐显" />
              </el-option-group>
              <el-option-group label="滑入">
                <el-option value="slideInLeft" label="从左滑入" />
                <el-option value="slideInRight" label="从右滑入" />
                <el-option value="slideInUp" label="从下滑入" />
                <el-option value="slideInDown" label="从上滑入" />
              </el-option-group>
              <el-option-group label="缩放">
                <el-option value="zoomIn" label="放大出现" />
                <el-option value="zoomInUp" label="放大上浮" />
              </el-option-group>
              <el-option-group label="弹跳">
                <el-option value="bounceIn" label="弹跳出现" />
                <el-option value="bounceInUp" label="弹跳上浮" />
              </el-option-group>
              <el-option-group label="旋转翻转">
                <el-option value="rotateIn" label="旋转出现" />
                <el-option value="flipInX" label="水平翻转" />
                <el-option value="flipInY" label="垂直翻转" />
              </el-option-group>
            </el-select>
          </div>

          <template v-if="component.animation.enterType !== 'none'">
            <div class="prop-section">
              <div class="section-title">动画时长 (ms)</div>
              <el-slider
                :model-value="component.animation.enterDuration"
                :min="100" :max="3000" :step="100"
                show-input :input-size="'small'"
                @update:model-value="emit('updateAnimation', { enterDuration: $event })"
              />
            </div>
            <div class="prop-section">
              <div class="section-title">延迟 (ms)</div>
              <el-slider
                :model-value="component.animation.enterDelay"
                :min="0" :max="5000" :step="100"
                show-input :input-size="'small'"
                @update:model-value="emit('updateAnimation', { enterDelay: $event })"
              />
            </div>
            <div class="prop-section">
              <div class="section-title">循环播放</div>
              <el-radio-group
                :model-value="component.animation.loopType"
                size="small"
                @update:model-value="emit('updateAnimation', { loopType: $event })"
              >
                <el-radio-button value="none">不循环</el-radio-button>
                <el-radio-button value="loop">循环</el-radio-button>
                <el-radio-button value="alternate">来回</el-radio-button>
              </el-radio-group>
            </div>
          </template>

          <!-- 动画预览 -->
          <div v-if="component.animation.enterType !== 'none'" class="animation-preview-box">
            <div class="section-title">预览</div>
            <div class="preview-area" @click="triggerPreview">
              <div
                :key="previewKey"
                class="preview-block"
                :style="previewStyle"
              >点击预览</div>
            </div>
          </div>
        </div>
      </el-tab-pane>

    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { isChartWidgetType } from '@/views/databi/components/widgetTypes'
import type { ScreenComponent, StyleConfig, AnimationConfig } from '@/databi-core/types'

const props = defineProps<{ component: ScreenComponent }>()
const emit = defineEmits<{
  update: [patch: Partial<ScreenComponent>]
  updateStyle: [patch: Partial<StyleConfig>]
  updateAnimation: [patch: Partial<AnimationConfig>]
}>()

const activeTab = ref('animation')  // 大屏用户常用动画，默认打开动画 tab
const isChart = computed(() => isChartWidgetType(props.component.type))

// 动画预览
const previewKey = ref(0)
function triggerPreview() { previewKey.value++ }

const previewStyle = computed(() => {
  const a = props.component.animation
  if (a.enterType === 'none') return {}
  return {
    animation: `${a.enterType} ${a.enterDuration || 500}ms ease ${a.enterDelay || 0}ms both`
  }
})
</script>

<style scoped lang="scss">
.screen-prop-panel {
  display: flex;
  height: 100%;
  color: #e0e0e0;
  flex-direction: column;
}

.panel-header {
  padding: 10px;
  border-bottom: 1px solid #333;
  flex-shrink: 0;

  :deep(.el-input__wrapper) {
    background: #1a1a2e;
    border-color: #444;
  }
}

.prop-tabs {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  :deep(.el-tabs__header) {
    background: #1e1e38;
    flex-shrink: 0;
  }

  :deep(.el-tabs__item) {
    font-size: 12px;
    color: rgb(255 255 255 / 50%);

    &.is-active {
      color: #fff;
    }
  }

  :deep(.el-tabs__content) {
    flex: 1;
    overflow: hidden;
  }

  :deep(.el-tab-pane) {
    height: 100%;
    overflow-y: auto;
  }
}

.tab-content { padding: 12px; }

.prop-section { margin-bottom: 14px; }

.section-title {
  margin-bottom: 8px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: rgb(255 255 255 / 40%);
  text-transform: uppercase;
}

.pixel-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.pixel-input-wrap {
  display: flex;
  flex-direction: column;
  gap: 2px;

  label {
    font-size: 10px;
    color: rgb(255 255 255 / 35%);
  }

  :deep(.el-input-number) {
    width: 100%;
  }

  :deep(.el-input__wrapper) {
    background: #1a1a2e;
    border-color: #444;
  }
}

.animation-preview-box {
  margin-top: 16px;
}

.preview-area {
  display: flex;
  height: 80px;
  overflow: hidden;
  cursor: pointer;
  background: rgb(255 255 255 / 5%);
  border-radius: 6px;
  align-items: center;
  justify-content: center;

  &:hover { background: rgb(255 255 255 / 8%); }
}

.preview-block {
  padding: 8px 20px;
  font-size: 12px;
  color: #fff;
  background: #5470c6;
  border-radius: 4px;
}
</style>
