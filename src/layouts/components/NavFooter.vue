<template>
  <!-- footer -->
  <footer class="flex items-center h-12 mt-5 text-sm bg-gray-100 dark:bg-[#1a1b26] py-2 z-10 w-full">
    <div class="flex flex-1">
      &copy;&nbsp;{{ new Date().getFullYear() }}&nbsp;
      <a class="link link-primary no-underline" href="https://bryanlabs.net" target="_blank" rel="noopener noreferrer"
        >Bryanlabs</a
      >
    </div>
    <div class="hidden md:!block">
      <a
        class="link link-primary no-underline"
        href="https://github.com/bryanlabs/explorer"
        target="_blank"
        rel="noopener noreferrer"
        >Github</a
      >
    </div>
  </footer>
</template>
