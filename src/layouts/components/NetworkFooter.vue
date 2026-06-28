<script lang="ts" setup>
const LINKS = [
  { label: 'Website', href: 'https://bryanlabs.net' },
  { label: 'Snapshots', href: 'https://snapshots.bryanlabs.net' },
  { label: 'Explorer', href: 'https://explore.bryanlabs.net' },
  { label: 'Upgrade Hub', href: 'https://upgrade-hub.bryanlabs.net' },
  { label: 'GitHub', href: 'https://github.com/bryanlabs' },
];

const year = new Date().getFullYear();
</script>

<template>
  <footer class="w-full border-t border-[#3a3b4d] bg-[#242538]/40">
    <div class="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 py-5 text-sm text-[#94a3b8] sm:px-6 lg:px-8">
      <div class="flex items-center gap-2">
        <span class="font-semibold text-[#e0e7ff]">
          <span class="bg-gradient-to-r from-[#60a5fa] to-[#8b5cf6] bg-clip-text text-transparent">Bryan</span>Labs
        </span>
        <span>. Cosmos infrastructure</span>
      </div>
      <nav class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <a
          v-for="l in LINKS"
          :key="l.label"
          :href="l.href"
          target="_blank"
          rel="noopener noreferrer"
          class="transition-colors hover:text-[#e0e7ff]"
          >{{ l.label }}</a
        >
      </nav>
      <div class="text-xs">&copy; {{ year }} Bryanlabs</div>
    </div>
  </footer>
</template>
