<template>
  <div id="app">
    <router-view></router-view>
  </div>
</template>

<script>
export default {
  name: 'App',
  created() {
    console.log('App created') // Debug log
  }
}
</script>

<style>
#app {
  min-height: 100vh;
}
</style>
