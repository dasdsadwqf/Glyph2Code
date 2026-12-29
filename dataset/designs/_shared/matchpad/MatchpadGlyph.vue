<script setup lang="ts">
import { computed, useId } from 'vue';
import MatchpadAbstract from './MatchpadAbstract.vue';
import { durationGeometry, eventBadge, matchpadEvents, teamStyles, type MatchpadData } from './matchpad';

const props = defineProps<{ data: MatchpadData; iconSources?: Readonly<Record<string, string>> }>();
const event = computed(() => matchpadEvents.find(item => item.id === props.data.event)!);
const style = computed(() => teamStyles[props.data.team]);
const badge = computed(() => props.data.value === null ? null : eventBadge(props.data.event, props.data.value));
const gradient = `matchpad-${useId()}`;
const diagram = computed(() => props.data.players !== undefined);
const parody = computed(() => props.data.diagramStyle==='parody');
const iconUrl = computed(() => {
  const filename = diagram.value ? 'diagram-player.svg' : `${props.data.event}.png`;
  return props.iconSources?.[filename] ?? `${import.meta.env.BASE_URL}matchpad-icons/${filename}`;
});
const phase = computed(() => props.data.event === 'phase-ball');
const shapeFill = computed(() => ['phase-ball','territory','ball-in-play'].includes(props.data.event) ? '#eec6c5' : '#e2c8c5');
const duration = computed(() => durationGeometry(props.data.duration, props.data.team, diagram.value));
const badgeColor = computed(() => props.data.team === 'away' ? '#0223c1' : props.data.team === 'home' ? '#b41700' : '#5c5c5c');
const gradientColors = computed(() => diagram.value && props.data.team === 'home'
  ? ['#ffe4e4','#ffdede','#dc7774','#c41900','#a91600'] : style.value.stops);
const outcomeRadius = computed(() => (props.data.outcomeRadius ?? .078) * 256);
const outcomeY = computed(() => props.data.team === 'away' ? 0 : 256);
const viewBox = computed(() => {
  if (props.data.variant !== 'metaphor') return '-2 -2 104 104';
  if (props.data.diagramStyle) return '-25 0 411 320';
  const pad = props.data.outcome ? (diagram.value ? 35 : outcomeRadius.value + 1) : 0;
  const left = diagram.value ? -24 : 0;
  const top = Math.min(0, duration.value.width > 0 ? duration.value.y : 0, outcomeY.value - pad);
  const right = Math.max(diagram.value ? 325 : 256, duration.value.width + 1);
  const bottom = Math.max(256, outcomeY.value + pad,
    duration.value.width > 0 ? duration.value.y + duration.value.height : 0);
  return `${left} ${top} ${right-left} ${bottom-top}`;
});
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="MatchPad event glyph">
    <g v-if="data.variant === 'metaphor'">
      <defs>
        <linearGradient :id="gradient" x2="0%" y2="100%">
          <stop v-for="(color,i) in gradientColors" :key="color" :offset="[0,.07,.5,.8,1][i]" :stop-color="color" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="244" height="244" :rx="parody?42:21" :fill="`url(#${gradient})`"
        stroke="#231f20" stroke-width="10" />
      <path v-if="!diagram && badge?.kind === 'letter' && badge.text === 'A'" data-event-value
        d="M31 195L162 72L210 75L205 227L154 217L159 184L100 175L67 203Z M124 151L171 102L163 156Z"
        fill-rule="evenodd" stroke="white" stroke-width="6" fill="#00ab55" />
      <text v-else-if="!diagram && badge?.kind === 'letter'" data-event-value x="153" y="214" text-anchor="middle"
        font-size="173" font-weight="900" font-style="italic" stroke="white" stroke-width="7" paint-order="stroke"
        fill="#00ab55">{{ badge.text }}</text>
      <path v-if="parody" :d="event.id==='territory'?'M118 42H197V67H165C191 114 152 159 111 148C39 132 53 42 118 42Z':event.shape"
        :transform="event.id==='territory'?undefined:'translate(54 39) scale(1.43)'"
        data-parody-shape fill="#cdc0d6" stroke="#151515" stroke-width="3" />
      <image v-else :href="iconUrl" width="256" height="256" />
      <g v-if="diagram && badge" data-event-value :transform="parody?'translate(-172 54)':undefined">
        <rect x="157" y="155" width="84" height="86" rx="13" fill="white" fill-opacity=".8" stroke="white" stroke-width="2" />
        <text x="199" y="219" text-anchor="middle" fill="#00ab55" font-size="55">{{ badge.text }}</text>
      </g>
      <g v-if="diagram">
        <g v-if="data.diagramStyle" fill="none" stroke="#e7c3c3" stroke-dasharray="2 2">
          <rect v-for="index in 8" :key="index" :x="index<=4?256:320" :y="((index-1)%4)*64+1" width="63" height="62" rx="8" />
        </g>
        <g v-for="(player,i) in data.players" :key="i">
          <rect x="256" :y="i*64+1" width="64" height="64" rx="12" :fill="badgeColor" />
          <text x="288" :y="i*64+45" text-anchor="middle" fill="white" font-size="34" font-weight="700">{{ player }}</text>
        </g>
      </g>
      <g v-if="badge && badge.kind === 'square' && data.event !== 'referee'" data-event-value>
        <rect :x="phase ? 15 : 20" y="20" :width="phase ? 71 : 91" height="97"
          :rx="phase ? 20 : 8" fill="white" stroke="#231f20" stroke-width="5" />
        <text :x="phase ? 51 : 65" y="95" text-anchor="middle"
          :font-size="badge.text.length === 2 ? 55 : 74" font-weight="900" fill="#231f20">{{ badge.text }}</text>
      </g>
      <rect v-if="duration.width > 0" data-duration :y="duration.y" :width="duration.width" :height="duration.height"
        :fill="badgeColor" stroke-width="3" :stroke="diagram ? badgeColor : data.team === 'away' ? '#669432' : '#43a52b'" />
      <ellipse v-if="data.outcome" data-outcome :cx="parody ? 203 : diagram ? 18 : Math.max(22,outcomeRadius)" :cy="parody ? 200 : outcomeY"
        :rx="parody ? 35 : diagram ? 38 : outcomeRadius" :ry="parody ? 35 : diagram ? 34 : outcomeRadius"
        :fill="data.outcome === 'success' ? '#61ff00' : '#ffad02'" stroke="#8a8a4d" :stroke-width="diagram ? 3.5 : 2.5" />
    </g>
    <MatchpadAbstract v-else-if="data.variant === 'abstract'" :data="data" />
    <path v-else-if="data.variant === 'shape'" :d="event.shape" :fill="shapeFill" stroke="#403839" stroke-width="1.7" />
    <rect v-else width="100" height="100" :fill="event.swatch" />
  </svg>
</template>
