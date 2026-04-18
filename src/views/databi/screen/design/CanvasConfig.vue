<template>
  <Dialog v-model="dialogVisible" title="画布设置" width="520px">
    <el-form :model="config" label-width="100px" size="default">
      <el-form-item label="画布尺寸">
        <el-space wrap>
          <el-button size="small" @click="setPreset(1920, 1080)">1920x1080</el-button>
          <el-button size="small" @click="setPreset(3840, 2160)">4K</el-button>
          <el-button size="small" @click="setPreset(2560, 1440)">2K</el-button>
          <el-button size="small" @click="setPreset(1280, 720)">720P</el-button>
          <el-button size="small" @click="setPreset(1080, 1920)">竖屏</el-button>
        </el-space>
      </el-form-item>
      <el-form-item label="宽度">
        <el-input-number v-model="config.canvasWidth" :min="320" :max="7680" />
      </el-form-item>
      <el-form-item label="高度">
        <el-input-number v-model="config.canvasHeight" :min="320" :max="4320" />
      </el-form-item>
      <el-form-item label="背景类型">
        <el-radio-group v-model="config.bgType">
          <el-radio-button value="color">纯色</el-radio-button>
          <el-radio-button value="image">图片</el-radio-button>
          <el-radio-button value="gradient">渐变</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="config.bgType === 'color'" label="背景颜色">
        <el-color-picker v-model="config.bgColor" show-alpha />
      </el-form-item>
      <el-form-item v-if="config.bgType === 'image'" label="图片地址">
        <el-input v-model="config.bgImage" placeholder="背景图URL" />
      </el-form-item>
      <template v-if="config.bgType === 'gradient'">
        <el-form-item label="起始色">
          <el-color-picker v-model="config.gradientFrom" show-alpha />
        </el-form-item>
        <el-form-item label="结束色">
          <el-color-picker v-model="config.gradientTo" show-alpha />
        </el-form-item>
        <el-form-item label="方向">
          <el-select v-model="config.gradientAngle">
            <el-option label="从上到下" value="180deg" />
            <el-option label="从左到右" value="90deg" />
            <el-option label="左上到右下" value="135deg" />
            <el-option label="右上到左下" value="225deg" />
          </el-select>
        </el-form-item>
      </template>
      <el-form-item label="缩放模式">
        <el-select v-model="config.scaleMode">
          <el-option label="等比缩放" value="fit" />
          <el-option label="宽度适配" value="fitWidth" />
          <el-option label="高度适配" value="fitHeight" />
          <el-option label="铺满全屏" value="full" />
          <el-option label="拉伸适配" value="stretch" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import type { ScreenVO } from '@/api/databi/screen'

const props = defineProps<{
  visible: boolean
  screenData: ScreenVO
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  update: [data: Partial<ScreenVO>]
}>()

const dialogVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val)
})

const config = reactive({
  canvasWidth: 1920,
  canvasHeight: 1080,
  bgType: 'color' as 'color' | 'image' | 'gradient',
  bgColor: '#0d1b2a',
  bgImage: '',
  gradientFrom: '#0d1b2a',
  gradientTo: '#1b2838',
  gradientAngle: '180deg',
  scaleMode: 'fit'
})

watch(() => props.screenData, (sd) => {
  if (!sd) return
  const bg = sd.backgroundConfig || {}
  config.canvasWidth = sd.canvasWidth || 1920
  config.canvasHeight = sd.canvasHeight || 1080
  config.bgType = bg.type || (bg.imageUrl ? 'image' : 'color')
  config.bgColor = bg.color || '#0d1b2a'
  config.bgImage = bg.imageUrl || ''
  config.gradientFrom = bg.gradientFrom || '#0d1b2a'
  config.gradientTo = bg.gradientTo || '#1b2838'
  config.gradientAngle = bg.gradientAngle || '180deg'
  config.scaleMode = sd.globalStyle?.scaleMode || bg.scaleMode || 'fit'
}, { immediate: true })

const setPreset = (w: number, h: number) => {
  config.canvasWidth = w
  config.canvasHeight = h
}

const handleConfirm = () => {
  emit('update', {
    canvasWidth: config.canvasWidth,
    canvasHeight: config.canvasHeight,
    backgroundConfig: {
      ...props.screenData.backgroundConfig,
      type: config.bgType,
      color: config.bgColor,
      imageUrl: config.bgImage,
      gradientFrom: config.gradientFrom,
      gradientTo: config.gradientTo,
      gradientAngle: config.gradientAngle,
      scaleMode: config.scaleMode
    },
    globalStyle: {
      ...props.screenData.globalStyle,
      scaleMode: config.scaleMode
    }
  })
  dialogVisible.value = false
}
</script>
