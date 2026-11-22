/*
 * 분리배출 안내 - 검색 로직 (화면과 분리)
 * ------------------------------------------------------------------
 * 브라우저와 Node(테스트) 양쪽에서 동작하도록 UMD 형태로 작성했습니다.
 * 2단계(AI 문답)에서도 이 함수들을 그대로 재사용할 수 있습니다.
 * 이 파일은 "로직"만 담습니다. 실제 품목/요일 데이터는 data/ 폴더의
 * JSON 파일에 있으니, 내용 변경은 그 JSON만 고치면 됩니다.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();            // Node (테스트)
  } else {
    root.WasteGuide = factory();           // 브라우저 (window.WasteGuide)
  }
}(typeof self !== 'undefined' ? self : this, function () {

  // 검색어 정규화: 소문자화 + 모든 공백 제거 (띄어쓰기 차이 흡수)
  function normalize(text) {
    return String(text == null ? '' : text).toLowerCase().replace(/\s+/g, '').trim();
  }

  // 한 품목의 검색 대상 문자열(품목명 + 다른 이름)을 정규화해 모읍니다.
  function haystack(item) {
    var names = [item && item.name].concat((item && item.aliases) || []);
    return names.filter(Boolean).map(normalize);
  }

  /*
   * 품목 검색: 한글 부분 일치 + 다른 이름(aliases)으로 유사어 처리.
   *  - query: 사용자가 입력한 품목명
   *  - items: items.json 배열
   * 반환: { query, notFound, matches: [item...] }
   *   추측해서 답하지 않습니다. 일치가 없으면 notFound = true.
   */
  function searchItems(query, items) {
    var q = normalize(query);
    var list = Array.isArray(items) ? items : [];
    if (!q) return { query: query, notFound: true, matches: [] };

    var scored = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var hs = haystack(item);
      var best = 0; // 0=불일치, 1=부분일치, 2=시작일치, 3=정확일치
      for (var j = 0; j < hs.length; j++) {
        var h = hs[j];
        if (!h) continue;
        if (h === q) best = Math.max(best, 3);
        else if (h.indexOf(q) === 0) best = Math.max(best, 2);
        else if (h.indexOf(q) !== -1 || q.indexOf(h) !== -1) best = Math.max(best, 1);
      }
      if (best > 0) scored.push({ item: item, score: best, order: i });
    }

    // 정확 > 시작 > 부분 순, 같으면 원래 순서 유지
    scored.sort(function (a, b) { return b.score - a.score || a.order - b.order; });
    var matches = scored.map(function (s) { return s.item; });
    return { query: query, notFound: matches.length === 0, matches: matches };
  }

  /*
   * [2단계 준비용 자리] 검색어 집계 훅.
   * 지금은 아무것도 저장/전송하지 않습니다(개인정보 없음).
   * 나중에 "어떤 품목 질문이 많은지" 통계를 낼 때, 저장 방식이 정해지면
   * 이 함수 안에서만 호출을 연결하면 됩니다. (외부 서비스는 승인 후 연결)
   */
  function logQuery(query, hasResult) {
    try {
      // 예: 향후 fetch('/api/guide-log', { ... }) 로 교체 (개인정보 미포함)
      void query; void hasResult;
    } catch (e) { /* 집계 실패는 사용자 경험에 영향 주지 않음 */ }
  }

  return { normalize: normalize, searchItems: searchItems, logQuery: logQuery };
}));
