<script setup lang="ts">
import { computed } from 'vue';

export type PictogramStyle = 'stick'|'refined'|'contemporary'|'poster'|'silhouette';
const props=defineProps<{ event:string; illustration:PictogramStyle; iconSources?: Readonly<Record<string, string>> }>();
const style=computed(() => props.illustration);
const scrum=computed(() => props.event==='scrum' && (style.value==='stick' || style.value==='refined'));
const icon=computed(() => {
  const filename = `${props.event}.png`;
  return props.iconSources?.[filename] ?? `${import.meta.env.BASE_URL}matchpad-icons/${filename}`;
});
</script>

<template>
  <svg :viewBox="event==='scrum'?'-55 -33 110 66':'-46 -53 92 106'" role="img" aria-label="MatchPad event icon">
    <g v-if="scrum" :data-style="style" :stroke="style==='stick'?'#ae7e76':'#292928'" stroke-linecap="round"
      :stroke-width="style==='stick'?2.8:9" fill="none" stroke-linejoin="round">
      <g v-for="side in [-1,1]" :key="side" :transform="'scale('+side+' 1)'">
        <ellipse v-if="style==='stick'" cx="12" cy="-20" rx="9.6" ry="10.8" fill="#d9a8a1" />
        <path v-if="style==='stick'" d="M17 -10L24 2L36 18M25 2L20 22M25 2L47 26M17-8L31 4M19 -7L15 6" />
        <g v-else>
          <path d="M21-24Q32-31 42-12L49 14M24-17L37 1L38 20" stroke="#acadaa" />
          <path d="M17-20Q26-26 34-13L36 5L48 22M30-9L30 16" stroke="#686868" />
          <circle cx="8" cy="-18" r="7" fill="#292928" stroke="none" />
          <path d="M12-10H20Q27-10 29 1L40 22M24-4L18 19M14-5L7 9" />
        </g>
      </g>
      <ellipse v-if="style==='refined'" cy="24" rx="7" ry="3" stroke-width="2.8" />
    </g>
    <g v-else-if="style==='contemporary' && event==='lineout'" :data-style="style" fill="#121212" transform="scale(1.13)">
      <circle cx="16" cy="-29" r="7" />
      <path d="M12-17Q25-16 31-34L33-42Q41-28 30-15L18-3Q38 10 39 38Q30 22 13 13L-28 44Q-38 51-29 34L-11 6L-13-6Q-23-1-23 9Q-33 9-26-7Q-14-27 1-12Z" />
    </g>
    <g v-else-if="style==='poster' && event==='phase-ball'" :data-style="style" transform="scale(1.18)" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8-25L2-5L-13 11-23 27M4 1L17 16L4 38" fill="none" stroke="#152716" stroke-width="11" />
      <path d="M3-27L17-25L19-7L5 0L-4-7Z" fill="#9fb658" />
      <path d="M4-22L-6-7L8-5M17-22L21-10" stroke="#c2a470" stroke-width="5" fill="none" />
      <ellipse cx="12" cy="-35" rx="7.5" ry="12" fill="#14241b" />
      <ellipse cx="13" cy="-12" rx="8" ry="4.6" fill="#b08851" transform="rotate(-24 13 -12)" />
    </g>
    <image v-else :href="icon" :x="event==='scrum'?-59:-61" :y="event==='scrum'?-57:-59"
      width="118" height="118" :data-style="style" />
  </svg>
</template>
