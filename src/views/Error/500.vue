<template>
  <Error type="500" @error-click="goHome" />
</template>
<script lang="ts" setup>
defineOptions({ name: 'Error500' })

const { replace } = useRouter()

const goHome = () => {
  replace('/redirect/index')
}
</script>
