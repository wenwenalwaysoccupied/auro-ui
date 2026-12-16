<script setup lang="ts">
import { ref } from 'vue';
import { Carousel } from '@aurorz/ui';
const landscapeSlides = [
  {
    key: 'coast',
    title: '海岸晨光',
    description: '01 · COAST',
    image:
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 720" fill="none">
<defs><linearGradient id="sky" x2="1440" y2="720" gradientUnits="userSpaceOnUse"><stop stop-color="#dfebe5"/><stop offset="1" stop-color="#aac8c0"/></linearGradient><linearGradient id="water" x2="0" y2="720" gradientUnits="userSpaceOnUse"><stop stop-color="#83b8af"/><stop offset="1" stop-color="#336e6d"/></linearGradient><linearGradient id="land" x2="0" y2="720" gradientUnits="userSpaceOnUse"><stop stop-color="#b4b99b"/><stop offset="1" stop-color="#596d59"/></linearGradient></defs>
<path fill="url(#sky)" d="M0 0h1440v720H0z"/><circle cx="1090" cy="152" r="65" fill="#f8f3df" opacity=".9"/>
<path d="M0 320 160 230 375 315 590 240 820 323 1110 275 1440 320V720H0Z" fill="#a2bbb0"/>
<path d="M0 370c250-25 330-60 570-12s480-36 870-8v370H0Z" fill="url(#water)"/>
<path d="M0 208 80 247 127 340 237 391 318 490 499 546 735 720H0Z" fill="url(#land)"/>
<path d="m0 310 105 57 61 80 143 72 68 72 142 60 89 69h127L499 546l-181-56-81-99-110-51-47-93L0 208Z" fill="#e0d9bc"/>
<path d="M638 469c116-26 267-19 360-31m-262 79c146-21 296-2 400-22m-243 96c136-13 219 0 359-11m-617 73c134-16 246-4 344-19" stroke="#c5ddd1" stroke-width="2" opacity=".35"/>
<path d="m79 250 11 57m42 41 24 42m61 17 39 41m50 49 46 18" stroke="#778469" stroke-width="2" opacity=".5"/>
</svg>`),
  },
  {
    key: 'dunes',
    title: '沙丘日落',
    description: '02 · DUNES',
    image:
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 720" fill="none">
<defs><linearGradient id="sky" x2="0" y2="720" gradientUnits="userSpaceOnUse"><stop stop-color="#ece2d4"/><stop offset="1" stop-color="#f4d7b8"/></linearGradient><linearGradient id="sand" x2="900" y2="720" gradientUnits="userSpaceOnUse"><stop stop-color="#dca575"/><stop offset="1" stop-color="#bc7950"/></linearGradient><linearGradient id="front" x2="1200" y2="720" gradientUnits="userSpaceOnUse"><stop stop-color="#ecc5a1"/><stop offset="1" stop-color="#b97650"/></linearGradient></defs>
<path d="M0 0h1440v720H0Z" fill="url(#sky)"/><circle cx="1060" cy="157" r="61" fill="#fff1d9"/>
<path d="M0 400c239-148 435-100 656-30s473-160 784-60v410H0Z" fill="#e4bd98"/>
<path d="M0 492c208-29 432-251 656-241 183 8 344 178 784 233v236H0Z" fill="url(#sand)"/>
<path d="M0 492c168 11 383-168 564-221-100 105-149 278-111 449H0Z" fill="#f0cfaa"/>
<path d="M0 622c263-180 498-111 695-34 226 89 461-219 745-193v325H0Z" fill="url(#front)"/>
<path d="M1440 395c-281-23-469 260-745 193 210 110 423 107 745 88Z" fill="#eec7a5"/>
<path d="M142 511c115-35 177-83 231-119m-207 145c74-19 147-56 188-81M88 602c112-4 168 15 228 42" stroke="#c99a75" stroke-width="2" opacity=".3"/>
</svg>`),
  },
  {
    key: 'summit',
    title: '山间湖泊',
    description: '03 · SUMMIT',
    image:
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 720" fill="none">
<defs><linearGradient id="sky" x2="0" y2="720" gradientUnits="userSpaceOnUse"><stop stop-color="#c4d4dd"/><stop offset="1" stop-color="#e6e8df"/></linearGradient><linearGradient id="lake" x2="0" y2="720" gradientUnits="userSpaceOnUse"><stop stop-color="#819ea4"/><stop offset="1" stop-color="#294f59"/></linearGradient></defs>
<path d="M0 0h1440v720H0Z" fill="url(#sky)"/><circle cx="330" cy="150" r="60" fill="#f5f2e6" opacity=".9"/>
<path d="m0 390 235-220 177 174L659 80l252 268 156-166 373 254v284H0Z" fill="#8da5ae"/>
<path d="m235 170 63 104-46-17-28 29-20-17-51 37Zm424-90 123 131-54-9-34 27-39-51-62 37-39-21Z" fill="#edf0e9"/>
<path d="m659 80 20 232 232 36Zm408 102 37 242 336 12Z" fill="#718b97"/>
<path d="M0 423c335-70 413 22 665-5s518-45 775 18v284H0Z" fill="url(#lake)"/>
<path d="M0 439 181 366 300 405 416 720H0Z" fill="#446669"/><path d="m1440 368-210 79-112 273h322Z" fill="#38575d"/>
<path d="M596 514h290m-345 45h259m-161 58h356m-421 52h275" stroke="#bfd0cd" stroke-width="2" opacity=".25"/>
</svg>`),
  },
];
const current = ref(0);
const effect = ref<'slide' | 'fade'>('slide');
const autoplay = ref(false);
const loop = ref(true);
import '@aurorz/ui/style.css';
</script>
<template>
  <div class="auro-carousel-demo">
    <div class="auro-carousel-demo__settings">
      <label
        >切换效果<select v-model="effect" aria-label="切换效果">
          <option value="slide">滑动</option>
          <option value="fade">淡入淡出</option>
        </select></label
      >
      <label><input v-model="autoplay" type="checkbox" />自动播放</label>
      <label><input v-model="loop" type="checkbox" />循环切换</label>
    </div>
    <Carousel
      v-model="current"
      :items="landscapeSlides"
      :effect="effect"
      :autoplay="autoplay"
      :loop="loop"
      height="clamp(240px, 30vw, 400px)"
      label="风景轮播示例"
    />
    <p class="auro-demo-note" role="status">
      当前：{{ landscapeSlides[current].title }} · 可点击指示点、使用左右方向键或在触屏上滑动。
    </p>
  </div>
</template>

<style scoped>
.auro-carousel-demo__settings {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 24px;
  margin-bottom: 24px;
  color: #475467;
  font-size: 15px;
}

.auro-carousel-demo__settings :where(label) {
  display: flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
}

.auro-carousel-demo__settings :where(select) {
  padding: 7px 30px 7px 10px;
  border: 1px solid #d0d5dd;
  border-radius: 6px;
  background-color: #fff;
  font: inherit;
  color: inherit;
  cursor: pointer;
}

.auro-carousel-demo__settings :where(input) {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--au-color-primary);
}

.auro-carousel-demo__settings :where(input, select):focus-visible {
  outline: 3px solid var(--au-color-focus);
  outline-offset: 3px;
}
</style>
