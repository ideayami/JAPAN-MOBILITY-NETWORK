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
