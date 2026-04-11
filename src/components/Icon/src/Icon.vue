<script lang="ts" setup>
import { propTypes } from '@/utils/propTypes'
import Iconify from '@purge-icons/generated'
import { useDesign } from '@/hooks/web/useDesign'

defineOptions({ name: 'Icon' })

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('icon')

const props = defineProps({
  // icon name
  icon: propTypes.string,
  // icon color
  color: propTypes.string,
  // icon size
  size: propTypes.number.def(16),
  // icon svg class
  svgClass: propTypes.string.def('')
})

const isLocal = computed(() => props.icon?.startsWith('svg-icon:'))

const symbolId = computed(() => {
  if (!unref(isLocal) || !props.icon) return props.icon
  return `#icon-${props.icon.split('svg-icon:')[1] ?? ''}`
})

const getIconifyStyle = computed(() => {
  const { color, size } = props
  const s: Record<string, string> = {
    fontSize: `${size}px`,
    height: '1em',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center'
  }
  if (color) s.color = color
  return s
})

const getSvgClass = computed(() => {
  const { svgClass } = props
  return `iconify ${svgClass}`
})

/**
 * Iconify 图标必须用 v-html 交给 Vue 更新，不能对空 span 做 appendChild：
 * 折叠菜单等场景会触发 patch，VDOM 认为 span 无子节点，会把手动插入的 SVG 整段删掉。
 */
const iconifyHtml = ref('')

const iconHtmlFromBundle = (icon: string) => {
  const html = Iconify.renderHTML(icon, {}) as string | null | undefined
  return html && html.length > 0 ? html : ''
}

let iconLoadToken = 0

watch(
  () => props.icon,
  (icon: string | undefined) => {
    const token = ++iconLoadToken
    if (!icon || unref(isLocal)) {
      iconifyHtml.value = ''
      return
    }
    const sync = iconHtmlFromBundle(icon)
    if (sync) {
      iconifyHtml.value = sync
      return
    }
    /* 构建时未打进包时，走异步加载后再渲染 */
    Iconify.loadIcons([icon], () => {
      if (token !== iconLoadToken) return
      iconifyHtml.value = iconHtmlFromBundle(icon)
    })
  },
  { immediate: true }
)

watch(isLocal, (local) => {
  if (local) iconifyHtml.value = ''
})
</script>

<template>
  <ElIcon :class="prefixCls" :color="color" :size="size">
    <!-- 统一 1em 视口，避免 svg-icon / 异形图标在折叠菜单里忽大忽小 -->
    <span class="v-icon__em-box">
      <svg v-if="isLocal" :class="getSvgClass" xmlns="http://www.w3.org/2000/svg">
        <use :xlink:href="symbolId" />
      </svg>

      <span
        v-else
        :class="[$attrs.class, getSvgClass].filter(Boolean)"
        :style="getIconifyStyle"
        v-html="iconifyHtml"
      ></span>
    </span>
  </ElIcon>
</template>

<style scoped>
.v-icon__em-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1em;
  height: 1em;
  min-width: 1em;
  min-height: 1em;
  font-size: inherit;
  line-height: 0;
}

/*本地 symbol 与 Iconify 均限制在 1em 内 */
.v-icon__em-box :deep(svg) {
  display: block;
  width: 1em;
  height: 1em;
  flex-shrink: 0;
}
</style>
