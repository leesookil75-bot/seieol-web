/*
 * 검색 로직 테스트 — Node 내장 테스트 러너 사용 (추가 설치 불필요).
 * 실행:  node --test guide/tests/search.test.js
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const { normalize, searchItems } = require('../search.js');
const items = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'data', 'items.json'), 'utf8')
);

test('normalize: 공백 제거 + 소문자화', () => {
  assert.strictEqual(normalize('후라이 팬'), '후라이팬');
  assert.strictEqual(normalize('  스티로폼  '), '스티로폼');
  assert.strictEqual(normalize('ABC Def'), 'abcdef');
  assert.strictEqual(normalize(null), '');
});

test('정확한 품목명으로 찾는다', () => {
  const r = searchItems('프라이팬', items);
  assert.strictEqual(r.notFound, false);
  assert.strictEqual(r.matches[0].name, '프라이팬');
});

test('다른 이름(유사어)으로도 찾는다: 후라이팬 → 프라이팬', () => {
  const r = searchItems('후라이팬', items);
  assert.strictEqual(r.notFound, false);
  assert.strictEqual(r.matches[0].name, '프라이팬');
});

test('띄어쓰기가 달라도 찾는다: "후라이 팬"', () => {
  const r = searchItems('후라이 팬', items);
  assert.strictEqual(r.notFound, false);
  assert.strictEqual(r.matches[0].name, '프라이팬');
});

test('한글 부분 일치로 찾는다: "전기" → 전기장판', () => {
  const r = searchItems('전기', items);
  assert.strictEqual(r.notFound, false);
  assert.ok(r.matches.some((m) => m.name === '전기장판'));
});

test('오탈자 별칭도 찾는다: 스치로폼 → 스티로폼', () => {
  const r = searchItems('스치로폼', items);
  assert.strictEqual(r.notFound, false);
  assert.strictEqual(r.matches[0].name, '스티로폼');
});

test('없는 품목은 추측하지 않고 notFound', () => {
  const r = searchItems('존재하지않는품목123', items);
  assert.strictEqual(r.notFound, true);
  assert.deepStrictEqual(r.matches, []);
});

test('빈 검색어는 notFound (결과 표시 안 함)', () => {
  const r = searchItems('   ', items);
  assert.strictEqual(r.notFound, true);
});

test('정확 일치가 부분 일치보다 먼저 정렬된다', () => {
  // '팬'은 프라이팬의 별칭(부분). 정확/시작 일치 우선 확인용으로 '프라이팬' 입력
  const r = searchItems('프라이팬', items);
  assert.strictEqual(r.matches[0].name, '프라이팬');
});
