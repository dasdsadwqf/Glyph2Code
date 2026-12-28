<script setup lang="ts">
import { computed } from 'vue';
import { eventBadge, teamStyles, type MatchpadData } from './matchpad';

const props = defineProps<{ data: MatchpadData }>();
const style = computed(() => teamStyles[props.data.team]);
const badge = computed(() => eventBadge(props.data.event, props.data.value)?.text);
</script>

<template>
  <g :fill="style.abstract" :stroke="style.line" stroke-width="1.2">
    <path v-if="data.event === 'restart'" d="M4 97L28 3H96L72 97Z" />
    <template v-else-if="data.event === 'drop-kick'">
      <path d="M3 97L97 6V97Z" /><ellipse cx="19" cy="38" rx="15" ry="26" />
    </template>
    <template v-else-if="data.event === 'scrum'">
      <path d="M3 4H97V96L59 4L3 94Z" fill="#f4f4f4" stroke="#b8b8b8" />
      <path d="M3 4H59L3 94Z" /><ellipse cx="51" cy="78" rx="27" ry="15" />
    </template>
    <template v-else-if="data.event === 'lineout'">
      <ellipse cx="39" cy="24" rx="25" ry="16" />
      <path d="M3 43H97V94H3Z" fill="#f2f2f2" stroke="#b8b8b8" />
      <rect v-for="x in [4,36,68]" :key="x" :x="x" y="43" width="16" height="51" />
    </template>
    <template v-else-if="data.event === 'ruck'">
      <path d="M97 5L4 31L97 95Z" /><ellipse cx="30" cy="78" rx="25" ry="13" />
    </template>
    <template v-else-if="data.event === 'maul'">
      <path d="M45 30H96V95Z" fill="#f2f2f2" stroke="#b8b8b8" />
      <path d="M5 23H36L5 95Z M24 4H76L50 96Z" />
    </template>
    <template v-else-if="data.event === 'tackle'">
      <path d="M5 46H96L28 96Z" fill="#f2f2f2" stroke="#b8b8b8" />
      <path d="M5 5H55L28 96Z" />
    </template>
    <template v-else-if="data.event === 'pass'">
      <path d="M4 5L50 96L96 5V96H4Z" /><ellipse cx="50" cy="23" rx="25" ry="16" />
    </template>
    <template v-else-if="data.event === 'try'">
      <path d="M3 6L97 97" fill="none" stroke="#b3b3b3" stroke-width="5" />
      <path d="M11 92L36 31L70 65Z" />
      <ellipse cx="69" cy="29" rx="28" ry="16" transform="rotate(43 69 29)" />
    </template>
    <template v-else-if="data.event === 'goal-kick'">
      <path d="M5 5V94M96 5V94M5 65H96" fill="none" stroke="#b3b3b3" stroke-width="5" />
      <ellipse cx="50" cy="31" rx="15" ry="27" />
      <text x="50" y="39" text-anchor="middle" fill="white" stroke="none" font-size="24" font-weight="700">{{ badge }}</text>
    </template>
    <template v-else-if="data.event === 'injury'">
      <path d="M4 4H96L50 96Z" />
      <path d="M43 15H57V27H69V42H57V54H43V42H31V27H43Z" fill="white" stroke="none" />
    </template>
    <template v-else-if="data.event === 'substitution'">
      <path d="M4 17H67V5L97 31L67 54V42H4Z M96 57H33V45L3 70L33 96V82H96Z" />
    </template>
    <template v-else-if="data.event === 'phase-ball'">
      <rect x="4" y="4" width="92" height="92" fill="#f2f2f2" stroke="#b5b5b5" />
      <ellipse cx="50" cy="50" rx="25" ry="15" />
    </template>
    <template v-else-if="data.event === 'territory'">
      <rect x="4" y="4" width="92" height="92" fill="#f2f2f2" stroke="#b5b5b5" />
      <rect x="24" y="25" width="52" height="50" />
      <text x="50" y="60" text-anchor="middle" fill="white" stroke="none" font-size="25" font-weight="700">{{ badge }}</text>
    </template>
    <template v-else-if="data.event === 'referee'">
      <path d="M5 5H95L50 95Z" /><text x="50" y="46" text-anchor="middle" fill="black" stroke="none"
        font-size="30" font-weight="700">{{ badge }}</text>
    </template>
    <template v-else>
      <rect x="4" y="4" width="92" height="92" fill="white" />
      <path d="M50 4L96 50L50 96L4 50Z" fill="#f7f7f7" />
      <ellipse cx="50" cy="50" rx="24" ry="14" />
    </template>
  </g>
</template>
