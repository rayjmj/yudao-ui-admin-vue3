<template>
  <Error @error-click="goHome" />
</template>
<script lang="ts" setup>
defineOptions({ name: 'Error404' })

const { replace } = useRouter()

/** 经 /redirect 再落到 /index，避免从通配 404 直接 push 首页时侧栏/布局偶发不挂载 */
const goHome = () => {
  replace('/redirect/index')
}
</script>
