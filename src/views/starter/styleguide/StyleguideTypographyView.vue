<script setup>
import BlockCode from "@/components/base/BlockCode.vue"
import { inject } from "vue"
import { sub } from 'date-fns'

const { tools } = inject("helpers")
</script>

<template>
  <!-- TYPOGRAPHY -->

  <Section class="section--styleguide">
    <h2 id="headings">Headings <a href="#headings" title="Direct link">#</a></h2>

    <div class="grid">
      <div class="col">
        <!-- <h1>Heading 1</h1> -->
        <h1 class="heading-in-styleguide">Heading 1<br />on two lines</h1>
      </div>
      <div class="col">
        <!-- <h2>Heading 2</h2> -->
        <h2 class="heading-in-styleguide">Heading 2<br />on two lines</h2>
      </div>
      <div class="col">
        <!-- <h3>Heading 3</h3> -->
        <h3 class="heading-in-styleguide">Heading 3<br />on two lines</h3>
      </div>
      <div class="col">
        <!-- <h4>Heading 4</h4> -->
        <h4 class="heading-in-styleguide">Heading 4<br />on two lines</h4>
      </div>
      <div class="col">
        <!-- <h5>Heading 5</h5> -->
        <h5 class="heading-in-styleguide">Heading 5<br />on two lines</h5>
      </div>
      <div class="col">
        <!-- <h6>Heading 6</h6> -->
        <h6 class="heading-in-styleguide">Heading 6<br />on two lines</h6>
      </div>
    </div>
  </Section>

  <Section class="section--styleguide">
    <h2 id="body-base-text">Body base text <a href="#body-base-text" title="Direct link">#</a></h2>

    <p><code>font-size: 14px; font-weight: 400;</code></p>
    <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Similique, minima eum? Distinctio deleniti laboriosam dolorum, ab eligendi iste vero qui at, enim quae quo. Accusantium labore eum porro ipsa minima. Lorem ipsum dolor sit amet consectetur adipisicing elit. Saepe voluptates nostrum non reiciendis, earum, voluptate, tempora sunt officia possimus libero assumenda illum dolorum reprehenderit? Odit veniam optio qui incidunt suscipit.</p>
  </Section>

  <Section class="section--styleguide">
    <h2 id="font-sizes">Font sizes <a href="#font-sizes" title="Direct link">#</a></h2>

    <div class="grid">
      <div class="col">
        <p><code>$font-size-smaller: 10px</code></p>
        <p class="font-size-smaller">Lorem ipsum dolor sit, amet consectetur adipisicing elit. Et error magni atque nesciunt, quaerat natus nulla ullam distinctio perferendis repudiandae odio excepturi tempore, aperiam id laboriosam est odit cumque aspernatur? <br>Lorem ipsum dolor, sit amet consectetur adipisicing elit. Voluptas maiores soluta numquam, provident cum expedita eius ipsam possimus! Beatae voluptates pariatur temporibus facilis error cupiditate consequatur neque delectus excepturi? Placeat?</p>
      </div>
      <div class="col">
        <p><code>$font-size-small: 12px</code></p>
        <p class="font-size-small">Lorem ipsum dolor sit, amet consectetur adipisicing elit. Et error magni atque nesciunt, quaerat natus nulla ullam distinctio perferendis repudiandae odio excepturi tempore, aperiam id laboriosam est odit cumque aspernatur? Lorem ipsum, dolor sit amet consectetur adipisicing elit. Aspernatur aperiam harum numquam dolores labore quisquam assumenda, animi mollitia, molestias.</p>
      </div>
      <div class="col">
        <p><code>$font-size-base: 14px</code></p>
        <p class="font-size-base">Lorem ipsum dolor sit, amet consectetur adipisicing elit. Et error magni atque nesciunt, quaerat natus nulla ullam distinctio perferendis repudiandae odio excepturi tempore, aperiam id laboriosam est odit cumque aspernatur?</p>
      </div>
      <div class="col">
        <p><code>$font-size-big: 16px</code></p>
        <p class="font-size-big">Lorem ipsum dolor sit, amet consectetur adipisicing elit. Et error magni atque nesciunt, quaerat natus nulla ullam distinctio perferendis repudiandae odio excepturi tempore, aperiam id laboriosam est odit cumque aspernatur? Lorem ipsum dolor sit amet consectetur adipisicing elit. Itaque maxime asperiores tenetur. Totam, corporis voluptatem.</p>
      </div>
      <div class="col">
        <p><code>$font-size-bigger: 18px</code></p>
        <p class="font-size-bigger">Lorem ipsum dolor sit, amet consectetur adipisicing elit. Et error magni atque nesciunt, quaerat natus nulla ullam distinctio perferendis repudiandae odio excepturi tempore, aperiam id laboriosam est odit cumque aspernatur?</p>
      </div>
      <div class="col">
        <p><code>$font-size-biggest: 21px</code></p>
        <p class="font-size-biggest">Lorem ipsum dolor sit, amet consectetur adipisicing elit. Et error magni atque nesciunt, quaerat natus nulla ullam distinctio perferendis repudiandae odio excepturi?</p>
      </div>
      <div class="col">
        <p><code>$font-size-large: 24px</code></p>
        <p class="font-size-large">Lorem ipsum dolor sit, amet consectetur adipisicing elit. Et error magni atque nesciunt, quaerat natus nulla ullam distinctio perferendis repudiandae odio excepturi tempore, aperiam id laboriosam est odit cumque aspernatur?</p>
      </div>
      <div class="col">
        <p><code>$font-size-larger: 28px</code></p>
        <p class="font-size-larger">Lorem ipsum dolor sit, amet consectetur adipisicing elit. Et error magni atque nesciunt, quaerat natus nulla ullam distinctio perferendis repudiandae odio excepturi?</p>
      </div>
      <div class="col">
        <p><code>$font-size-largest: 32px</code></p>
        <p class="font-size-largest">Lorem ipsum dolor sit, amet consectetur adipisicing elit. Et error magni atque nesciunt, quaerat natus nulla ullam distinctio.</p>
      </div>
      <div class="col">
        <p><code>$font-size-display: 60px</code></p>
        <p class="font-size-display">Lorem ipsum dolor sit, amet consectetur adipisicing elit.</p>
      </div>
    </div>
  </Section>

  <Section class="section--styleguide">
    <h2 id="font-weights">Font weights <a href="#font-weights" title="Direct link">#</a></h2>

    <div class="grid">
      <div class="col">
        <p><code>$font-weight-slim: 300</code></p>
        <p class="font-weight-slim">Lorem ipsum dolor sit amet consectetur adipisicing elit. Beatae voluptatem ab quae consectetur amet accusantium ipsam doloribus quos explicabo corrupti tempora, itaque repudiandae corporis saepe officia soluta expedita minus libero.</p>
      </div>
      <div class="col">
        <p><code>$font-weight-base: 400</code></p>
        <p class="font-weight-base">Lorem ipsum dolor sit amet consectetur adipisicing elit. Beatae voluptatem ab quae consectetur amet accusantium ipsam doloribus quos explicabo corrupti tempora, itaque repudiandae corporis saepe officia soluta expedita minus libero.</p>
      </div>
      <div class="col">
        <p><code>$font-weight-fatty: 500</code></p>
        <p class="font-weight-fatty">Lorem ipsum dolor sit amet consectetur adipisicing elit. Beatae voluptatem ab quae consectetur amet accusantium ipsam doloribus quos explicabo corrupti tempora, itaque repudiandae corporis saepe officia soluta expedita minus libero.</p>
      </div>
      <div class="col">
        <p><code>$font-weight-fat: 600</code></p>
        <p class="font-weight-fat">Lorem ipsum dolor sit amet consectetur adipisicing elit. Beatae voluptatem ab quae consectetur amet accusantium ipsam doloribus quos explicabo corrupti tempora, itaque repudiandae corporis saepe officia soluta expedita minus libero.</p>
      </div>
      <div class="col">
        <p><code>$font-weight-fatter: 700</code></p>
        <p class="font-weight-fatter">Lorem ipsum dolor sit amet consectetur adipisicing elit. Beatae voluptatem ab quae consectetur amet accusantium ipsam doloribus quos explicabo corrupti tempora, itaque repudiandae corporis saepe officia soluta expedita minus libero.</p>
      </div>
      <div class="col">
        <p><code>$font-weight-fattest: 900</code></p>
        <p class="font-weight-fattest">Lorem ipsum dolor sit amet consectetur adipisicing elit. Beatae voluptatem ab quae consectetur amet accusantium ipsam doloribus quos explicabo corrupti tempora, itaque repudiandae corporis saepe officia soluta expedita minus libero.</p>
      </div>
    </div>
  </Section>

  <Section class="section--styleguide">
    <h2 id="other-elements">Other elements <a href="#other-elements" title="Direct link">#</a></h2>

    <h3 class="styleguide-h3">Links</h3>

    <p><a href="#">This is a link</a></p>

    <p>
      Lorem ipsum dolor sit amet consectetur <a href="#">inline link</a>.
      Veniam placeat consectetur eius, natus animi itaque rerum, adoloremque
      magnam totam, <a href="#">adipisci corrupti quaerat</a>. Animi libero
      harum repudiandae maxime nihil reprehenderit. Beatae?
    </p>

    <p>
      <Btn href="https://google.fr" text="Link as a button" action="main" />
    </p>
    <p>
      <Btn :to="{ name: 'home' }" text="RouterLink as a button" action="alt" />
    </p>


    <h3 class="styleguide-h3">Lists</h3>

    <h4>Unordered list</h4>

    <ul>
      <li>Item #1</li>
      <li>Item #2</li>
      <li>Item #3</li>
      <li>Item #4</li>
    </ul>

    <h4>Ordered list</h4>

    <ol>
      <li>Item #1</li>
      <li>Item #2</li>
      <li>Item #3</li>
      <li>Item #4</li>
    </ol>


    <h3 class="styleguide-h3">Horizontal rule</h3>

    <hr />

    <h3 class="styleguide-h3">Quotes</h3>

    <blockquote>
      <p>I do not fear computers. I fear the lack of them.</p>
      <cite>– Isaac Asimov</cite>
    </blockquote>

    <blockquote>
      <p>
        But I don't want comfort. I want God, I want poetry, I want real
        danger, I want freedom, I want goodness. I want sin.
      </p>
      <cite>– Aldous Huxley, Brave New World</cite>
    </blockquote>


    <h3 class="styleguide-h3">Code</h3>

    <h4>Inline code</h4>

    <p>
      Lorem ipsum <code>dolor sit amet</code> consectetur adipisicing elit.
      Laboriosam, deserunt dicta recusandae voluptas ab nam dignissimos cum
      obcaecati dolorem, explicabo aperiam temporibus repellendus id
      aspernatur nostrum? Quaerat <code>odit</code> pariatur fuga.
    </p>

    <h4>Pre & code</h4>

    <pre><code><!--
  -->Lorem ipsum dolor sit amet
consectetur adipisicing elit.
Ducimus perspiciatis sit repellat eum ullam,
architecto itaque consequatur beatae.<!--
  --></code></pre>

    <h3 class="styleguide-h3">BlockCode component</h3>

    <BlockCode language="javascript" code="const { useForm } = inject('helpers')" />

    <BlockCode language="css" code="
////////////////////////////////////////////////////////////////////////////////
// CLASSES

@if $generate_classes and $generate-breakpoints-classes {

  // VISIBILITY HELPERS

  @each $breakpoint-name, $breakpoint-width in $breakpoints {
    .visible-#{$breakpoint-name} {
      @include bp($breakpoint-name) {
        display: initial;
      }
    }

    .hidden-#{$breakpoint-name} {
      @include bp($breakpoint-name) {
        display: none;
      }
    }
  }

  .hidden {
    display: none;
  }
}
    " />

    <hr />

    <h2 id="localisation">Localisation and formatting<a href="#localisation" title="Direct link">#</a></h2>

    <h3>Params (in vue-i18n strings)</h3>
    <ul>
      <li><code>$t('styleguide.views.hello', ['Henri' , 'Boudon'])</code><br>{{ $t('styleguide.views.hello', ['Henri' , 'Boudon']) }}</li>
      <li><code>$t('styleguide.views.hello-named', {name:'Renaud', lastname:'Benett'})</code><br>{{ $t('styleguide.views.hello-named', {name:'Renaud', lastname:'Benett'}) }}</li>
    </ul>

    <h3>Pluralization</h3>
    <ul>
      <li><code>$t('styleguide.views.pluralization',0)</code><br>{{ $t('styleguide.views.pluralization',0) }}</li>
      <li><code>$t('styleguide.views.pluralization',1)</code><br>{{ $t('styleguide.views.pluralization',1) }}</li>
      <li><code>$t('styleguide.views.pluralization',3)</code><br>{{ $t('styleguide.views.pluralization',3) }}</li>
    </ul>

    <h3>Dates (with vue-i18n)</h3>
    <ul>
      <li><code>$d(new Date(), 'short')</code><br>{{ $d(new Date(), 'short') }}</li>
      <li><code>$d(new Date(), 'long')</code><br>{{ $d(new Date(), 'long') }}</li>
    </ul>

    <h3>Relative dates (with date-fns)</h3>
    <p><em>See <a href="https://date-fns.org/" target="_blank">date-fns documentation</a></em></p>
    <ul>
      <li><code>tools.relativeDate(new Date())</code><br>{{ tools.relativeDate(new Date()) }}</li>
      <li><code>3 minutes ago:</code><br>{{ tools.relativeDate(sub(new Date(), { minutes: 3 })) }}</li>
      <li><code>5 hours ago:</code><br>{{ tools.relativeDate(sub(new Date(), { hours: 5 })) }}</li>
      <li><code>4 days ago:</code><br>{{ tools.relativeDate(sub(new Date(), { days: 4 })) }}</li>
      <li><code>1 year, 3 months and 4 days ago:</code><br>{{ tools.relativeDate(sub(new Date(), { years: 1, months: 3, days: 4 })) }}</li>
    </ul>

    <h3>Number formatting</h3>

    <h4>Currency</h4>
    <ul>
      <li><code>$n(10000, 'currency')</code><br>{{ $n(10000, 'currency') }}</li>
      <li><code>$n(10000000, 'currency')</code><br>{{ $n(10000000, 'currency') }}</li>
      <li><code>$n(10000, 'currency', { useGrouping: false })</code><br>{{ $n(10000, 'currency', { useGrouping: false }) }}</li>
      <li><code>$n(987654321, 'currency', { notation: 'compact' })</code><br>{{ $n(987654321, 'currency', { notation: 'compact' }) }}</li>
    </ul>

    <h4>Percentage</h4>
    <ul>
      <li><code>$n(0.99123, 'percent')</code><br>{{ $n(0.99123, 'percent') }}</li>
      <li><code>$n(0.99123, 'percent', { minimumFractionDigits: 2 })</code><br>{{ $n(0.99123, 'percent', { minimumFractionDigits: 2 }) }}</li>
    </ul>

    <h4>Decimal</h4>
    <ul>
      <li><code>$n(12.11612345, 'decimal')</code><br>{{ $n(12.11612345, 'decimal') }}</li>
      <li><code>$n(12145281111, 'decimal')</code><br>{{ $n(12145281111, 'decimal') }}</li>
    </ul>

  </Section>
</template>
