<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue';
import { Icon } from '@iconify/vue';
import numeral from 'numeral';
import {
  useBankStore,
  useBlockchain,
  useDistributionStore,
  useFormatter,
  useMintStore,
  useStakingStore,
} from '@/stores';
import { adapter } from '@/libs/api/registry';

const blockchain = useBlockchain();
const bankStore = useBankStore();
const stakingStore = useStakingStore();
const mintStore = useMintStore();
const distributionStore = useDistributionStore();
const format = useFormatter();

const annualProvisions = ref('');
const communityPool = ref<{ amount: string; denom: string } | null>(null);
const activeProposalsCount = ref<number | null>(null);

function loadAnnualProvisions() {
  annualProvisions.value = '';
  blockchain.rpc
    ?.getMintAnnualProvisions()
    .then((res: any) => {
      annualProvisions.value = res?.annual_provisions || '';
    })
    .catch(() => {
      // Endpoint not available on this chain. Insights degrade gracefully.
      annualProvisions.value = '';
    });
}

const bondDenom = computed(() => stakingStore.params?.bond_denom || '');

function loadCommunityPool() {
  communityPool.value = null;
  distributionStore
    .fetchCommunityPool()
    .then((res: any) => {
      const pool: Array<{ amount: string; denom: string }> = res?.pool || [];
      const denom = bondDenom.value;
      const main = denom ? pool.find((c) => c.denom === denom) : pool[0];
      communityPool.value = main || null;
    })
    .catch(() => {
      // Endpoint not available on this chain. Card degrades gracefully.
      communityPool.value = null;
    });
}

function loadActiveProposals() {
  activeProposalsCount.value = null;
  blockchain.rpc
    ?.getGovProposals('2')
    .then((res: any) => {
      const total = Number(res?.pagination?.total);
      activeProposalsCount.value = Number.isFinite(total) ? total : res?.proposals?.length || 0;
    })
    .catch(() => {
      // Try the legacy v1beta1 endpoint when the version profile request fails.
      blockchain.rpc
        ?.request({ url: '/cosmos/gov/v1beta1/proposals?proposal_status={status}', adapter }, { status: '2' })
        .then((res: any) => {
          const total = Number(res?.pagination?.total);
          activeProposalsCount.value = Number.isFinite(total) ? total : res?.proposals?.length || 0;
        })
        .catch(() => {
          activeProposalsCount.value = null;
        });
    });
}

function loadAll() {
  loadAnnualProvisions();
  loadCommunityPool();
  loadActiveProposals();
}

onMounted(loadAll);
watch(
  () => blockchain.chainName,
  () => loadAll()
);

const totalSupply = computed(() => {
  if (bankStore.supply?.amount && bankStore.supply?.denom) {
    return format.formatToken(bankStore.supply, true, '0,0');
  }
  return '-';
});

const bondedTokens = computed(() => {
  const amount = stakingStore.pool?.bonded_tokens;
  if (amount && bondDenom.value) {
    return format.formatToken({ amount, denom: bondDenom.value }, true, '0,0');
  }
  return '-';
});

const bondedRatioNumber = computed(() => {
  const bonded = Number(stakingStore.pool?.bonded_tokens || 0);
  const supply = Number(bankStore.supply?.amount || 0);
  if (bonded > 0 && supply > 0) {
    return bonded / supply;
  }
  // Fall back to pool-only ratio when total supply is not available.
  const notBonded = Number(stakingStore.pool?.not_bonded_tokens || 0);
  if (bonded > 0 && bonded + notBonded > 0) {
    return bonded / (bonded + notBonded);
  }
  return 0;
});

const bondedRatio = computed(() => {
  return bondedRatioNumber.value > 0 ? numeral(bondedRatioNumber.value).format('0.[00]%') : '-';
});

const inflation = computed(() => {
  const v = Number(mintStore.inflation);
  return v > 0 ? numeral(v).format('0.[00]%') : '-';
});

const stakingApr = computed(() => {
  const inflationNumber = Number(mintStore.inflation || 0);
  const communityTax = Number(distributionStore.params?.community_tax || 0);
  if (inflationNumber > 0 && bondedRatioNumber.value > 0) {
    const apr = (inflationNumber * (1 - communityTax)) / bondedRatioNumber.value;
    return numeral(apr).format('0.[00]%');
  }
  return '-';
});

const communityPoolValue = computed(() => {
  if (communityPool.value?.amount && communityPool.value?.denom) {
    return format.formatToken(communityPool.value, true, '0,0');
  }
  return '-';
});

const activeProposals = computed(() => {
  return activeProposalsCount.value === null ? '-' : String(activeProposalsCount.value);
});

const govLink = computed(() => `/${blockchain.chainName}/gov`);

const cards = computed(() => [
  {
    title: 'Total Supply',
    value: totalSupply.value,
    icon: 'mdi:database',
    tint: 'text-[#60a5fa]',
  },
  {
    title: 'Bonded Ratio',
    value: bondedRatio.value,
    sub: bondedTokens.value,
    icon: 'mdi:lock',
    tint: 'text-[#8b5cf6]',
  },
  {
    title: 'Inflation',
    value: inflation.value,
    icon: 'mdi:chart-line-variant',
    tint: 'text-[#34d399]',
  },
  {
    title: 'Staking APR',
    value: stakingApr.value,
    icon: 'mdi:trending-up',
    tint: 'text-[#fbbf24]',
  },
]);
</script>

<template>
  <div
    class="rounded-lg border border-[#3a3b4d] shadow-sm mt-4 overflow-hidden"
    style="
      background: linear-gradient(135deg, rgba(96, 165, 250, 0.08), rgba(139, 92, 246, 0.05)), var(--bryanlabs-card);
    "
  >
    <div class="flex items-center gap-2 px-4 pt-4 pb-1">
      <div class="h-6 w-1 rounded bg-bryanlabs-gradient"></div>
      <span class="text-lg font-semibold text-main">Supply &amp; Staking Insights</span>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4">
      <div
        v-for="(card, i) in cards"
        :key="i"
        class="rounded-lg border border-[#3a3b4d] bg-base-100 p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg"
      >
        <div class="flex items-center justify-between">
          <span class="text-sm text-gray-500 dark:text-gray-400">{{ card.title }}</span>
          <Icon :icon="card.icon" class="text-xl" :class="card.tint" />
        </div>
        <div class="text-xl font-bold text-main mt-2 truncate">{{ card.value }}</div>
        <div v-if="card.sub" class="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">{{ card.sub }}</div>
      </div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 px-4 pb-4">
      <div
        class="rounded-lg border border-[#3a3b4d] p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg"
        style="
          background: linear-gradient(135deg, rgba(96, 165, 250, 0.08), rgba(139, 92, 246, 0.05)), var(--bryanlabs-card);
        "
      >
        <div class="flex items-center justify-between">
          <span class="text-sm text-gray-500 dark:text-gray-400">Community Pool</span>
          <Icon icon="mdi:hand-coin" class="text-xl text-[#60a5fa]" />
        </div>
        <div class="text-xl font-bold text-main mt-2 truncate">{{ communityPoolValue }}</div>
      </div>
      <RouterLink
        :to="govLink"
        class="rounded-lg border border-[#3a3b4d] p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg block"
        style="
          background: linear-gradient(135deg, rgba(96, 165, 250, 0.08), rgba(139, 92, 246, 0.05)), var(--bryanlabs-card);
        "
      >
        <div class="flex items-center justify-between">
          <span class="text-sm text-gray-500 dark:text-gray-400">Active Governance</span>
          <Icon icon="mdi:vote" class="text-xl text-[#8b5cf6]" />
        </div>
        <div class="text-xl font-bold text-main mt-2 truncate">{{ activeProposals }}</div>
        <div class="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">Proposals in voting period</div>
      </RouterLink>
    </div>
  </div>
</template>
