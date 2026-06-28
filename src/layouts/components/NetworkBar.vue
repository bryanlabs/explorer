<script lang="ts" setup>
const APPS = [
  { label: 'Website', href: 'https://bryanlabs.net', key: 'website' },
  { label: 'Snapshots', href: 'https://snapshots.bryanlabs.net', key: 'snapshots' },
  { label: 'Upgrade Hub', href: 'https://upgrade-hub.bryanlabs.net', key: 'upgrades' },
  { label: 'Explorer', href: 'https://explore.bryanlabs.net', key: 'explorer' },
];

const current = 'explorer';
</script>

<template>
  <div class="w-full border-b border-[#3a3b4d] bg-[#242538]/80 backdrop-blur">
    <div class="mx-auto flex h-10 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
      <a href="https://bryanlabs.net" class="flex shrink-0 items-center gap-2">
        <img src="/bryanlabs-logo-transparent.png" alt="BryanLabs" class="h-7 w-7" />
        <span class="text-base font-semibold text-[#e0e7ff]">
          <span class="bg-gradient-to-r from-[#60a5fa] to-[#8b5cf6] bg-clip-text text-transparent">Bryan</span>Labs
        </span>
      </a>
      <nav class="flex items-center gap-1 overflow-x-auto text-sm">
        <a
          v-for="a in APPS"
          :key="a.key"
          :href="a.href"
          :class="
            a.key === current
              ? 'shrink-0 rounded-md bg-[#60a5fa]/15 px-2.5 py-1 font-medium text-[#60a5fa]'
              : 'shrink-0 rounded-md px-2.5 py-1 text-[#94a3b8] transition-colors hover:bg-[#2a2b3d]/50 hover:text-[#e0e7ff]'
          "
        >
          {{ a.label }}
        </a>
      </nav>
    </div>
  </div>
</template>
