import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
test('未確認と未取得の表示がある', () => {
  assert.match(main, /未確認/);
  assert.match(main, /未取得/);
});
test('公的情報源リンクがある', () => {
  assert.match(main, /mlit\.go\.jp/);
  assert.match(main, /gsi\.go\.jp/);
});
test('公開サイトにGit情報がない', () => {
  assert.doesNotMatch(main, /github/i);
});
test('実データ検索と出典表示がある', () => {
  assert.match(main, /実データ検索/);
  assert.match(main, /国土数値情報（鉄道データ）/);
  assert.match(main, /CC BY 4\.0/);
  assert.match(main, /data\/stations\.json/);
  assert.match(main, /data\/airports\.json/);
});
test('カテゴリカードに公式確認情報がある', () => {
  assert.match(main, /確認状態：公式情報で確認/);
  assert.match(main, /確認日：2026-12-20/);
  assert.doesNotMatch(main, /路線・時刻表・運賃情報：未取得/);
  assert.doesNotMatch(main, /鉄道・バス・地域交通情報：未取得/);
  for (const name of ['高速バス','デマンド交通','船舶・フェリー','充電施設','道の駅','交通案内所']) assert.match(main, new RegExp(name));
});
test('バス停実データと出典表示がある', () => {
  assert.match(main, /バス停留所278,515件/);
  assert.match(main, /国土数値情報（バス停留所データ）/);
  assert.match(main, /data\/bus-index\.json/);
  assert.match(main, /data\/bus\/\$\{code\}\.json/);
  const idx = JSON.parse(readFileSync(new URL('../public/data/bus-index.json', import.meta.url), 'utf8'));
  assert.equal(idx.meta.count, 278515);
  assert.equal(idx.prefs.length, 47);
  assert.equal(idx.prefs.reduce((a, x) => a + x.count, 0), 278515);
});
test('地域分析・交通手段比較とCSV保存がある', () => {
  assert.match(main, /地域分析・交通手段比較/);
  assert.match(main, /件数だけで交通空白・利便性は断定しません/);
  assert.match(main, /バリアフリー・災害時の確認チェック/);
  assert.match(main, /表示中の検索結果をCSVで保存/);
  assert.match(main, /#\/analysis/);
});
test('フェリーターミナル実データと出典表示がある', () => {
  assert.match(main, /フェリーターミナル802件/);
  assert.match(main, /data\/ports\.json/);
  assert.match(main, /ODbL/);
  const ports = JSON.parse(readFileSync(new URL('../public/data/ports.json', import.meta.url), 'utf8'));
  assert.equal(ports.meta.count, 802);
  assert.equal(ports.rows.length, 802);
});
test('最寄り駅・路線の駅一覧・お気に入り追加がある', () => {
  assert.match(main, /最寄り駅（直線距離・参考）/);
  assert.match(main, /徒歩経路・所要時間・乗換可否は未確認/);
  assert.match(main, /路線の絞り込みを解除/);
  assert.match(main, /お気に入りに追加/);
  assert.match(main, /exactLineIndex/);
});
