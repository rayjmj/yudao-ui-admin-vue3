<template>
  <div class="text-widget" :class="{ 'text-widget--marquee': isMarquee }">
    <div v-if="isMarquee" class="marquee-wrapper" :style="textStyle">
      <div class="marquee-content" :style="marqueeAnimStyle">
        <span v-html="content"></span>
        <span v-html="content" class="marquee-copy"></span>
      </div>
    </div>
    <div v-else class="text-content" :style="textStyle" v-html="content"></div>
    <div v-if="isEmpty" class="text-placeholder">
      <Icon icon="ep:edit" :size="24" color="#c0c4cc" />
      <span>双击编辑文本内容</span>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ widget: any }>()

const config = computed(() => props.widget?.config || {})
const styleConfig = computed(() => props.widget?.styleConfig || {})

const content = computed(() => config.value.content || '')
const isEmpty = computed(() => !content.value || content.value === '<p></p>' || content.value === '<p><br></p>')

const isMarquee = computed(() => {
  return !!config.value.marquee
})

const textStyle = computed(() => {
  const s = styleConfig.value
  const c = config.value
  return {
    fontSize: (c.fontSize || s.fontSize || 14) + 'px',
    color: c.color || s.color || '#333',
    textAlign: c.textAlign || s.textAlign || 'left',
    fontWeight: c.fontWeight || 'normal',
    fontFamily: c.fontFamily || 'inherit',
    lineHeight: 1.6
  }
})

const marqueeAnimStyle = computed(() => {
  const speed = config.value.speed || 50
  const duration = Math.max(3, 200 / speed)
  return {
    animationDuration: duration + 's'
  }
})
</script>

<style scoped lang="scss">
.text-widget {
  width: 100%;
  height: 100%;
  overflow: hidden;
  padding: 4px;
  position: relative;
}

.text-content {
  width: 100%;
  height: 100%;
  overflow: auto;
  word-wrap: break-word;
}

.text-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #c0c4cc;
  font-size: 12px;
}

.text-widget--marquee {
  overflow: hidden;
}

.marquee-wrapper {
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  align-items: center;
  white-space: nowrap;
}

.marquee-content {
  display: inline-flex;
  animation: marquee-scroll linear infinite;

  .marquee-copy {
    padding-left: 60px;
  }
}

@keyframes marquee-scroll {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-50%);
  }
}
</style>
