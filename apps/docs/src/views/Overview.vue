<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';

const copied = ref('');
const copyError = ref('');
const install = 'pnpm add @aurorz/ui';
const globalSetup = `import { createApp } from 'vue';
import AuroUI from '@aurorz/ui';
import '@aurorz/ui/style.css';
import App from './App.vue';

const app = createApp(App);
app.use(AuroUI);
app.mount('#app');`;
const globalTemplate = `<template>
  <au-button type="primary">保存</au-button>
</template>`;
const sharedStyle = `// main.ts：整个项目只需引入一次
import '@aurorz/ui/style.css';`;
const localImport = `// 在需要使用的组件中导入
import { Button } from '@aurorz/ui/button';`;
const componentStyle = `import { Button } from '@aurorz/ui/button';
import '@aurorz/ui/button/style.css';

import { Input } from '@aurorz/ui/input';
import '@aurorz/ui/input/style.css';`;
async function copyCode(name: string, code: string) {
  try {
    await navigator.clipboard.writeText(code);
    copied.value = name;
    copyError.value = '';
  } catch {
    copyError.value = '复制失败，请手动选择代码复制。';
  }
}
</script>

<template>
  <article class="auro-overview">
    <header class="auro-overview-heading">
      <h1>Auro UI</h1>
      <p>Vue 3 组件库。需要 Vue 3.5 及以上版本。</p>
    </header>

    <section class="auro-setup-section" aria-labelledby="install-heading">
      <h2 id="install-heading">安装</h2>
      <div class="auro-setup-code">
        <div class="auro-setup-codebar">
          <span>终端</span
          ><button type="button" aria-label="复制安装命令" @click="copyCode('install', install)">
            {{ copied === 'install' ? '已复制' : '复制' }}
          </button>
        </div>
        <pre><code>{{ install }}</code></pre>
      </div>
    </section>

    <section class="auro-setup-section" aria-labelledby="global-heading">
      <h2 id="global-heading">全局引入</h2>
      <p>在项目入口注册组件库，并引入完整样式。</p>
      <div class="auro-setup-code">
        <div class="auro-setup-codebar">
          <span>main.ts</span
          ><button
            type="button"
            aria-label="复制全局引入代码"
            @click="copyCode('global', globalSetup)"
          >
            {{ copied === 'global' ? '已复制' : '复制' }}
          </button>
        </div>
        <pre><code>{{ globalSetup }}</code></pre>
      </div>
      <p>注册后，模板中使用 <code>au-</code> 前缀，无需在每个页面单独导入。</p>
      <div class="auro-setup-code">
        <div class="auro-setup-codebar">
          <span>Vue 模板</span
          ><button
            type="button"
            aria-label="复制全局组件模板"
            @click="copyCode('template', globalTemplate)"
          >
            {{ copied === 'template' ? '已复制' : '复制' }}
          </button>
        </div>
        <pre><code>{{ globalTemplate }}</code></pre>
      </div>
    </section>

    <section class="auro-setup-section" aria-labelledby="local-heading">
      <h2 id="local-heading">按需引入</h2>
      <p>只导入用到的组件，无需调用 <code>app.use(AuroUI)</code>。样式可以选择以下任一种方式。</p>
      <h3>统一引入样式</h3>
      <p>
        在入口引入一次完整样式，页面中只导入组件。这样不用为每个组件再写一条样式导入，但会包含整个组件库的
        CSS。
      </p>
      <div class="auro-setup-code">
        <div class="auro-setup-codebar">
          <span>main.ts</span
          ><button
            type="button"
            aria-label="复制完整样式导入"
            @click="copyCode('shared', sharedStyle)"
          >
            {{ copied === 'shared' ? '已复制' : '复制' }}
          </button>
        </div>
        <pre><code>{{ sharedStyle }}</code></pre>
      </div>
      <div class="auro-setup-code">
        <div class="auro-setup-codebar">
          <span>组件的 script setup</span
          ><button
            type="button"
            aria-label="复制按需组件导入"
            @click="copyCode('local', localImport)"
          >
            {{ copied === 'local' ? '已复制' : '复制' }}
          </button>
        </div>
        <pre><code>{{ localImport }}</code></pre>
      </div>
      <h3>组件和样式都按需引入</h3>
      <p>不引入完整样式时，需要为用到的组件显式导入对应 CSS。组件的 JS 不会自动加载样式。</p>
      <div class="auro-setup-code">
        <div class="auro-setup-codebar">
          <span>组件的 script setup</span
          ><button
            type="button"
            aria-label="复制按需样式导入"
            @click="copyCode('styles', componentStyle)"
          >
            {{ copied === 'styles' ? '已复制' : '复制' }}
          </button>
        </div>
        <pre><code>{{ componentStyle }}</code></pre>
      </div>
      <p>
        同一份样式无需在每个页面重复导入，也可以集中放在入口管理。组件样式会包含所需的基础变量和内部依赖样式，例如
        Tree 的样式已包含 Checkbox。
      </p>
    </section>

    <section class="auro-setup-section" aria-labelledby="style-heading">
      <h2 id="style-heading">样式说明</h2>
      <ul>
        <li>
          <code>@aurorz/ui/style.css</code> 是完整的组件样式。引入后，无需再引入各组件的 CSS。
        </li>
        <li>
          <code>@aurorz/ui/reset.css</code> 是可选的浏览器样式重置。项目已有 reset 时可以不引入。
        </li>
        <li>当前需要手动导入组件和样式，未提供自动按需导入配置。</li>
      </ul>
    </section>
    <p v-if="copyError" class="auro-setup-error" role="status">{{ copyError }}</p>
    <footer class="auro-overview-footer">
      <RouterLink to="/components/button">组件文档</RouterLink
      ><RouterLink to="/utils">工具函数</RouterLink>
    </footer>
  </article>
</template>
