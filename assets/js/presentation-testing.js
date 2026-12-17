/* THE COLOURS OF ASEAN — Presentation Studio TESTING.
   Status rules: PASS only when data was really checked. NOT TESTED (grey) until run.
   BLOCKED when this page cannot verify (live voice, actual print PDF). */
(function () {
  'use strict';
  var STORE = 'sea-atlas-test:v1:';
  var PASS = 'pass', WARN = 'warning', FAIL = 'fail', NOT = 'not-tested', BLOCK = 'blocked';

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function storeGet(slug) {
    try { var v = JSON.parse(localStorage.getItem(STORE + slug) || '{}'); return (v && typeof v === 'object') ? v : {}; } catch (e) { return {}; }
  }
  function storeSet(slug, v) { try { localStorage.setItem(STORE + slug, JSON.stringify(v)); } catch (e) {} }

  /* ---------------- reference data ---------------- */
  var ASEAN_VOCAB = [
    ['ASEAN member country', '/əˈsiː.ɑːn ˈmem.bər ˈkʌn.tri/', 'noun phrase', 'quốc gia thành viên ASEAN', 'Viet Nam is an ASEAN member country.'],
    ['official language', '/əˈfɪʃ.əl ˈlæŋ.ɡwɪdʒ/', 'noun phrase', 'ngôn ngữ chính thức', 'The official language of Thailand is Thai.'],
    ['ethnic group', '/ˈeθ.nɪk ɡruːp/', 'noun phrase', 'nhóm dân tộc', 'Viet Nam has 54 ethnic groups.'],
    ['regional cooperation', '/ˈriː.dʒən.əl kəʊˌɒp.əˈreɪ.ʃən/', 'noun phrase', 'hợp tác khu vực', 'Regional cooperation helps ASEAN countries work together.'],
    ['population', '/ˌpɒp.jəˈleɪ.ʃən/', 'noun', 'dân số', 'The population is about 101 million people.'],
    ['mainland', '/ˈmeɪn.lænd/', 'noun', 'đại lục', 'Thailand is on the mainland of Southeast Asia.'],
    ['island', '/ˈaɪ.lənd/', 'noun', 'hòn đảo', 'Indonesia is a large island country.'],
    ['capital city', '/ˌkæp.ɪ.təl ˈsɪt.i/', 'noun phrase', 'thủ đô', 'Ha Noi is the capital city of Viet Nam.'],
    ['national flag', '/ˈnæʃ.ən.əl flæɡ/', 'noun phrase', 'quốc kỳ', 'The national flag is red and yellow.'],
    ['traditional food', '/trəˈdɪʃ.ən.əl fuːd/', 'noun phrase', 'món ăn truyền thống', 'Pho is a traditional food of Viet Nam.'],
    ['cultural festival', '/ˈkʌl.tʃər.əl ˈfes.tɪ.vəl/', 'noun phrase', 'lễ hội văn hóa', 'Tet is a cultural festival in Viet Nam.'],
    ['Southeast Asia', '/ˌsaʊθˈiːst ˈeɪ.ʃə/', 'proper noun', 'Đông Nam Á', 'ASEAN countries are in Southeast Asia.']
  ].map(function (a) { return { w: a[0], ipa: a[1], pos: a[2], vi: a[3], ex: a[4], group: 'asean' }; });

  var ECON_VOCAB = [
    ['economy', '/ɪˈkɒn.ə.mi/', 'noun', 'nền kinh tế', 'Tourism is important for the economy.', 'economy'],
    ['trade', '/treɪd/', 'noun', 'thương mại', 'Trade with other countries is growing.', 'economy'],
    ['export', '/ɪkˈspɔːt/', 'noun/verb', 'xuất khẩu', 'Viet Nam exports coffee and phones.', 'economy'],
    ['import', '/ɪmˈpɔːt/', 'noun/verb', 'nhập khẩu', 'The country imports machines.', 'economy'],
    ['product', '/ˈprɒd.ʌkt/', 'noun', 'sản phẩm', 'This product is popular with visitors.', 'economy'],
    ['industry', '/ˈɪn.də.stri/', 'noun', 'công nghiệp', 'The factory industry is large.', 'economy'],
    ['agriculture', '/ˈæɡ.rɪˌkʌl.tʃər/', 'noun', 'nông nghiệp', 'Agriculture gives jobs to many people.', 'economy'],
    ['tourism', '/ˈtʊə.rɪ.zəm/', 'noun', 'du lịch', 'Tourism helps local businesses.', 'economy'],
    ['factory', '/ˈfæk.tər.i/', 'noun', 'nhà máy', 'Workers make clothes in a factory.', 'economy'],
    ['business', '/ˈbɪz.nɪs/', 'noun', 'doanh nghiệp, kinh doanh', 'Small businesses grow near the market.', 'economy'],
    ['worker', '/ˈwɜː.kər/', 'noun', 'người lao động, công nhân', 'Workers make shoes for export.', 'economy'],
    ['development', '/dɪˈvel.əp.mənt/', 'noun', 'sự phát triển', 'Development brings new roads and jobs.', 'economy']
  ].map(function (a) { return { w: a[0], ipa: a[1], pos: a[2], vi: a[3], ex: a[4], group: 'economy' }; });
  var ALL_VOCAB = ASEAN_VOCAB.concat(ECON_VOCAB);

  var PRON = [
    { w: 'different', ipa: '/ˈdɪf.ər.ənt/', stress: 'first syllable', syl: 3, natural: 'DIF-er-ent in careful speech; in fast normal speech the middle schwa is often weak and it sounds like "diff\'rent".', vi: 'Âm schwa /ə/ ở âm tiết giữa thường bị lược trong nói tự nhiên. Đừng bỏ âm /t/ cuối.', err: 'Đọc đủ 4 âm tiết như tiếng Việt; bỏ âm /t/ cuối.', sent: 'People in ASEAN countries have different cultures.' },
    { w: 'interesting', ipa: '/ˈɪn.trɪs.tɪŋ/', stress: 'first syllable', syl: 3, natural: 'Careful: IN-ter-est-ing. Natural fast speech often drops the schwa of the 2nd syllable: "intresting".', vi: 'Âm /ə/ ở âm tiết thứ hai thường bị lược. Âm tiết giữa là /trɪs/.', err: 'Đọc thêm một âm schwa rõ; nhấn sai vào âm tiết hai.', sent: 'Learning about ASEAN is interesting.' },
    { w: 'comfortable', ipa: '/ˈkʌm.fə.tə.bəl/', stress: 'first syllable', syl: 3, natural: 'Careful: COM-fort-a-ble (4 weak syllables in dictionaries). Natural speech is usually 3 syllables: "comf-table".', vi: 'Hai âm schwa yếu; trong nói tự nhiên thường nghe 3 âm tiết.', err: 'Đọc từng chữ cái; nhấn âm tiết hai.', sent: 'Travelling by train is comfortable.' },
    { w: 'vegetable', ipa: '/ˈvedʒ.tə.bəl/', stress: 'first syllable', syl: 3, natural: 'VEJ-tuh-bul, often "vej-table" in fast speech. The /dʒ/ is one sound, like the j in "jump".', vi: 'Âm /ə/ giữa yếu và thường bị lược nhẹ. /dʒ/ đọc như j trong "jump".', err: 'Đọc /g/ rời; thêm âm schwa nặng.', sent: 'Markets sell fresh vegetables every morning.' },
    { w: 'family', ipa: '/ˈfæm.əl.i/', stress: 'first syllable', syl: 3, natural: 'FAM-il-y. In fast speech the middle schwa is very weak: "fam-ly".', vi: 'Âm /ə/ ở giữa thường bị lược trong nói nhanh.', err: 'Nhấn âm tiết hai; đọc thành hai từ rời.', sent: 'Families enjoy celebrating festivals together.' }
  ];

  var NOWICAN = [
    'Recognise and pronounce words with a weak vowel (elision): different, interesting, comfortable, vegetable, family.',
    'Understand and use words and phrases about ASEAN.',
    'Use gerunds as a subject and as an object.',
    'Find general and specific information about an ASEAN country.',
    'Research and present about an ASEAN country.'
  ];

  var GRAMMAR = [
    ['Present Simple', 'Subject + base verb (he/she adds -s)', 'Thì hiện tại đơn: thói quen, sự thật.', 'She speaks Vietnamese.', 'Cô ấy nói tiếng Việt.', 'Living... add -s for he/she.', 'Viet Nam is in Southeast Asia.', /\b(is|are|has|speaks|sells|makes|grows|depends)\b/],
    ['Past Simple', 'Subject + verb-ed', 'Thì quá khứ đơn cho việc đã xong.', 'They became independent in 1945.', 'Họ giành độc lập năm 1945.', 'Dùng was/were cho to be.', 'The country became independent long ago.', /\b(became|was|were|founded|built|history)\b/],
    ['There is / There are', 'There + is/are + noun', 'Có một / có nhiều.', 'There are many islands.', 'Có nhiều đảo.', 'There is + số ít; there are + số nhiều.', 'There are thousands of islands.', /\bthere (is|are) (a|an|many|some|about|[0-9])/],
    ['Articles', 'a / an / the', 'Mạo từ: a/an cho danh từ chưa xác định, the cho danh từ xác định.', 'The capital city is Ha Noi.', 'Thủ đô là Hà Nội.', 'Quên "the" với duy nhất như the capital.', 'The Mekong River is long.', /\bthe (capital|population|country|official|national|economy)\b/],
    ['Prepositions', 'in / on / at / with / by + place, time', 'Giới từ chỉ nơi chốn, thời gian.', 'The festival is in April.', 'Lễ hội vào tháng 4.', 'In + tháng/năm; on + ngày; at + giờ.', 'People celebrate it in spring.', /\b(in|on|at|with|by|for) (April|spring|Ha Noi|the|many|visitors)\b/],
    ['Comparatives', 'adjective-er than / more ... than', 'So sánh hơn.', 'Ha Noi is bigger than Da Nang.', 'Hà Nội lớn hơn Đà Nẵng.', 'Thêm than sau tính từ so sánh.', 'The north is cooler than the south.', /\b(more|bigger|larger|smaller|higher|lower|faster|richer|colder|warmer) than\b/],
    ['Superlatives', 'the adjective-est / the most ...', 'So sánh nhất.', 'Ha Long Bay is one of the most beautiful places.', 'Vịnh Hạ Long là một trong những nơi đẹp nhất.', 'Cần "the" trước so sánh nhất.', 'It is the largest economy in the region.', /\bthe (largest|biggest|smallest|most|highest|longest)\b/],
    ['Can / Cannot', 'Subject + can/cannot + verb', 'Có thể / không thể.', 'Visitors can take photos here.', 'Du khách có thể chụp ảnh ở đây.', 'Can + động từ nguyên thể, không thêm s.', 'People can travel by train.', /\b(can|cannot) (take|travel|visit|see|buy|use|grow|make)\b/],
    ['Countable / Uncountable', 'many + countable; much + uncountable', 'Danh từ đếm được và không đếm được.', 'There is much rice.', 'Có nhiều gạo.', 'Rice là không đếm được: dùng much, không có plural.', 'People grow much rice.', /\b(much|many) (rice|water|people|visitors|markets|islands|foods?)\b/],
    ['Basic conjunctions', 'and, but, because, so', 'Liên từ nối câu, chỉ nguyên nhân.', 'It is hot, so people swim.', 'Trời nóng nên người ta bơi.', 'Because + mệnh đề đầy đủ.', 'Because it is coastal, the air is fresh.', /\b(because|so|but|and) (it|the|people|many|visitors)\b/],
    ['Gerunds (subject/object)', 'V-ing as subject or object', 'Danh động từ làm chủ ngữ hoặc tân ngữ.', 'Learning about food is fun.', 'Học về ẩm thực rất vui.', 'Không nhầm với tiếp diễn (is/am/are + V-ing).', 'Visiting markets is fun.', /\b(visiting|learning|eating|speaking|travelling|cooking|walking|sitting|shopping|celebrating)\b/],
    ['Relative clauses (B1)', 'who / which / that + verb', 'Mệnh đề quan hệ bổ nghĩa cho danh từ.', 'The food that people love is pho.', 'Món ăn mà mọi người yêu thích là phở.', 'Sau danh từ vật dùng which/that.', 'It is a country which has many islands.', /\b(who|which|that) (people|has|is|sells|visitors)\b/],
    ['Present Perfect basic (B1)', 'have/has + past participle', 'Hiện tại hoàn thành cơ bản.', 'ASEAN has grown quickly.', 'ASEAN đã tăng trưởng nhanh.', 'Has/have + V-ed/V3.', 'The city has changed a lot.', /\b(has|have) (grown|changed|become|made|increased)\b/],
    ['Passive voice basic (B1)', 'be + past participle', 'Bị động cơ bản.', 'Rice is grown in the south.', 'Lúa được trồng ở miền Nam.', 'Cần trợ động từ be đúng thì.', 'Coffee is exported to many countries.', /\b(is|are|was|were) (grown|made|known|called|located|used)\b/],
    ['Linking words (B1)', 'firstly, also, however, in addition', 'Từ nối ý.', 'However, the weather is hot.', 'Tuy nhiên, thời tiết nóng.', 'Tuy nhiên đặt đầu câu mới có dấu phẩy.', 'Also, the food is cheap.', /\b(however|also|firstly|finally|in addition)\b/],
    ['Giving opinions (B1)', 'I think / In my opinion + reason', 'Đưa ý kiến và lý do.', 'In my opinion, Tet is interesting because families stay together.', 'Theo tôi, Tết rất hay vì gia đình ở bên nhau.', 'Cần because + lý do.', 'I think visiting Ha Long Bay is worthwhile.', /\bI think\b/]
  ];

  var MODULES = ['Country Data', 'General Information', 'Geography', 'Holidays', 'People', 'Economy', 'Vocabulary', 'Grammar', 'Gerund', 'ASEAN Terms', 'Pronunciation', 'Slides', 'Speaker Notes', 'Q&A', 'References', 'PDF Export', 'DOCX Export', 'TXT Export', 'Responsive', 'Accessibility', 'Runtime'];
  var HOLIDAY_WORDS = ['tet', 'new year', 'festival', 'vesak', 'songkran', 'eid', 'ramadan', 'christmas', 'lunar', 'mid-autumn', 'pchum', 'water festival', 'thadingyut', 'thingyan', 'independence day', 'national day', 'hari raya', 'deepavali', 'diwali', 'loi krathong', 'aungsan', 'hun sen', 'durga', 'boa', 'solstice'];
  var GERUND_SUBJ_OK = /^(visiting|learning|travel[l]ing|eating|speaking|walking|cooking|shopping|sitting|celebrating|looking|talking|tasting|exploring|reading|writing|studying|working|farming|fishing|swimming|hiking|cycling|tasting|meeting|joining|taking|making|trying|using|watching|listening|playing|dancing|singing)/;
  var ENJOY_VERBS = ['enjoy', 'like', 'love', 'prefer', 'hate', 'avoid', 'finish', 'keep', 'start', 'stop', 'try', 'practise', 'practice', 'miss', 'appreciate', 'consider', 'suggest', 'imagine', 'mention', 'risk', 'delay', 'deny', 'prefer', 'admire', 'value'];
  var ADJ_ING = ['interesting', 'amazing', 'exciting', 'surprising', 'boring', 'outstanding', 'following', 'remaining', 'existing', 'leading'];
  var BE_WORDS = ['am', 'is', 'are', 'was', 'were', 'be', 'been', 'being'];
  var GERUND_VERBS = ['visiting', 'learning', 'travelling', 'traveling', 'eating', 'speaking', 'walking', 'cooking', 'shopping', 'sitting', 'celebrating', 'looking', 'talking', 'tasting', 'exploring', 'reading', 'writing', 'studying', 'working', 'farming', 'fishing', 'swimming', 'hiking', 'cycling', 'meeting', 'joining', 'taking', 'making', 'trying', 'using', 'watching', 'listening', 'playing', 'dancing', 'singing', 'counting', 'pouring'];
  var NOT_GERUND_ING = ['king', 'during', 'morning', 'evening', 'something', 'anything', 'nothing', 'everything', 'thing', 'things', 'string', 'ring', 'spring', 'wing', 'sting', 'bring', 'during', 'manufacturing', 'banking', 'marketing', 'housing', 'warning', 'meeting'];

  /* ---------------- helpers on deck text ---------------- */
  function displayText(S, D, tr, o) { return o.edited ? o.text : tr(o.text); }
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function sentencesOf(text) {
    return String(text || '').replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function deckTexts(S, D, tr, deck) {
    var out = [];
    (deck.slides || []).forEach(function (sl) {
      (sl.objects || []).forEach(function (o) { if (o.t === 'text') out.push({ slide: sl, text: displayText(S, D, tr, o) }); });
    });
    return out;
  }
  function allText(S, D, tr, deck) { return deckTexts(S, D, tr, deck).map(function (x) { return x.text; }).join('\n'); }
  function wordsOf(t) { var m = norm(t).match(/[a-z0-9'’-]+/g); return m ? m.length : 0; }
  function slideText(S, D, tr, sl) { return (sl.objects || []).filter(function (o) { return o.t === 'text'; }).map(function (o) { return displayText(S, D, tr, o); }).join(' '); }
  function numWithUnit(t) { return /[0-9][0-9.,]*\s*(km²|km2|%|billion|million|bn|US\$|\$|€|£)/.test(t); }
  function hasYear(t) { return /\b(19|20)\d{2}\b/.test(t); }

  /* ---------------- gerund analysis ---------------- */
  function analyzeGerunds(text) {
    var valid = [], excluded = [];
    sentencesOf(text).forEach(function (sent) {
      var s = sent, low = norm(s);
      var words = low.replace(/[^a-z0-9' -]/g, ' ').split(/\s+/).filter(Boolean);
      if (words.length < 4) return;
      var found = null, how = '';
      // 1) Gerund as subject: first word is V-ing (not an adjective), sentence has a verb after phrase.
      if (GERUND_SUBJ_OK.test(words[0]) && ADJ_ING.indexOf(words[0]) < 0) {
        found = words[0]; how = 'Gerund as subject';
      }
      // 2) Gerund as object of verb: enjoy/like/love ... + V-ing (exclude be + V-ing = continuous)
      if (!found) {
        for (var i = 0; i < words.length - 1; i++) {
          var w = words[i], nx = words[i + 1];
          if (!/ing$/.test(nx) || ADJ_ING.indexOf(nx) >= 0 || NOT_GERUND_ING.indexOf(nx) >= 0) continue;
          if (BE_WORDS.indexOf(w) >= 0) continue; // continuous — not a gerund object
          if (ENJOY_VERBS.indexOf(w) >= 0 && GERUND_VERBS.indexOf(nx) >= 0) { found = nx; how = 'Gerund as object of "' + w + '"'; break; }
          if (['for', 'about', 'before', 'after', 'without', 'by', 'at', 'in', 'on', 'from', 'into', 'of'].indexOf(w) >= 0 && i >= 2 && GERUND_VERBS.indexOf(nx) >= 0) {
            found = nx; how = 'Gerund after preposition "' + w + '"'; break;
          }
        }
      }
      // Present Continuous example to show as excluded (not counted)
      var cont = null;
      for (var j = 0; j < words.length - 1; j++) {
        if (BE_WORDS.indexOf(words[j]) >= 0 && /ing$/.test(words[j + 1]) && ADJ_ING.indexOf(words[j + 1]) < 0) { cont = words[j] + ' ' + words[j + 1]; break; }
      }
      if (found) {
        var key = norm(s);
        if (!valid.some(function (v) { return v.key === key; })) valid.push({ sentence: s, gerund: found, how: how, key: key });
      } else if (cont && excluded.length < 6) {
        excluded.push({ sentence: s, note: '"' + cont + '" is present continuous, not a gerund as subject/object.' });
      }
    });
    return { valid: valid.slice(0, 30), excluded: excluded };
  }

  function vocabPresence(text) {
    var low = norm(text), hit = [];
    ALL_VOCAB.forEach(function (v) {
      var idx = low.indexOf(norm(v.w));
      if (idx >= 0) hit.push({ word: v.w, group: v.group, context: text });
    });
    return hit;
  }

  /* ---------------- per-country checks ---------------- */
  function findSlide(deck, re) {
    return (deck.slides || []).filter(function (sl) { return re.test(sl.title || ''); })[0] || null;
  }
  function sentenceWith(text, re) {
    var ss = sentencesOf(text);
    for (var i = 0; i < ss.length; i++) if (re.test(ss[i])) return ss[i];
    return '';
  }

  function analyzeCountry(S, D, tr, slug, deck) {
    var issues = [];
    function add(module, status, severity, title, detail, current, suggestion, rubric) {
      issues.push({ module: module, status: status, severity: severity, title: title, detail: detail, current: current || '', suggestion: suggestion || '', rubric: rubric || '' });
    }
    var name = D.names[slug] || slug;
    var text = allText(S, D, tr, deck);
    var low = norm(text);
    var gi = findSlide(deck, /at a glance/i) || deck.slides[1];
    var geo = findSlide(deck, /geography/i);
    var fest = findSlide(deck, /festival/i);
    var people = findSlide(deck, /people and culture/i);
    var belief = findSlide(deck, /languages and beliefs/i);
    var food = findSlide(deck, /food/i);
    var econ = findSlide(deck, /economy/i);
    var sourcesSl = findSlide(deck, /sources/i);

    /* General Information */
    var giText = gi ? slideText(S, D, tr, gi) : '';
    var giNeed = [['capital', /capital/i], ['currency', /currency|dollar|ringgit|peso|baht|dong|rupiah|kip|riel|franc|ruble|pound|sterling/i], ['population', /population/i]];
    giNeed.forEach(function (n) {
      if (n[1].test(giText)) add('General Information', PASS, 'info', n[0] + ' present', 'Found in the "' + (gi.title || 'At a glance') + '" slide.', '', '', 'Content');
      else add('General Information', FAIL, 'high', 'Missing: ' + n[0], 'The General Information slide does not mention ' + n[0] + '.', giText.slice(0, 160), 'Add ' + n[0] + ' with a source.', 'Content');
    });
    if (!/flag|colours|colors/i.test(giText) && !/flag/i.test(low)) add('General Information', WARN, 'low', 'Flag colours/meanings not stated', 'The deck uses the flag image but does not state what the colours mean. The spec requires this only where a verified source exists.', '', 'Add colours and meanings only with a credible source; otherwise leave a note.', 'Content');
    if ((deck.slides || []).some(function (sl) { return (sl.objects || []).some(function (o) { return o.t === 'img'; }); }))
      add('General Information', PASS, 'info', 'Flag / images present', 'Slides contain images (flag on cover, photos). Check visually that the flag is the correct country flag.', '', '', 'Content / Product');
    else add('General Information', FAIL, 'high', 'No flag image', 'No image objects in this deck.', '', 'Add the national flag image.', 'Product');

    /* Geography */
    var geoText = geo ? slideText(S, D, tr, geo) : '';
    if (geo && /(km²|km2|square kilometres|km sq)/i.test(geoText)) add('Geography', PASS, 'info', 'Area with unit', 'Area is given with km².', sentenceWith(geoText, /km²|km2|square kilometres/i), '', 'Content');
    else if (geo && /[0-9]/.test(geoText)) add('Geography', WARN, 'medium', 'Area number without clear unit', 'A number is given but no "km²" was found on the Geography slide. It may be on the At a glance slide.', geoText.slice(0, 160), 'Write area with km² on the Geography slide.', 'Content');
    else add('Geography', FAIL, 'high', 'Area missing', 'No area figure on the Geography slide.', geoText.slice(0, 160), 'Add area in km² with year and source.', 'Content');
    if (geo && /(neighbour|neighbor|border|coast|mainland|island|river|mountain|sea)/i.test(geoText)) add('Geography', PASS, 'info', 'Location described', 'Location, neighbours or landform are described.', '', '', 'Content');
    else add('Geography', WARN, 'medium', 'Location thin', 'Geography slide has little location/neighbour detail.', '', 'Name neighbouring countries and say mainland or island.', 'Content');
    if (geo && hasYear(geoText)) add('Geography', PASS, 'info', 'Year given', 'A year is stated for geography figures.', '', '', 'Content');
    else add('Geography', WARN, 'medium', 'No year for area', 'Area figures need a year.', '', 'Add the year next to the number.', 'Content');

    /* Holidays */
    var festText = fest ? slideText(S, D, tr, fest) : '';
    var festLow = norm(festText);
    var festHits = HOLIDAY_WORDS.filter(function (w) { return festLow.indexOf(w) >= 0; });
    var distinctFest = new Set(festHits.map(function (w) { return w.replace(' festival', ''); }));
    if (fest && festHits.length >= 2) add('Holidays', PASS, 'info', 'At least 2 holidays/festivals', 'Found: ' + Array.from(distinctFest).slice(0, 6).join(', ') + '.', '', '', 'Content');
    else add('Holidays', WARN, 'medium', 'Holiday count unclear', distinctFest.size + ' holiday keyword(s) found on the Festivals slide. A human must confirm at least 2 named holidays with meaning and activities.', festText.slice(0, 160), 'Name 2+ holidays with date, meaning and how people celebrate.', 'Content');
    if (fest && /(january|february|march|april|may|june|july|august|september|october|november|december|\d{1,2} (jan|feb|apr|may|jun|jul|aug|sep|oct|nov|dec)|lunar|spring)/i.test(festText)) add('Holidays', PASS, 'info', 'Dates/months given', 'Festival timing is mentioned.', '', '', 'Content');
    else add('Holidays', WARN, 'medium', 'Festival dates missing', 'No clear month/date on the Festivals slide.', '', 'Add when each holiday happens (fixed date or "changes every year").', 'Content');

    /* People */
    var pplText = (people ? slideText(S, D, tr, people) : '') + ' ' + (belief ? slideText(S, D, tr, belief) : '');
    var need = [['population', /population/i], ['nationality/people', /(\bnational|people|ethnic)/i], ['official language', /official language|language/i], ['religion/beliefs', /(buddh|muslim|christian|catholic|hindu|animist|beliefs|religion)/i], ['ethnic groups', /ethnic/i], ['culture/food', /(food|festival|clothes|traditional|music|daily life)/i]];
    need.forEach(function (n) {
      if (n[1].test(pplText + giText)) add('People', PASS, 'info', n[0] + ' present', 'Found in People / Languages slides.', '', '', 'Content');
      else add('People', WARN, 'medium', 'Check: ' + n[0], '"' + n[0] + '" was not found automatically. Confirm by reading the slide; religion must not be presented as 100% if the country is diverse.', '', 'Add or emphasise ' + n[0] + ' where true.', 'Content');
    });
    if (hasYear(pplText + giText)) add('People', PASS, 'info', 'Population year stated', 'A year appears near population figures.', '', '', 'Content');
    else add('People', WARN, 'medium', 'Population year missing', 'Population number needs a year (e.g. "101 million (2024)").', '', 'Add the year and source.', 'Content');

    /* Economy (from 4.html data) */
    var econText = econ ? slideText(S, D, tr, econ) : '';
    if (!econ) add('Economy', FAIL, 'high', 'Economy slide missing', 'No Economy slide in this deck.', '', 'Use the TESTING data (12 slides with Economy).', 'Content');
    else {
      if (numWithUnit(econText) && hasYear(econText)) add('Economy', PASS, 'info', 'Numbers with unit + year', 'Economy slide has numbers with units and a year.', sentenceWith(econText, /%|billion|million|US\$/), '', 'Content');
      else add('Economy', WARN, 'medium', 'Economy numbers incomplete', 'Every figure needs value + unit + year + source.', econText.slice(0, 160), 'Add year and source (World Bank/ONS) next to each figure.', 'Content');
      if (/(World Bank|ONS|IMF|OECD|GDP)/.test(econText)) add('Economy', PASS, 'info', 'Source named on slide', 'A named source (World Bank / ONS / GDP) appears on the Economy slide.', '', '', 'Content');
      else add('Economy', WARN, 'medium', 'Source not named', 'Name the source for economy figures.', '', 'Add "World Bank WDI 2024" or the real source.', 'Content');
      if (/(agriculture|industry|services|export|tourism|factory|manufacturing)/i.test(econText)) add('Economy', PASS, 'info', 'Sectors/exports described', 'Sectors or exports are described.', '', '', 'Content');
      else add('Economy', WARN, 'medium', 'Sectors thin', 'Add agriculture, industry, services or main exports where sourced.', '', 'Add one sourced sector detail.', 'Content');
    }

    /* References */
    var srcs = (deck.sources && deck.sources.length) ? deck.sources : (D.sources || []).filter(function (x) { return x.country === slug; });
    var badUrl = srcs.filter(function (s) { return !/^https:\/\//.test(s.url || ''); });
    if (srcs.length >= 3 && !badUrl.length) add('References', PASS, 'info', srcs.length + ' sources with links', 'Source list has real https links and organisations.', '', '', 'Content');
    else add('References', FAIL, 'high', 'Reference list incomplete', srcs.length + ' source(s); ' + badUrl.length + ' without https link.', '', 'Add named sources with https links (no placeholders).', 'Content');
    var unver = srcs.filter(function (s) { return s.verification && s.verification !== 'verified'; });
    if (unver.length) add('References', WARN, 'medium', unver.length + ' source(s) not marked verified', 'Unverified sources need review before submission.', unver.slice(0, 2).map(function (s) { return s.org || s.id; }).join(', '), 'Verify or replace these sources.', 'Content');
    if (!sourcesSl) add('References', WARN, 'medium', 'No Sources slide', 'Add a References slide at the end.', '', 'Add References slide.', 'Product');

    /* Country Data / runtime data sanity */
    if (deck.slides && deck.slides.length >= 8 && D.names[slug]) add('Country Data', PASS, 'info', 'Deck loads for ' + name, deck.slides.length + ' slides; name and code present (' + (deck.code || '') + ').', '', '', 'Content');
    else add('Country Data', FAIL, 'critical', 'Deck incomplete', 'Slides: ' + (deck.slides || []).length, '', 'Rebuild data from 1.html.', 'Content');
    if (low.indexOf('lorem ipsum') >= 0 || low.indexOf('placeholder') >= 0) add('Country Data', FAIL, 'high', 'Placeholder text found', 'Placeholder/lorem text must not be submitted.', '', 'Replace placeholder text.', 'Content');

    /* Slides */
    var n = deck.slides.length;
    if (n >= 8 && n <= 10) add('Slides', PASS, 'info', 'Slide count in range', n + ' slides (required 8–10).', '', '', 'Product');
    else if (n >= 11 && n <= 13 && econ) add('Slides', WARN, 'low', 'Slide count above 8–10', n + ' slides including Economy. Acceptable only if all required sections remain and the extra slide is Economy.', '', 'Keep required sections; do not add filler slides.', 'Product');
    else add('Slides', WARN, 'medium', 'Slide count off-spec', n + ' slides; required 8–10 (plus Economy if used).', '', 'Aim for 8–10 slides.', 'Product');
    var wordy = 0, noImg = 0, smallFont = 0, noTitle = 0;
    deck.slides.forEach(function (sl, i) {
      var t = slideText(S, D, tr, sl);
      if (wordsOf(t) > 60) wordy++;
      if (!(sl.objects || []).some(function (o) { return o.t === 'img'; })) noImg++;
      var textual = (sl.objects || []).filter(function (o) { return o.t === 'text' && o.size; });
      if (textual.some(function (o) { return o.size < 18; })) smallFont++;
      if (!t.trim()) noTitle++;
      if (!t.trim()) issues.push({ module: 'Slides', status: FAIL, severity: 'medium', title: 'Slide ' + (i + 1) + ' has no text', detail: 'Empty or missing title/content.', current: '', suggestion: 'Add a title and short content.', rubric: 'Product' });
    });
    if (wordy) add('Slides', WARN, 'medium', wordy + ' slide(s) over ~40–60 words', 'Slides should have about 40 words maximum. Worst slides are listed in Slide quality.', '', 'Cut words; move detail to speaker notes.', 'Product');
    if (noImg >= Math.ceil(n / 2)) add('Slides', WARN, 'medium', 'Many slides without image/chart', noImg + '/' + n + ' slides have no image. Required: an image or chart on the cover and key slides.', '', 'Add a correct image/map/chart.', 'Product');
    else add('Slides', PASS, 'info', 'Images present on most slides', (n - noImg) + '/' + n + ' slides have an image.', '', '', 'Product');
    if (smallFont) add('Slides', WARN, 'low', 'Small body text on ' + smallFont + ' slide(s)', 'Atlas body text is small for print (spec asks from 24 pt). Check readability when presenting.', '', 'Increase font size for body text.', 'Product');
    add('Slides', BLOCK, 'info', 'Overflow / distortion not auto-checked', 'This page does not measure pixel overflow inside slides. Open Present mode and check each slide visually.', '', 'Teacher checks in Present mode.', 'Product');

    /* Language: gerund + ASEAN vocab */
    var g = analyzeGerunds(text);
    var custom = (storeGet(slug).customGerunds || []);
    custom.forEach(function (c) {
      var one = analyzeGerunds(c);
      one.valid.forEach(function (v) { if (!g.valid.some(function (x) { return x.key === v.key; })) g.valid.push(v); });
    });
    if (g.valid.length >= 5) add('Gerund', PASS, 'info', 'Gerund sentences: ' + g.valid.length + '/5', 'Valid gerunds as subject/object found (continuous and adjectives excluded).', g.valid.slice(0, 2).map(function (v) { return v.sentence; }).join(' '), '', 'Language');
    else add('Gerund', FAIL, 'high', 'Gerund sentences: ' + g.valid.length + '/5', 'Need at least 5 valid gerund sentences (subject or object). Present continuous does not count.', g.valid.map(function (v) { return v.sentence; }).join(' ') || '(none found)', 'Use examples like "Visiting markets is fun" or "People enjoy celebrating festivals." Or apply a suggestion below.', 'Language');
    g.excluded.forEach(function (e) { add('Gerund', WARN, 'low', 'Not counted (continuous)', e.note, e.sentence, 'Rewrite as a gerund sentence if you need the count.', 'Language'); });

    var vocabHit = vocabPresence(text);
    var aseanHit = vocabHit.filter(function (v) { return v.group === 'asean'; });
    var econHit = vocabHit.filter(function (v) { return v.group === 'economy'; });
    if (aseanHit.length >= 8) add('ASEAN Terms', PASS, 'info', 'ASEAN Vocabulary: ' + aseanHit.length + '/8', 'Distinct ASEAN terms used in the deck text (counted once each).', aseanHit.map(function (v) { return v.word; }).join(', '), '', 'Language');
    else add('ASEAN Terms', WARN, 'medium', 'ASEAN Vocabulary: ' + aseanHit.length + '/8', 'Need at least 8 ASEAN terms used correctly. Found: ' + (aseanHit.map(function (v) { return v.word; }).join(', ') || 'none') + '.', '', 'Use terms such as: capital city, official language, population, Southeast Asia.', 'Language');
    add('Vocabulary', econHit.length >= 6 ? PASS : WARN, econHit.length >= 6 ? 'info' : 'low', 'Economy vocabulary used: ' + econHit.length + '/12', 'Economy terms found in deck text.', econHit.map(function (v) { return v.word; }).join(', '), 'Add economy words where the Economy slide supports them.', 'Language');
    if (wordsOf(text) > 0) add('Grammar', BLOCK, 'info', 'Grammar checked by pattern only', 'Patterns for A2/B1 topics are listed in the Grammar card. Correctness of every sentence needs a teacher.', '', 'Teacher review.', 'Language');

    /* Speaker notes (generated script) */
    var pages = [];
    try { if (window.SeaDeck && SeaDeck.exporter && SeaDeck.exporter.scriptPages) pages = SeaDeck.exporter.scriptPages(slug, deck); } catch (e) {}
    var noteWords = pages.reduce(function (a, p) { return a + wordsOf(p.body) + wordsOf(p.gerund); }, 0);
    var mins = Math.round((noteWords / 130) * 10) / 10;
    if (pages.length) {
      if (mins >= 4 && mins <= 7) add('Speaker Notes', PASS, 'info', 'Script length about ' + mins + ' min (estimate)', noteWords + ' words in the generated script at ~130 wpm. Estimate only — not measured by listening.', '', '', 'Presentation');
      else add('Speaker Notes', WARN, 'medium', 'Script length about ' + mins + ' min (estimate)', noteWords + ' words; target 5–6 minutes plus 2 minutes Q&A. Edit the script before presenting.', '', 'Trim or expand the script to 5–6 minutes.', 'Presentation');
    } else add('Speaker Notes', BLOCK, 'medium', 'Script generator unavailable', 'Export script could not be built here.', '', 'Use Export script DOCX/TXT.', 'Presentation');
    add('Speaker Notes', BLOCK, 'info', 'Real speaking time not measured', 'This page cannot hear the group. A teacher must time the rehearsal.', '', 'Do a timed rehearsal.', 'Presentation');

    /* Pronunciation */
    add('Pronunciation', BLOCK, 'info', 'Self-assessment only', 'The 5 elision words are listed with IPA and a practice checklist. This page cannot verify real pronunciation.', '', 'Teacher or peer listens live.', 'Presentation');

    /* Q&A generated later; module present */
    add('Q&A', PASS, 'info', 'Q&A set generated below', 'Questions are built from this deck text (capital, language, food, economy, festivals). Check answers against the slides.', '', '', 'Presentation');

    /* Exports: built + parsed in testExports(); default NOT TESTED */
    add('PDF Export', NOT, 'info', 'PDF not tested in this run', 'Click "Test exports" — PASS requires a real file built and parsed.', '', 'Run export tests.', 'Product');
    add('DOCX Export', NOT, 'info', 'DOCX not tested in this run', 'Click "Test exports" — PASS requires a real .docx built and parsed.', '', 'Run export tests.', 'Product');
    add('TXT Export', NOT, 'info', 'TXT not tested in this run', 'Click "Test exports" — PASS requires a real .txt built and parsed.', '', 'Run export tests.', 'Product');

    /* Responsive + Accessibility + Runtime */
    var overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    add('Responsive', overflow ? FAIL : PASS, overflow ? 'medium' : 'info', overflow ? 'Horizontal overflow now' : 'No horizontal overflow at this width', document.documentElement.scrollWidth + 'px content in ' + window.innerWidth + 'px viewport. Check 360/390/430/768/1024/1280/1440/1920 manually.', '', 'Fix overflow at the failing width.', 'Product');
    var imgsAll = [];
    deck.slides.forEach(function (sl) { (sl.objects || []).forEach(function (o) { if (o.t === 'img') imgsAll.push(o); }); });
    var noAlt = imgsAll.filter(function (o) { return !o.alt; }).length;
    add('Accessibility', noAlt ? WARN : PASS, 'low', noAlt ? noAlt + ' image(s) without alt text in data' : 'Images have alt text in data', 'Buttons need visible labels; status colours also use words (PASS/WARNING/FAIL), not colour alone.', '', 'Add alt text for screen readers.', 'Product');
    var jsErr = document.documentElement.getAttribute('data-js-error');
    add('Runtime', jsErr ? FAIL : PASS, jsErr ? 'critical' : 'info', jsErr ? 'JavaScript error recorded' : 'No JS error recorded this session', jsErr || 'Studio loaded without a recorded runtime error.', '', jsErr ? 'Open the console and fix the error.' : '', 'Product');

    return { issues: issues, gerunds: g.valid, excluded: g.excluded, vocabHit: vocabHit, aseanHit: aseanHit, econHit: econHit, pages: pages, noteWords: noteWords, mins: mins, counts: { slides: n, wordy: wordy, noImg: noImg, smallFont: smallFont, sources: srcs.length, festHits: festHits.length } };
  }

  function moduleStatus(list, mod) {
    var mine = list.filter(function (i) { return i.module === mod; });
    if (!mine.length) return NOT;
    if (mine.some(function (i) { return i.status === FAIL; })) return FAIL;
    if (mine.some(function (i) { return i.status === BLOCK; }) && !mine.some(function (i) { return i.status === PASS; })) return BLOCK;
    if (mine.some(function (i) { return i.status === WARN; })) return WARN;
    if (mine.some(function (i) { return i.status === NOT; })) return NOT;
    if (mine.some(function (i) { return i.status === PASS; })) return PASS;
    return NOT;
  }
  function countBy(list, mod, st) { return list.filter(function (i) { return i.module === mod && i.status === st; }).length; }

  function rubricEstimate(analysis, slug, deck, teamScore) {
    var iss = analysis.issues, c = analysis.counts;
    function fails(mod) { return countBy(iss, mod, FAIL); }
    function warns(mod) { return countBy(iss, mod, WARN); }
    // Content /3
    var contentChecks = ['General Information', 'Geography', 'Holidays', 'People', 'Economy', 'References'];
    var cPass = 0;
    contentChecks.forEach(function (m) { if (moduleStatus(iss, m) === PASS) cPass++; else if (moduleStatus(iss, m) === WARN) cPass += 0.5; });
    var content = Math.min(3, Math.max(0, Math.round((cPass / 6) * 3 * 10) / 10));
    if (fails('Country Data') || fails('References')) content = Math.min(content, 1.4);
    // Language /2
    var g = analysis.gerunds.length, v = analysis.aseanHit.length;
    var lang = g >= 5 && v >= 8 ? 1.8 : g >= 5 ? 1.6 : g >= 3 ? 1.4 : g >= 1 ? 1.1 : 0.5;
    if (v < 5) lang = Math.min(lang, 1.2);
    // Product /2
    var prod = 2.0;
    if (c.wordy > 3) prod -= 0.3;
    if (c.noImg > c.slides / 2) prod -= 0.3;
    if (fails('Slides')) prod -= 0.4;
    if (c.slides < 8) prod -= 0.4;
    if (c.smallFont > 4) prod -= 0.1;
    prod = Math.max(0, Math.min(2, Math.round(prod * 10) / 10));
    // Presentation /2 — provisional only (no audio)
    var pres = (analysis.mins >= 4 && analysis.mins <= 7) ? 1.3 : 1.0;
    // Cooperation /1 from team rows
    var coop = teamScore;
    var total = Math.round((content + lang + prod + pres + coop) * 10) / 10;
    return [
      { id: 'content', name: '1. Content', max: 3, est: content, reason: cPass.toFixed(1) + '/6 content areas checked OK (General Information, Geography, Holidays, People, Economy, References).' },
      { id: 'language', name: '2. Language', max: 2, est: lang, reason: 'Gerund sentences: ' + g + '/5. ASEAN Vocabulary: ' + v + '/8.' },
      { id: 'product', name: '3. Product', max: 2, est: prod, reason: c.slides + ' slides; ' + c.wordy + ' over-wordy; ' + c.noImg + ' without image; ' + c.smallFont + ' with small text.' },
      { id: 'presentation', name: '4. Presentation (provisional)', max: 2, est: pres, reason: 'Script estimate about ' + analysis.mins + ' minutes. Live delivery, pronunciation and timing must be judged by a teacher — not measured here.' },
      { id: 'cooperation', name: '5. Cooperation', max: 1, est: coop, reason: teamScore > 0 ? 'From the team table below (roles and completion you entered). Website clicks alone are not proof of contribution.' : 'No team table filled yet — enter members to estimate this criterion.' }
    ].concat([{ total: total }]);
  }

  /* ---------------- export test (real file, parsed) ---------------- */
  async function testExports(S, D, slug, deck) {
    var out = { txt: null, docx: null, pdf: null };
    try {
      var X = SeaDeck.exporter;
      var txt = X.scriptText(slug, deck);
      var okTxt = txt && txt.length > 200 && txt.indexOf('Slide 1') >= 0 && txt.indexOf('\uFFFD') < 0;
      out.txt = { status: okTxt ? PASS : FAIL, detail: okTxt ? ('TXT built and parsed: ' + txt.length + ' chars, ' + (txt.match(/Say aloud:/g) || []).length + ' script pages, UTF-8 clean (no replacement chars).') : 'TXT missing or incomplete.' };
      var blob = X.scriptDocx(slug, deck);
      var buf = new Uint8Array(await blob.arrayBuffer());
      var view = new Uint8Array(buf);
      var text = new TextDecoder('utf-8').decode(view);
      var hasZip = buf[0] === 0x50 && buf[1] === 0x4B;
      var hasDoc = text.indexOf('word/document.xml') >= 0;
      // crude but real checks on the produced bytes/text
      var pageBreaks = (text.match(/w:type="page"/g) || []).length;
      var boldRuns = (text.match(/<w:b\/>/g) || []).length;
      var okDocx = hasZip && hasDoc && pageBreaks >= 1 && boldRuns >= 1;
      out.docx = { status: okDocx ? PASS : FAIL, detail: 'DOCX built (' + buf.length + ' bytes). ZIP=' + hasZip + ', word/document.xml=' + hasDoc + ', page breaks=' + pageBreaks + ', bold runs=' + boldRuns + '.' };
      // PDF: generation-ready check (print root), actual print dialog is BLOCKED for automation
      var slides = (deck.slides || []).length;
      out.pdf = { status: WARN, detail: 'Print-ready deck has ' + slides + ' slides. The real PDF is made by the browser print dialog (Export PDF) — open it here and confirm page breaks, fonts and no blank pages. Not auto-PASS.' };
    } catch (e) {
      out.txt = { status: FAIL, detail: 'TXT test error: ' + e.message };
      out.docx = { status: FAIL, detail: 'DOCX test error: ' + e.message };
      out.pdf = { status: FAIL, detail: 'PDF test error: ' + e.message };
    }
    return out;
  }

  /* ---------------- Q&A ---------------- */
  function buildQA(S, D, tr, slug, deck) {
    var text = allText(S, D, tr, deck);
    var cap = sentenceWith(text, /\bcapital\b/i) || 'Check the "At a glance" slide for the capital.';
    var langS = sentenceWith(text, /official language|language/i) || 'Check the Languages slide.';
    var foodS = sentenceWith(text, /traditional food|dish|cuisine/i) || 'Name one food from the Food slide.';
    var econS = sentenceWith(text, /economy|exports|GDP/i) || 'Name one main economic activity from the Economy slide.';
    var festS = sentenceWith(text, /festival|holiday|celebrat/i) || 'Name one festival from the Festivals slide.';
    var popS = sentenceWith(text, /population/i) || 'Find the population number and year on the At a glance slide.';
    function short(s) { s = (s || '').replace(/\s+/g, ' ').trim(); return s.length > 220 ? s.slice(0, 220) + '…' : s; }
    return [
      { q: 'What is the capital city of ' + (D.names[slug] || slug) + '?', vi: 'Thủ đô của nước này là gì?', a: short(cap), words: 'capital city' },
      { q: 'What is the population? When was it counted?', vi: 'Dân số là bao nhiêu? Thống kê năm nào?', a: short(popS), words: 'population, million' },
      { q: 'What language do people speak there?', vi: 'Người dân nói ngôn ngữ gì?', a: short(langS), words: 'official language' },
      { q: 'What is a popular traditional food?', vi: 'Một món ăn truyền thống nổi tiếng là gì?', a: short(foodS), words: 'traditional food, dish' },
      { q: 'What are the main economic activities?', vi: 'Hoạt động kinh tế chính là gì?', a: short(econS), words: 'economy, export, industry, tourism' },
      { q: 'Which festival do people celebrate? When is it?', vi: 'Người dân tổ chức lễ hội nào? Khi nào?', a: short(festS), words: 'cultural festival, celebrate' }
    ];
  }

  /* ---------------- all countries audit ---------------- */
  function auditAll(S, D, tr) {
    var rows = [];
    D.order.forEach(function (slug) {
      var deck = D.decks[slug];
      var a = analyzeCountry(S, D, tr, slug, deck);
      rows.push({ slug: slug, name: D.names[slug], counts: a.counts, mods: ['General Information', 'Geography', 'Holidays', 'People', 'Economy', 'References'].map(function (m) { return moduleStatus(a.issues, m); }) });
    });
    return rows;
  }

  /* ---------------- UI ---------------- */
  var T = { slug: null, analysis: null, exportResults: null, team: [], pron: {}, nowican: {}, learned: [], teacher: {} };
  function badge(st) {
    var label = { pass: 'PASS', warning: 'WARNING', fail: 'FAIL', 'not-tested': 'NOT TESTED', blocked: 'BLOCKED' }[st] || st;
    return '<span class="badge badge--' + st + '">' + label + '</span>';
  }
  function issueHtml(i) {
    return '<div class="issue issue--' + i.status + '"><b>' + esc(i.title) + ' ' + badge(i.status) + '</b>' +
      '<p>' + esc(i.detail) + '</p>' +
      (i.current ? '<p><strong>Current:</strong> ' + esc(i.current) + '</p>' : '') +
      (i.suggestion ? '<p><strong>Suggestion:</strong> ' + esc(i.suggestion) + '</p>' : '') +
      (i.rubric ? '<p><strong>Rubric:</strong> ' + esc(i.rubric) + '</p>' : '') + '</div>';
  }

  function teamScoreCalc(team) {
    if (!team.length) return 0;
    var ok = team.filter(function (m) { return m.name && m.section && (m.research || m.slides || m.speaking); }).length;
    var done = team.filter(function (m) { return m.status === 'done'; }).length;
    var ratio = (ok / team.length + done / team.length) / 2;
    if (team.length >= 3 && ratio >= 0.9) return 0.9;
    if (team.length >= 2 && ratio >= 0.7) return 0.7;
    if (ratio >= 0.4) return 0.5;
    return 0.3;
  }

  function renderAll() {
    if (!window.SeaDeck || !SeaDeck.state) return;
    var S = SeaDeck.state, D = SeaDeck.data, tr = SeaDeck.tr;
    var slug = S.slug, deck = S.deck;
    var saved = storeGet(slug);
    T.team = saved.team || []; T.pron = saved.pron || {}; T.nowican = saved.nowican || {}; T.learned = saved.learned || []; T.teacher = saved.teacher || {};
    var analysis = analyzeCountry(S, D, tr, slug, deck);
    T.analysis = analysis; T.slug = slug;
    var title = $('testing-title');
    if (title) title.textContent = 'Quality checks — ' + (D.names[slug] || slug) + ' (TESTING)';
    var sub = $('testing-sub');
    if (sub) sub.textContent = 'Checked ' + new Date().toLocaleString() + '. PASS only when the data is really there. WARNING = usable, needs review. FAIL = missing/wrong. BLOCKED = cannot be checked on this page.';

    // Dashboard modules
    var list = analysis.issues.slice();
    if (T.exportResults) {
      // replace the three NOT TESTED export issues with real results
      list = list.filter(function (i) { return ['PDF Export', 'DOCX Export', 'TXT Export'].indexOf(i.module) < 0; });
      list.push({ module: 'PDF Export', status: T.exportResults.pdf.status, severity: 'info', title: 'PDF export check', detail: T.exportResults.pdf.detail, current: '', suggestion: '', rubric: 'Product' });
      list.push({ module: 'DOCX Export', status: T.exportResults.docx.status, severity: 'info', title: 'DOCX export check', detail: T.exportResults.docx.detail, current: '', suggestion: '', rubric: 'Product' });
      list.push({ module: 'TXT Export', status: T.exportResults.txt.status, severity: 'info', title: 'TXT export check', detail: T.exportResults.txt.detail, current: '', suggestion: '', rubric: 'Product' });
    }
    T.allIssues = list;
    var dm = $('dash-modules');
    if (dm) {
      dm.innerHTML = MODULES.map(function (m) {
        var st = moduleStatus(list, m);
        return '<button type="button" class="modrow" data-mod="' + esc(m) + '"><span class="modname">' + esc(m) + '</span><span class="modcounts">P ' + countBy(list, m, PASS) + ' · W ' + countBy(list, m, WARN) + ' · F ' + countBy(list, m, FAIL) + ' · NT ' + countBy(list, m, NOT) + ' · B ' + countBy(list, m, BLOCK) + '</span>' + badge(st) + '</button>';
      }).join('');
      dm.querySelectorAll('.modrow').forEach(function (b) {
        b.addEventListener('click', function () {
          var m = b.getAttribute('data-mod');
          var mine = list.filter(function (i) { return i.module === m; });
          $('dash-detail').innerHTML = '<h4>' + esc(m) + '</h4>' + (mine.length ? mine.map(issueHtml).join('') : '<p>No checks recorded.</p>');
        });
      });
    }

    // Rubric
    var ts = teamScoreCalc(T.team);
    var rub = rubricEstimate(analysis, slug, deck, ts);
    var total = rub[rub.length - 1].total;
    var rh = $('rubric-head');
    if (rh) rh.innerHTML = 'System estimate: <span class="countbig">' + total.toFixed(1) + ' / 10</span> <span class="testcard__note">Teacher can adjust below; the estimate stays visible.</span>';
    var rc = $('rubric-criteria');
    if (rc) {
      rc.innerHTML = rub.slice(0, 5).map(function (c) {
        var t = (T.teacher && T.teacher[c.id]) || {};
        return '<div class="rubric-crit"><h4>' + esc(c.name) + ' — system ' + c.est.toFixed(1) + '/' + c.max + '</h4>' +
          '<p class="level">' + esc(c.reason) + '</p>' +
          '<label>Teacher score (0–' + c.max + ')<input type="number" min="0" max="' + c.max + '" step="0.1" data-teacher-score="' + c.id + '" value="' + esc(t.score == null ? '' : t.score) + '" placeholder="leave blank to keep estimate"></label>' +
          '<label>Teacher note<textarea rows="2" data-teacher-note="' + c.id + '" placeholder="Why this score?">' + esc(t.note || '') + '</textarea></label></div>';
      }).join('');
      rc.querySelectorAll('[data-teacher-score],[data-teacher-note]').forEach(function (inp) {
        inp.addEventListener('change', function () {
          var id = inp.getAttribute('data-teacher-score') || inp.getAttribute('data-teacher-note');
          var sv = storeGet(slug); sv.teacher = sv.teacher || {};
          sv.teacher[id] = sv.teacher[id] || {};
          if (inp.getAttribute('data-teacher-score')) sv.teacher[id].score = inp.value === '' ? null : Number(inp.value);
          else sv.teacher[id].note = inp.value;
          storeSet(slug, sv);
        });
      });
    }

    // Language counts
    var lc = $('lang-counts');
    if (lc) lc.innerHTML = '<p><span class="countbig">Gerund sentences: ' + analysis.gerunds.length + '/5</span></p><p><span class="countbig">ASEAN Vocabulary: ' + analysis.aseanHit.length + '/8</span></p><p>Economy vocabulary used: ' + analysis.econHit.length + '/12</p>';
    var gl = $('gerund-list');
    if (gl) {
      var html = '<h4>Valid gerund sentences found</h4>';
      html += analysis.gerunds.length ? '<ul>' + analysis.gerunds.map(function (v) { return '<li><b>' + esc(v.sentence) + '</b> <span class="modcounts">(' + esc(v.how) + ')</span></li>'; }).join('') + '</ul>' : '<p>No valid gerund sentence found yet. Continuous sentences like "People are celebrating…" do not count.</p>';
      if (analysis.excluded.length) html += '<h4>Not counted</h4><ul>' + analysis.excluded.map(function (e) { return '<li>' + esc(e.sentence) + ' <span class="modcounts">— ' + esc(e.note) + '</span></li>'; }).join('') + '</ul>';
      html += '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="gerund-apply" type="button">Apply suggestion sentence</button><button class="btn" id="gerund-manual" type="button">Add my own sentence</button></div><p class="testcard__note">Apply adds a correct gerund sentence to this deck check (saved in this browser). Edit manually writes your sentence in the prompt below. Nothing is changed silently.</p>';
      gl.innerHTML = html;
      var ap = $('gerund-apply'); if (ap) ap.addEventListener('click', function () {
        var pool = ['Visiting local markets is fun for visitors.', 'People enjoy celebrating traditional festivals together.', 'Learning about ASEAN history is interesting for students.', 'Eating local food helps visitors understand a culture.', 'Travelling by train is comfortable and relaxing.', 'Speaking with local people is a good way to learn.'];
        var next = pool.filter(function (s) { return analysis.gerunds.every(function (v) { return norm(v.sentence) !== norm(s); }); })[0] || pool[0];
        var sv = storeGet(slug); sv.customGerunds = (sv.customGerunds || []).concat([next]); storeSet(slug, sv);
        if (window.SeaDeck && SeaDeck.toast) SeaDeck.toast('Suggestion added to the check: ' + next);
        renderAll();
      });
      var mn = $('gerund-manual'); if (mn) mn.addEventListener('click', function () {
        var s = window.prompt('Type one gerund sentence (as subject or object):');
        if (!s) return;
        var sv = storeGet(slug); sv.customGerunds = (sv.customGerunds || []).concat([s.trim()]); storeSet(slug, sv);
        renderAll();
      });
    }
    var vl = $('vocab-list');
    if (vl) vl.innerHTML = '<h4>ASEAN terms found</h4><p>' + (analysis.aseanHit.map(function (v) { return esc(v.word); }).join(', ') || 'none yet') + '</p>';

    // Slides quality
    var si = $('slide-issues');
    if (si) {
      var rows = deck.slides.map(function (sl, i) {
        var t = slideText(S, D, tr, sl);
        var w = wordsOf(t);
        var imgs = (sl.objects || []).filter(function (o) { return o.t === 'img'; }).length;
        var min = 999; (sl.objects || []).forEach(function (o) { if (o.t === 'text' && o.size && o.size < min) min = o.size; });
        var sev = w > 60 || !t.trim() ? FAIL : (w > 40 || !imgs || min < 18) ? WARN : PASS;
        return '<p><strong>Slide ' + (i + 1) + ':</strong> ' + esc(sl.title || '(no title)') + ' — ' + w + ' words, ' + imgs + ' image(s), smallest text ' + (min === 999 ? '—' : min + 'px') + ' ' + badge(sev) + '</p>';
      }).join('');
      si.innerHTML = rows + '<p class="testcard__note">Required: about 40 words maximum per slide, font from 24 pt. The atlas body text is smaller, so most slides show WARNING here. Overflow inside the slide must be checked in Present mode (BLOCKED above).</p>';
    }

    // Speaker notes
    var ni = $('notes-info');
    if (ni) ni.innerHTML = '<p>Generated script pages: <b>' + analysis.pages.length + '</b></p><p>Script words: <b>' + analysis.noteWords + '</b> · estimated time <b>' + analysis.mins + ' minutes</b> at ~130 words/minute.</p><p>Target: 5–6 minutes speaking + 2 minutes Q&amp;A. This is an estimate from word count, not a measured rehearsal. ' + badge(analysis.mins >= 4 && analysis.mins <= 7 ? PASS : WARN) + '</p>' + analysis.pages.map(function (p) { return '<p><strong>Slide ' + p.index + ':</strong> ' + esc(p.title) + ' — ' + wordsOf(p.body) + ' words</p>'; }).join('');

    // Q&A
    var qa = $('qa-list');
    if (qa) {
      var qs = buildQA(S, D, tr, slug, deck);
      qa.innerHTML = qs.map(function (x, i) {
        return '<div class="qa-item"><b>Q' + (i + 1) + '. ' + esc(x.q) + '</b><p><em>' + esc(x.vi) + '</em></p><p><strong>Answer:</strong> ' + esc(x.a) + '</p><p class="modcounts">Support words: ' + esc(x.words) + '</p><button class="btn" type="button" data-qa-reveal="' + i + '">Show answer</button><div id="qa-a-' + i + '" hidden>' + esc(x.a) + '</div></div>';
      }).join('');
      qa.querySelectorAll('[data-qa-reveal]').forEach(function (b) { b.addEventListener('click', function () { $('qa-a-' + b.getAttribute('data-qa-reveal')).hidden = false; }); });
    }

    renderTeam(slug, deck);
    renderNowICan(slug);
    renderVocab(slug);
    renderGrammar(analysis);
    renderPron(slug);
    renderExports();
    renderAllTable();
  }

  function saveTesting(extra) {
    var slug = T.slug; if (!slug) return;
    var sv = storeGet(slug);
    Object.assign(sv, extra || {});
    storeSet(slug, sv);
  }

  function renderTeam(slug, deck) {
    var wrap = $('team-rows'); if (!wrap) return;
    var team = T.team || [];
    wrap.innerHTML = team.map(function (m, i) {
      return '<div class="team-row">' +
        '<div><label>Member name<input data-team="' + i + '" data-f="name" value="' + esc(m.name || '') + '" placeholder="Name"></label></div>' +
        '<div><label>Assigned section<input data-team="' + i + '" data-f="section" value="' + esc(m.section || '') + '" placeholder="e.g. Geography"></label></div>' +
        '<div><label>Research<input data-team="' + i + '" data-f="research" value="' + esc(m.research || '') + '" placeholder="sources found"></label></div>' +
        '<div><label>Slides<input data-team="' + i + '" data-f="slides" value="' + esc(m.slides || '') + '" placeholder="slides made"></label></div>' +
        '<div><label>Speaking<input data-team="' + i + '" data-f="speaking" value="' + esc(m.speaking || '') + '" placeholder="slides spoken"></label></div>' +
        '<div><label>Draft<select data-team="' + i + '" data-f="draft"><option value="">—</option><option value="draft">Draft done</option><option value="none">No draft</option></select></label></div>' +
        '<div><label>Status<select data-team="' + i + '" data-f="status"><option value="">—</option><option value="done">Complete</option><option value="part">Partly done</option><option value="not">Not done</option></select></label></div>' +
        '</div>';
    }).join('') || '<p class="testcard__note">No members yet. Add each member and one clear job. The Cooperation estimate uses only what you type here.</p>';
    wrap.querySelectorAll('[data-team]').forEach(function (inp) {
      var i = Number(inp.getAttribute('data-team')), f = inp.getAttribute('data-f');
      if (inp.tagName === 'SELECT') { var cur = (T.team[i] || {})[f] || ''; Array.prototype.forEach.call(inp.options, function (o) { if (o.value === cur) o.selected = true; }); }
      inp.addEventListener('change', function () {
        T.team[i] = T.team[i] || {}; T.team[i][f] = inp.value;
        saveTesting({ team: T.team });
        var sc = $('team-score'); if (sc) sc.innerHTML = '<p>Cooperation estimate: <b>' + teamScoreCalc(T.team).toFixed(1) + ' / 1</b></p>';
        renderAllRubricOnly();
      });
    });
    var sc = $('team-score'); if (sc) sc.innerHTML = '<p>Cooperation estimate: <b>' + teamScoreCalc(T.team).toFixed(1) + ' / 1</b> ' + (team.length ? '' : badge(NOT)) + '</p>';
  }
  function renderAllRubricOnly() { /* rubric updates on next renderAll to avoid rebuilding the row being edited */ }

  function renderNowICan(slug) {
    var w = $('nowican-list'); if (!w) return;
    w.innerHTML = NOWICAN.map(function (t, i) {
      var cur = (T.nowican || {})[i] || '';
      return '<div class="nowican-row"><span>' + (i + 1) + '. ' + esc(t) + '</span><span>' +
        [['1', '✓ Cần luyện thêm'], ['2', '✓✓ Khá tốt'], ['3', '✓✓✓ Rất tự tin']].map(function (o) {
          return '<button class="btn" type="button" data-nic="' + i + '" data-v="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '">' + esc(o[1]) + '</button> ';
        }).join('') + '</span></div>';
    }).join('');
    w.querySelectorAll('[data-nic]').forEach(function (b) {
      b.addEventListener('click', function () {
        T.nowican = T.nowican || {}; T.nowican[b.getAttribute('data-nic')] = b.getAttribute('data-v');
        saveTesting({ nowican: T.nowican }); renderNowICan(slug);
      });
    });
  }

  function renderVocab(slug) {
    var q = norm(($('vocab-search') || {}).value || '');
    var grp = ($('vocab-filter') || {}).value || '';
    var tb = document.querySelector('#vocab-table tbody'); if (!tb) return;
    var learned = T.learned || [];
    var rows = ALL_VOCAB.filter(function (v) {
      return (!grp || v.group === grp) && (!q || norm(v.w + ' ' + v.vi).indexOf(q) >= 0);
    });
    tb.innerHTML = rows.map(function (v) {
      var isL = learned.indexOf(v.w) >= 0;
      return '<tr><td><b>' + esc(v.w) + '</b><br><span class="modcounts">A2–B1</span></td><td>' + esc(v.ipa) + '</td><td>' + esc(v.pos) + '</td><td>' + esc(v.vi) + '</td><td>' + esc(v.ex) + '</td><td>' + esc(v.group) + '</td><td><button class="btn" type="button" data-learn="' + esc(v.w) + '" aria-pressed="' + isL + '">' + (isL ? 'Learned ✓' : 'Mark learned') + '</button></td></tr>';
    }).join('') || '<tr><td colspan="7">No words match.</td></tr>';
    tb.querySelectorAll('[data-learn]').forEach(function (b) {
      b.addEventListener('click', function () {
        var w = b.getAttribute('data-learn'); var arr = T.learned || [];
        var ix = arr.indexOf(w); if (ix >= 0) arr.splice(ix, 1); else arr.push(w);
        T.learned = arr; saveTesting({ learned: arr }); renderVocab(slug);
      });
    });
    var cov = $('vocab-coverage');
    if (cov) {
      var aseanLearned = learned.filter(function (w) { return ASEAN_VOCAB.some(function (v) { return v.w === w; }); }).length;
      var a = T.analysis || { aseanHit: [] };
      cov.innerHTML = '<p>Vocabulary coverage: ASEAN terms used in deck <b>' + a.aseanHit.length + '/8</b> (need 8). Words marked learned: <b>' + learned.length + '/' + ALL_VOCAB.length + '</b> (ASEAN learned ' + aseanLearned + '/12). Duplicates are counted once.</p>';
    }
  }

  function renderGrammar(analysis) {
    var w = $('grammar-list'); if (!w) return;
    var text = '';
    try { text = allText(SeaDeck.state, SeaDeck.data, SeaDeck.tr, SeaDeck.state.deck); } catch (e) {}
    w.innerHTML = GRAMMAR.map(function (g) {
      var present = g[7].test(text);
      var st = present ? PASS : 'unable';
      var label = present ? 'Pattern found — check the sentence' : 'Unable to Determine';
      return '<div class="gram-item"><b>' + esc(g[0]) + '</b> ' + badge(present ? PASS : WARN) + ' <span class="modcounts">' + esc(label) + '</span>' +
        '<p><strong>Form:</strong> ' + esc(g[1]) + '</p><p>' + esc(g[2]) + '</p>' +
        '<p><strong>Example:</strong> ' + esc(g[3]) + ' <em>(' + esc(g[4]) + ')</em></p>' +
        '<p class="modcounts"><strong>Common error:</strong> ' + esc(g[5]) + ' · <strong>In this presentation:</strong> ' + esc(g[6]) + '</p></div>';
    }).join('') + '<p class="testcard__note">A pattern found does not prove every sentence is correct. A topic not found is "Unable to Determine", not an error.</p>';
  }

  function renderPron(slug) {
    var w = $('pron-list'); if (!w) return;
    w.innerHTML = '<div class="pron-grid">' + PRON.map(function (p) {
      var cur = (T.pron || {})[p.w] || 'not';
      return '<div class="pron-item"><h4>' + esc(p.w) + ' <span class="modcounts">' + esc(p.ipa) + '</span></h4>' +
        '<p>Stress: ' + esc(p.stress) + ' · ' + p.syl + ' syllables</p>' +
        '<p>' + esc(p.natural) + '</p><p><em>' + esc(p.vi) + '</em></p>' +
        '<p class="modcounts"><strong>Common error:</strong> ' + esc(p.err) + '</p>' +
        '<p><strong>Practise:</strong> "' + esc(p.sent) + '"</p>' +
        '<label>Self-assessment<select data-pron="' + esc(p.w) + '">' +
        [['not', 'Not practiced'], ['practicing', 'Practicing'], ['practiced', 'Practiced'], ['confident', 'Confident (self-check)']].map(function (o) { return '<option value="' + o[0] + '"' + (cur === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
        '</select></label></div>';
    }).join('') + '</div>';
    w.querySelectorAll('[data-pron]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        T.pron = T.pron || {}; T.pron[sel.getAttribute('data-pron')] = sel.value;
        saveTesting({ pron: T.pron });
      });
    });
  }

  function renderExports() {
    var w = $('export-info'); if (!w) return;
    if (!T.exportResults) { w.innerHTML = '<p>' + badge(NOT) + ' Exports have not been tested in this session. Click "Test exports" to build real TXT and DOCX files and parse them here.</p><p style="margin-top:8px"><button class="btn btn--primary" id="run-export-test" type="button">Test exports now</button></p>'; wireExportBtn(); return; }
    w.innerHTML = ['txt', 'docx', 'pdf'].map(function (k) {
      var r = T.exportResults[k];
      return '<div class="issue issue--' + r.status + '"><b>' + k.toUpperCase() + ' ' + badge(r.status) + '</b><p>' + esc(r.detail) + '</p></div>';
    }).join('') + '<p style="margin-top:8px"><button class="btn" id="run-export-test" type="button">Test exports again</button></p>';
    wireExportBtn();
  }
  function wireExportBtn() {
    var b = $('run-export-test'); if (!b) return;
    b.addEventListener('click', async function () {
      b.disabled = true; b.textContent = 'Building files…';
      try {
        T.exportResults = await testExports(SeaDeck.state, SeaDeck.data, SeaDeck.state.slug, SeaDeck.state.deck);
      } catch (e) { T.exportResults = null; }
      renderAll();
    });
  }

  function renderAllTable() {
    var w = $('allcountries-info'), tb = document.querySelector('#all-table tbody');
    if (!w || !tb) return;
    var rows = auditAll(SeaDeck.state, SeaDeck.data, SeaDeck.tr);
    var incomplete = rows.filter(function (r) { return r.mods.some(function (m) { return m === FAIL; }); });
    w.innerHTML = '<p>All 14 countries checked from the same data as 1.html. ' + (incomplete.length ? '<b>' + incomplete.length + ' country(ies) have a FAIL section:</b> ' + incomplete.map(function (r) { return esc(r.name); }).join(', ') + ' — click a module above for detail on the current country.' : 'No FAIL section found in this audit; WARNING items still need teacher review.') + '</p>';
    tb.innerHTML = rows.map(function (r) {
      return '<tr><td><b>' + esc(r.name) + '</b></td><td>' + r.counts.slides + '</td>' + r.mods.map(function (m) { return '<td>' + badge(m) + '</td>'; }).join('') + '<td>' + r.counts.sources + '</td></tr>';
    }).join('');
    T.auditRows = rows;
  }

  function reportText() {
    var S = SeaDeck.state, D = SeaDeck.data;
    var lines = [];
    lines.push('THE COLOURS OF ASEAN — TESTING REPORT');
    lines.push('Country: ' + (D.names[S.slug] || S.slug) + ' · Version: TESTING (5.html)');
    lines.push('Generated: ' + new Date().toISOString());
    lines.push('');
    (T.allIssues || []).forEach(function (i) {
      lines.push('[' + i.status.toUpperCase() + '] ' + i.module + ' — ' + i.title);
      lines.push('  ' + i.detail);
      if (i.current) lines.push('  Current: ' + i.current);
      if (i.suggestion) lines.push('  Suggestion: ' + i.suggestion);
    });
    lines.push('');
    lines.push('ALL 14 COUNTRIES');
    (T.auditRows || []).forEach(function (r) { lines.push('- ' + r.name + ': ' + r.mods.join(', ') + ' · sources ' + r.counts.sources); });
    return lines.join('\n');
  }

  function init() {
    if (!$('testing')) return;
    var rb = $('run-tests');
    if (rb) rb.addEventListener('click', async function () {
      rb.disabled = true; rb.textContent = 'Running…';
      try { T.exportResults = await testExports(SeaDeck.state, SeaDeck.data, SeaDeck.state.slug, SeaDeck.state.deck); } catch (e) {}
      renderAll();
      rb.disabled = false; rb.textContent = 'Run all tests';
    });
    var eb = $('export-report');
    if (eb) eb.addEventListener('click', function () {
      var blob = new Blob([reportText()], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'sea-atlas-' + SeaDeck.state.slug + '-testing-report.txt';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    });
    var ta = $('team-add');
    if (ta) ta.addEventListener('click', function () {
      T.team = (T.team || []).concat([{ name: '', section: '', research: '', slides: '', speaking: '', draft: '', status: '' }]);
      saveTesting({ team: T.team }); renderAll();
    });
    var vs = $('vocab-search'), vf = $('vocab-filter');
    if (vs) vs.addEventListener('input', function () { renderVocab(T.slug); });
    if (vf) vf.addEventListener('change', function () { renderVocab(T.slug); });
    // initial render without export test (exports stay NOT TESTED until run)
    if (window.SeaDeck && SeaDeck.state) renderAll();
    setInterval(function () {
      if (window.SeaDeck && SeaDeck.state && SeaDeck.state.slug !== T.slug) { T.exportResults = null; renderAll(); }
    }, 700);
  }

  window.SeaTest = { analyzeCountry: analyzeCountry, analyzeGerunds: analyzeGerunds, testExports: testExports, auditAll: auditAll, renderAll: renderAll };
  // expose for node-based verification of the pure logic
  document.addEventListener('DOMContentLoaded', init);
})();
