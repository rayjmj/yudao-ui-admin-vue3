<template>
  <Error type="403" @error-click="goHome" />
</template>
<script lang="ts" setup>
defineOptions({ name: 'Error403' })

const { replace } = useRouter()

const goHome = () => {
  replace('/redirect/index')
}
</script>
