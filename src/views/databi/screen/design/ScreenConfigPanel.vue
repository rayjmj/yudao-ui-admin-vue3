<template>
  <div class="screen-config-panel">
    <div class="config-header">大屏配置</div>
    <el-scrollbar>
      <el-collapse v-model="activeCollapse">
        <!-- 尺寸 -->
        <el-collapse-item title="尺寸" name="size">
          <el-form label-position="left" label-width="70px" size="small">
            <el-form-item label="宽度 W">
              <el-input-number v-model="local.canvasWidth" :min="320" :max="7680" :controls="false" @change="emitUpdate" />
            </el-form-item>
            <el-form-item label="高度 H">
              <el-input-number v-model="local.canvasHeight" :min="320" :max="4320" :controls="false" @change="emitUpdate" />
            </el-form-item>
            <el-form-item label="锁定比例">
              <el-switch v-model="local.aspectLock" @change="emitUpdate" />
            </el-form-item>
            <el-form-item label="预设">
              <div class="preset-btns">
                <el-button size="small" @click="setPreset(1920, 1080)">1920x1080</el-button>
                <el-button size="small" @click="setPreset(3840, 2160)">4K</el-button>
                <el-button size="small" @click="setPreset(2560, 1440)">2K</el-button>
                <el-button size="small" @click="setPreset(1280, 720)">720P</el-button>
                <el-button size="small" @click="setPreset(1080, 1920)">竖屏</el-button>
                <el-button size="small" @click="setPreset(2048, 1536)">iPad</el-button>
                <el-button size="small" @click="setPreset(3840, 1080)">超宽屏</el-button>
                <el-button size="small" @click="setPreset(430, 932)">手机</el-button>
              </div>
            </el-form-item>
          </el-form>
        </el-collapse-item>

        <!-- 缩放方式 -->
        <el-collapse-item title="缩放方式" name="scale">
          <el-form label-position="left" label-width="70px" size="small">
            <el-form-item label="适配模式">
              <el-select v-model="local.scaleMode" @change="emitUpdate">
                <el-option label="等比缩放" value="fit" />
                <el-option label="宽度适配" value="fitWidth" />
                <el-option label="高度适配" value="fitHeight" />
                <el-option label="铺满全屏" value="full" />
                <el-option label="拉伸适配" value="stretch" />
              </el-select>
            </el-form-item>
          </el-form>
        </el-collapse-item>

        <!-- 基础配置 -->
        <el-collapse-item title="基础配置" name="basic">
          <el-form label-position="left" label-width="70px" size="small">
            <el-form-item label="默认字体">
              <el-select v-model="local.fontFamily" @change="emitUpdate">
                <el-option label="微软雅黑" value="Microsoft YaHei" />
                <el-option label="宋体" value="SimSun" />
                <el-option label="黑体" value="SimHei" />
                <el-option label="苹方" value="PingFang SC" />
                <el-option label="Source Han Sans" value="Source Han Sans CN" />
                <el-option label="Arial" value="Arial" />
                <el-option label="Roboto" value="Roboto" />
                <el-option label="Noto Sans SC" value="Noto Sans SC" />
              </el-select>
            </el-form-item>
            <el-form-item label="默认文字色">
              <el-color-picker v-model="local.defaultTextColor" show-alpha @change="emitUpdate" />
            </el-form-item>
            <el-form-item label="网格吸附">
              <el-switch v-model="local.gridSnap" @change="emitUpdate" />
            </el-form-item>
            <el-form-item v-if="local.gridSnap" label="网格大小">
              <el-input-number v-model="local.gridSize" :min="1" :max="50" @change="emitUpdate" />
            </el-form-item>
            <el-form-item label="显示标尺">
              <el-switch v-model="local.showRuler" @change="emitUpdate" />
            </el-form-item>
          </el-form>
        </el-collapse-item>

        <!-- 背景 -->
        <el-collapse-item title="背景" name="background">
          <el-form label-position="left" label-width="70px" size="small">
            <el-form-item label="背景类型">
              <el-radio-group v-model="local.bgType" @change="emitUpdate">
                <el-radio-button value="color">纯色</el-radio-button>
                <el-radio-button value="image">图片</el-radio-button>
                <el-radio-button value="gradient">渐变</el-radio-button>
              </el-radio-group>
            </el-form-item>
            <el-form-item v-if="local.bgType === 'color'" label="背景色">
              <el-color-picker v-model="local.bgColor" show-alpha @change="emitUpdate" />
            </el-form-item>
            <el-form-item v-if="local.bgType === 'image'" label="图片地址">
              <el-input v-model="local.bgImage" placeholder="背景图URL" @change="emitUpdate" />
            </el-form-item>
            <el-form-item v-if="local.bgType === 'image'" label="填充方式">
              <el-select v-model="local.bgFitMode" @change="emitUpdate">
                <el-option label="铺满裁剪" value="cover" />
                <el-option label="完整适应" value="contain" />
                <el-option label="拉伸" value="100% 100%" />
                <el-option label="平铺" value="auto" />
                <el-option label="原始" value="initial" />
              </el-select>
            </el-form-item>
            <el-form-item v-if="local.bgType === 'image'" label="重复方式">
              <el-select v-model="local.bgRepeat" @change="emitUpdate">
                <el-option label="不重复" value="no-repeat" />
                <el-option label="水平重复" value="repeat-x" />
                <el-option label="垂直重复" value="repeat-y" />
                <el-option label="双向重复" value="repeat" />
              </el-select>
            </el-form-item>
            <template v-if="local.bgType === 'gradient'">
              <el-form-item label="起始色">
                <el-color-picker v-model="local.gradientFrom" show-alpha @change="emitUpdate" />
              </el-form-item>
              <el-form-item label="结束色">
                <el-color-picker v-model="local.gradientTo" show-alpha @change="emitUpdate" />
              </el-form-item>
              <el-form-item label="方向">
                <el-select v-model="local.gradientAngle" @change="emitUpdate">
                  <el-option label="从上到下" value="180deg" />
                  <el-option label="从左到右" value="90deg" />
                  <el-option label="左上到右下" value="135deg" />
                  <el-option label="右上到左下" value="225deg" />
                </el-select>
              </el-form-item>
            </template>
            <el-form-item label="背景透明">
              <el-slider v-model="local.bgOpacity" :min="0" :max="1" :step="0.05" :show-tooltip="true" @change="emitUpdate" />
            </el-form-item>
          </el-form>
        </el-collapse-item>

        <!-- 配色 -->
        <el-collapse-item title="图表配色" name="colorScheme">
          <div class="color-scheme-section">
            <div
              v-for="(scheme, idx) in colorSchemes"
              :key="idx"
              class="scheme-item"
              :class="{ active: local.colorSchemeIdx === idx }"
              @click="selectScheme(idx)"
            >
              <div class="scheme-colors">
                <span
                  v-for="(color, ci) in scheme.colors.slice(0, 6)"
                  :key="ci"
                  class="scheme-dot"
                  :style="{ background: color }"
                ></span>
              </div>
              <span class="scheme-name">{{ scheme.name }}</span>
            </div>
          </div>
        </el-collapse-item>

        <!-- 刷新配置 -->
        <el-collapse-item title="刷新配置" name="refresh">
          <el-form label-position="left" label-width="80px" size="small">
            <el-form-item label="自动刷新">
              <el-switch v-model="local.autoRefresh" @change="emitUpdate" />
            </el-form-item>
            <el-form-item v-if="local.autoRefresh" label="刷新间隔">
              <el-input-number v-model="local.refreshInterval" :min="5" :max="3600" :step="5" @change="emitUpdate" />
              <span class="ml-4px text-12px" style="color: #909399">秒</span>
            </el-form-item>
          </el-form>
        </el-collapse-item>

        <!-- 数字内容格式 -->
        <el-collapse-item title="数字内容格式" name="numberFormat">
          <el-form label-position="left" label-width="70px" size="small">
            <el-form-item label="千分符">
              <el-switch v-model="local.thousandSep" @change="emitUpdate" />
            </el-form-item>
            <el-form-item label="小数位数">
              <el-input-number v-model="local.decimalPlaces" :min="0" :max="8" @change="emitUpdate" />
            </el-form-item>
            <el-form-item label="数字单位">
              <el-select v-model="local.numberUnit" clearable @change="emitUpdate">
                <el-option label="无" value="" />
                <el-option label="万" value="万" />
                <el-option label="亿" value="亿" />
                <el-option label="K" value="K" />
                <el-option label="M" value="M" />
              </el-select>
            </el-form-item>
          </el-form>
        </el-collapse-item>

        <!-- 水印 -->
        <el-collapse-item title="水印设置" name="watermark">
          <el-form label-position="left" label-width="70px" size="small">
            <el-form-item label="启用水印">
              <el-switch v-model="local.watermarkEnabled" @change="emitUpdate" />
            </el-form-item>
            <el-form-item v-if="local.watermarkEnabled" label="水印内容">
              <el-input v-model="local.watermarkContent" placeholder="默认用户名+时间" @change="emitUpdate" />
            </el-form-item>
            <el-form-item v-if="local.watermarkEnabled" label="字体大小">
              <el-input-number v-model="local.watermarkFontSize" :min="10" :max="48" @change="emitUpdate" />
            </el-form-item>
            <el-form-item v-if="local.watermarkEnabled" label="水印颜色">
              <el-color-picker v-model="local.watermarkColor" show-alpha @change="emitUpdate" />
            </el-form-item>
          </el-form>
        </el-collapse-item>
      </el-collapse>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import type { ScreenVO } from '@/api/databi/screen'

const props = defineProps<{
  screenData: ScreenVO
}>()
const emit = defineEmits<{
  update: [data: Partial<ScreenVO>]
}>()

const activeCollapse = ref(['size', 'scale', 'background'])

const colorSchemes = [
  { name: '科技蓝', colors: ['#00d2ff', '#0077ff', '#7b2ff7', '#ff2d95', '#ffb800', '#00ff87'] },
  { name: '深色默认', colors: ['#37a2da', '#32c5e9', '#67e0e3', '#9fe6b8', '#ffdb5c', '#ff9f7f'] },
  { name: '霓虹', colors: ['#00f0ff', '#7b2ff7', '#ff2d95', '#ffd700', '#00ff87', '#ff6b35'] },
  { name: '商务', colors: ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272'] },
  { name: '暖色', colors: ['#e53e3e', '#ed8936', '#ecc94b', '#48bb78', '#4299e1', '#9f7aea'] },
  { name: '淡雅', colors: ['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51', '#606c38'] },
  { name: '赛博朋克', colors: ['#ff00ff', '#00ffff', '#ff3366', '#33ff00', '#ffcc00', '#6633ff'] },
  { name: '极光', colors: ['#43e97b', '#38f9d7', '#fa709a', '#fee140', '#a18cd1', '#fbc2eb'] },
  { name: '海洋', colors: ['#0052d4', '#4364f7', '#6fb1fc', '#89d4cf', '#76e3cc', '#1cdad8'] },
  { name: '大地', colors: ['#8b5e3c', '#d4a574', '#f5e6d3', '#7a9b76', '#4a6741', '#2d3a25'] }
]

const local = reactive({
  canvasWidth: 1920,
  canvasHeight: 1080,
  aspectLock: false,
  scaleMode: 'fit',
  fontFamily: 'Microsoft YaHei',
  defaultTextColor: '#ffffff',
  gridSnap: true,
  gridSize: 10,
  showRuler: true,
  bgType: 'color' as 'color' | 'image' | 'gradient',
  bgColor: '#0d1b2a',
  bgImage: '',
  bgFitMode: 'cover',
  bgRepeat: 'no-repeat',
  bgOpacity: 1,
  gradientFrom: '#0d1b2a',
  gradientTo: '#1b2838',
  gradientAngle: '180deg',
  colorSchemeIdx: 0,
  autoRefresh: false,
  refreshInterval: 30,
  thousandSep: true,
  decimalPlaces: 2,
  numberUnit: '',
  watermarkEnabled: false,
  watermarkContent: '',
  watermarkFontSize: 14,
  watermarkColor: 'rgba(255, 255, 255, 0.08)'
})

watch(
  () => props.screenData,
  (sd) => {
    if (!sd) return
    const bg = sd.backgroundConfig || {}
    const gs = sd.globalStyle || {}
    Object.assign(local, {
      canvasWidth: sd.canvasWidth || 1920,
      canvasHeight: sd.canvasHeight || 1080,
      aspectLock: gs.aspectLock ?? false,
      scaleMode: gs.scaleMode || bg.scaleMode || 'fit',
      fontFamily: gs.fontFamily || 'Microsoft YaHei',
      defaultTextColor: gs.defaultTextColor || '#ffffff',
      gridSnap: gs.gridSnap !== false,
      gridSize: gs.gridSize || 10,
      showRuler: gs.showRuler !== false,
      bgType: bg.type || (bg.image ? 'image' : 'color'),
      bgColor: bg.color || '#0d1b2a',
      bgImage: bg.imageUrl || bg.image || '',
      bgFitMode: bg.bgFitMode || 'cover',
      bgRepeat: bg.bgRepeat || 'no-repeat',
      bgOpacity: bg.bgOpacity ?? 1,
      gradientFrom: bg.gradientFrom || '#0d1b2a',
      gradientTo: bg.gradientTo || '#1b2838',
      gradientAngle: bg.gradientAngle || '180deg',
      colorSchemeIdx: gs.colorSchemeIdx ?? 0,
      autoRefresh: gs.autoRefresh ?? false,
      refreshInterval: gs.refreshInterval ?? 30,
      thousandSep: gs.thousandSep !== false,
      decimalPlaces: gs.decimalPlaces ?? 2,
      numberUnit: gs.numberUnit || '',
      watermarkEnabled: sd.watermarkEnabled ?? false,
      watermarkContent: (sd as any).watermarkContent || '',
      watermarkFontSize: (sd as any).watermarkFontSize ?? 14,
      watermarkColor: (sd as any).watermarkColor || 'rgba(255, 255, 255, 0.08)'
    })
  },
  { immediate: true, deep: true }
)

const emitUpdate = () => {
  emit('update', {
    canvasWidth: local.canvasWidth,
    canvasHeight: local.canvasHeight,
    backgroundConfig: {
      type: local.bgType,
      color: local.bgColor,
      imageUrl: local.bgImage,
      bgFitMode: local.bgFitMode,
      bgRepeat: local.bgRepeat,
      bgOpacity: local.bgOpacity,
      scaleMode: local.scaleMode,
      gradientFrom: local.gradientFrom,
      gradientTo: local.gradientTo,
      gradientAngle: local.gradientAngle
    },
    globalStyle: {
      scaleMode: local.scaleMode,
      fontFamily: local.fontFamily,
      defaultTextColor: local.defaultTextColor,
      aspectLock: local.aspectLock,
      gridSnap: local.gridSnap,
      gridSize: local.gridSize,
      showRuler: local.showRuler,
      colorSchemeIdx: local.colorSchemeIdx,
      autoRefresh: local.autoRefresh,
      refreshInterval: local.refreshInterval,
      thousandSep: local.thousandSep,
      decimalPlaces: local.decimalPlaces,
      numberUnit: local.numberUnit
    },
    watermarkEnabled: local.watermarkEnabled,
    watermarkContent: local.watermarkContent,
    watermarkFontSize: local.watermarkFontSize,
    watermarkColor: local.watermarkColor
  } as any)
}

const setPreset = (w: number, h: number) => {
  local.canvasWidth = w
  local.canvasHeight = h
  emitUpdate()
}

const selectScheme = (idx: number) => {
  local.colorSchemeIdx = idx
  emitUpdate()
}
</script>

<style scoped lang="scss">
.screen-config-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  color: #e0e0e0;
}

.config-header {
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 600;
  border-bottom: 1px solid #333;
  flex-shrink: 0;
}

:deep(.el-collapse) {
  border: none;
  --el-collapse-header-bg-color: transparent;
  --el-collapse-content-bg-color: transparent;
  .el-collapse-item__header {
    padding: 0 16px;
    font-size: 13px;
    font-weight: 500;
    height: 38px;
    line-height: 38px;
    color: #ccc;
    border-color: #333;
  }
  .el-collapse-item__content {
    padding: 0 16px 12px;
    color: #bbb;
  }
  .el-collapse-item__wrap {
    border-color: #333;
  }
}

.preset-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.color-scheme-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.scheme-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 4px;
  cursor: pointer;
  border: 2px solid transparent;

  &.active {
    border-color: var(--el-color-primary);
    background: rgba(64, 158, 255, 0.1);
  }
  &:hover {
    background: rgba(255, 255, 255, 0.05);
  }
}

.scheme-colors {
  display: flex;
  gap: 3px;
}

.scheme-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}

.scheme-name {
  font-size: 12px;
  color: #aaa;
}
</style>
