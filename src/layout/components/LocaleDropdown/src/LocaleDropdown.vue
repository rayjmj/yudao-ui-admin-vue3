<script lang="ts" setup>
import { useLocaleStore } from '@/store/modules/locale'
import { setHtmlPageLang } from '@/plugins/vueI18n/helper'
import { propTypes } from '@/utils/propTypes'
import { useDesign } from '@/hooks/web/useDesign'
import { useTagsViewStore, LOCALE_SWITCH_VISITED_PATHS_KEY } from '@/store/modules/tagsView'

defineOptions({ name: 'LocaleDropdown' })

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('locale-dropdown')

defineProps({
  color: propTypes.string.def('')
})

const localeStore = useLocaleStore()
const tagsViewStore = useTagsViewStore()

const langMap = computed(() => localeStore.getLocaleMap)

const currentLang = computed(() => localeStore.getCurrentLocale)

const setLang = (lang: LocaleType) => {
  if (lang === unref(currentLang).lang) return
  // 整页刷新会清空 Pinia，先保存当前打开的标签 fullPath，刷新后由 TagsView 恢复
  const paths = tagsViewStore.getVisitedViews.map((v) => v.fullPath)
  sessionStorage.setItem(LOCALE_SWITCH_VISITED_PATHS_KEY, JSON.stringify(paths))
  localeStore.setCurrentLocale({ lang })
  setHtmlPageLang(lang)
  window.location.reload()
}
</script>

<template>
  <ElDropdown :class="prefixCls" trigger="click" @command="setLang">
    <Icon
      :class="$attrs.class"
      :color="color"
      :size="18"
      class="cursor-pointer !p-0"
      icon="ion:language-sharp"
    />
    <template #dropdown>
      <ElDropdownMenu>
        <ElDropdownItem v-for="item in langMap" :key="item.lang" :command="item.lang">
          {{ item.name }}
        </ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown>
</template>

<style scoped lang="scss">
$prefix-cls: #{$namespace}-locale-dropdown;

.#{$prefix-cls} {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}
</style>

