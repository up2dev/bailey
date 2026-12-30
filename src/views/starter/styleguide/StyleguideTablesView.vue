<template>
  <div class="table-wrapper">
    <table class="table">
      <thead>
        <tr>
          <th></th>
          <template v-for="i in 10" :key="i">
            <th>
              <div class="th-container">
                <div class="th-title">Essais molluscicides</div>
                <div class="th-year">2021</div>
                <div class="th-coop">Groupe d'experts intergouvernemental sur l'évolution du climat</div>
              </div>
            </th>
            <th>
              <div class="th-title">Lorem ipsum dolor sit amet consectetur, adipisicing elit</div>
              <div class="th-year">2023</div>
              <div class="th-coop">Coopérative</div>
            </th>
            <th>
              <div class="th-title">Quibusdam reprehenderit praesentium.</div>
              <div class="th-year">2022</div>
              <div class="th-coop">COOP OSS</div>
            </th>
          </template>
        </tr>
      </thead>
      <tbody>
        <template v-for="j in 50" :key="j">
          <tr>
            <th>
              <div class="th-container">
                <div class="th-infos">
                  <div class="th-id">[{{ j.toString().padStart(2, '0') }}]</div>
                  <div class="th-name" v-if="Math.random() > 0.5" title="Archivar">Archivar</div>
                  <div class="th-name" v-else title="Consectetur adipisicing elit">Consectetur adipisicing elit</div>
                </div>
              </div>
            </th>
            <template v-for="i in 30" :key="i">
              <td>
                <template v-if="Math.random() > 0.5">
                  Foo
                </template>
                <template v-else>
                  Bar
                </template>
              </td>
            </template>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/scrollbars";

.table {
  font-size: $font-size-small;
  line-height: $line-height-small;
  // border-collapse:collapse;
  // border: 2px solid $table-grouping-border-color;
  border-collapse: separate;
  border-spacing: 0;

  th,
  td {
    border: 1px solid var(--color-outline);
    padding: $gutter-eighth;
  }

  th {
    font-weight: $font-weight-fat;
    background-color: var(--color-body-base-bg);
  }

  td {
    border-top: none;
    border-left: none;
  }

  thead {

    th {
      position: sticky;
      top: 0;
      z-index: +1;

      &:first-child {
        left: 0;
        z-index: +2;
        border-left-color: transparent;
        border-top-color: transparent;
      }

      &:not(:first-child) {
        padding: $gutter-quarter;
        border-left: none;
        writing-mode: vertical-rl;
        text-align: left;
        transform-origin: top left;
        transform: translate3d(calc(100% - 1px), 100%, 0) rotate(0.5turn
            /* + 0.125turn*/
          );
        max-height: 15rem;
      }
    }
  }

  tbody {
    tr {
      &:nth-child(odd) {

        th,
        td {
          background-color: var(--color-gray-lightest);
        }
      }

    }

    th {
      position: sticky;
      left: 0;
      border-top: none;
      max-width: 18rem;

      .th-container {
        display: flex;
        gap: $gutter-half;
        align-items: center;
        text-align: left;
      }

      .th-name {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }
}

.th-infos {
  overflow: hidden;
}

.table-wrapper {
  height: 100%;
  width: 100%;
  overflow: auto;
  @include scrollbars.custom-scrollbar();
}</style>
