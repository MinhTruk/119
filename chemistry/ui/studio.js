/* Chemistry Studio UI. Language strings for dynamic content use window.I18N via data-i18n keys where static;
   dynamic labels read from a small per-language table keyed by the current sea-atlas-lang value. */
(function(){
"use strict";
var E=window.ChemEngine;
var CHEM=window.CHEM;
function lang(){ try{ return localStorage.getItem("sea-atlas-lang")||"vi"; }catch(e){ return "vi"; } }
var _counts=null;
function chemCounts(){
  if(_counts) return _counts;
  var noRx=0;
  (CHEM.reactions||[]).forEach(function(r){ if(r.noReaction) noRx++; });
  _counts={E:CHEM.elements.length,C:CHEM.compounds.length,R:CHEM.reactions.length,N:noRx,B:CHEM.reactions.length-noRx};
  return _counts;
}
function fillCounts(s){
  if(s.indexOf("{")<0) return s;
  var c=chemCounts();
  return s.replace(/\{E\}/g,c.E).replace(/\{C\}/g,c.C).replace(/\{R\}/g,c.R).replace(/\{N\}/g,c.N).replace(/\{B\}/g,c.B);
}
function tr(key){
  var d=DICT[lang()]||DICT.en;
  return fillCounts(d[key]||DICT.en[key]||DICT.vi[key]||key);
}
var DICT={
vi:{
  "Metals":"Kim loại","Non-metals":"Phi kim","Metalloids":"Á kim","Noble gases":"Khí hiếm","f-block":"Khối f",
  "mol":"mol","reactants":"Chất tham gia","products":"Sản phẩm","coefficient row":"Dòng hệ số","given row":"Số mol đề bài",
  "clear":"Xoá","reset":"Đặt lại","limiting reagent":"Chất giới hạn","excess":"Chất dư","theoretical product":"Sản phẩm lý thuyết",
  "oxidised":"bị oxi hoá","reduced":"bị khử","unchanged":"không đổi","oxidising agent":"chất oxi hoá","reducing agent":"chất khử",
  "electron balance":"Cân bằng electron: tổng e nhường = tổng e nhận.","electron imbalance":"Tổng e nhường ≠ tổng e nhận.",
  "not redox":"Phản ứng này không làm thay đổi số oxi hoá của nguyên tố nào.",
  "cannot determine":"Chưa đủ dữ liệu để xác định chắc chắn số oxi hóa trong trường hợp này.",
  "precipitate":"Kết tủa","gas evolved":"Khí thoát ra","state assumed":"Trạng thái suy đoán","unknown element":"Ký hiệu nguyên tố không hợp lệ",
  "balanced":"Đã cân bằng và đã kiểm tra bảo toàn nguyên tử và điện tích.","reaction type":"Loại phản ứng",
  "mass (g)":"Khối lượng (g)","amount (mol)":"Số mol (mol)","gas volume (L)":"Thể tích khí (L)",
  "element":"Nguyên tố","compound":"Hợp chất","reaction":"Phản ứng","no results":"Không tìm thấy trong dữ liệu đã kiểm chứng. Thử tìm trên PubChem hoặc Wikipedia (liên kết bên dưới hồ sơ chất), trang này không tự tạo dữ liệu thiếu.",
  "use in studio":"Dùng trong Reaction Studio","atomic number":"Số hiệu nguyên tử","relative atomic mass":"Nguyên tử khối tương đối",
  "electron config":"Cấu hình electron","electron shells":"Phân bố electron theo lớp","group":"Nhóm","period":"Chu kỳ","block":"Khối",
  "pauling electronegativity":"Độ âm điện Pauling","common oxidation states":"Số oxi hóa phổ biến","state at STP":"Trạng thái ở điều kiện chuẩn",
  "category":"Phân loại","protons":"Proton","even if unknown":"Không xác định được","molar mass":"Khối lượng mol (g/mol)",
  "composition":"Thành phần","atom ratio":"Tỉ lệ nguyên tử","solubility":"Tính tan","colour":"Màu sắc","formula":"Công thức",
    "name (VI)":"Tên tiếng Việt","name (EN)":"Tên tiếng Anh","name (FR)":"Tên tiếng Pháp","name (RU)":"Tên tiếng Nga","type":"Loại","typical reactions":"Phản ứng tiêu biểu trong thư viện",
  "viewer note":"Mô hình hạt minh họa: số hạt hiển thị được rút gọn, không phải tỉ lệ vi mô thật.",
  "badge precipitate in solution":"(ở dạng kết tủa trong dung dịch)","phase note":"Trạng thái suy ra từ dữ liệu chất và ngữ cảnh dung dịch; khi bạn ghi rõ (s)/(l)/(g)/(aq), hệ thống dùng đúng trạng thái bạn ghi.",
  "net ionic":"Phương trình ion rút gọn","no net ionic":"Không áp dụng: phản ứng không có ion rút gọn rõ ràng trong dữ liệu.",
  "conditions":"Điều kiện phản ứng","phenomenon":"Hiện tượng","source note":"Dữ liệu nguyên tử từ bộ dữ liệu mendeleev (theo IUPAC/RSC); hợp chất và phản ứng đối chiếu Wikipedia và PubChem khi có thể. Phạm vi: {E} nguyên tố, {C} hợp chất, {R} phản ứng THPT chọn lọc (gồm {N} trường hợp không xảy ra).",
  "open pubchem":"Tra trên PubChem","open wikipedia vi":"Wikipedia tiếng Việt","open wikipedia en":"Wikipedia tiếng Anh",
  "scope compounds":"Phạm vi hợp chất: {C} chất vô cơ và hữu cơ cơ bản đã kiểm chứng (oxit, axit, bazơ, muối, chất hữu cơ THPT). Chưa bao phủ toàn bộ hợp chất đã biết.",
  "scope reactions":"Phạm vi phản ứng: {R} mục đã kiểm chứng, gồm {B} phản ứng cân bằng được và {N} trường hợp không xảy ra. Dùng Reaction Studio để cân bằng các phương trình khác.",
  "no reaction":"Phản ứng không xảy ra.","no reaction short":"không xảy ra",
  "stepwise":"Giải thích từng bước","only result":"Chỉ kết quả","ion spectator tip":"Ion khán giả bị loại khỏi phương trình rút gọn.",
  "valence electrons":"e⁻ hoá trị","valence note ei":"Electron hoá trị từ cấu hình lớp ngoài cùng của nguyên tử trung hoà.",
  "results found":"kết quả",
  "all conditions":"Mọi điều kiện","heated / burned":"Đun nóng / đốt","room temperature":"Nhiệt độ thường","dilute acid":"Axit loãng","concentrated acid":"Axit đặc","cold concentrated acid (passivation)":"Axit đặc nguội (thụ động)","no reaction":"Không xảy ra","passivated (conditional)":"Có điều kiện (thụ động)","caution gas vs evaporation":"Khí thoát ra do phản ứng hoá học này, không phải sự bay hơi của dung môi. Trang không đánh dấu bay hơi khi không có dữ liệu hay điều kiện vật lý tương ứng.",
  "physical properties":"Tính chất vật lí","chemical properties":"Tính chất hoá học","element type":"Đơn chất","compound type":"Hợp chất","density note":"Khối lượng riêng và điểm nóng chảy/ sôi: xem Wikipedia/PubChem ở liên kết dưới đây (trang này không ghi số chưa kiểm chứng).","use in lab":"Ứng dụng thường gặp","state label":"Trạng thái ở điều kiện thường","click a cell":"Bấm vào một ô nguyên tố để xem chi tiết."
},
en:{
  "Metals":"Metals","Non-metals":"Non-metals","Metalloids":"Metalloids","Noble gases":"Noble gases","f-block":"f-block",
  "mol":"mol","reactants":"Reactants","products":"Products","coefficient row":"Coefficient row","given row":"Given amounts",
  "clear":"Clear","reset":"Reset","limiting reagent":"Limiting reagent","excess":"Excess","theoretical product":"Theoretical product",
  "oxidised":"oxidised","reduced":"reduced","unchanged":"unchanged","oxidising agent":"oxidising agent","reducing agent":"reducing agent",
  "electron balance":"Electron balance: electrons lost = electrons gained.","electron imbalance":"Electrons lost ≠ electrons gained.",
  "not redox":"No element changes oxidation number in this reaction.",
  "cannot determine":"Not enough data to determine oxidation numbers with certainty here.",
  "precipitate":"Precipitate","gas evolved":"Gas evolved","state assumed":"Inferred state","unknown element":"Invalid element symbol",
  "balanced":"Balanced. Atom and charge conservation verified.","reaction type":"Reaction type",
  "mass (g)":"Mass (g)","amount (mol)":"Amount (mol)","gas volume (L)":"Gas volume (L)",
  "element":"Element","compound":"Compound","reaction":"Reaction","no results":"Not found in the verified dataset. Try PubChem or Wikipedia (links in the substance panel); this page does not invent missing data.",
  "use in studio":"Use in Reaction Studio","atomic number":"Atomic number","relative atomic mass":"Relative atomic mass",
  "electron config":"Electron configuration","electron shells":"Electrons per shell","group":"Group","period":"Period","block":"Block",
  "pauling electronegativity":"Pauling electronegativity","common oxidation states":"Common oxidation states","state at STP":"State at standard conditions",
  "category":"Category","protons":"Protons","even if unknown":"Not determined","molar mass":"Molar mass (g/mol)",
  "composition":"Composition","atom ratio":"Atom ratio","solubility":"Solubility","colour":"Colour","formula":"Formula",
    "name (VI)":"Vietnamese name","name (EN)":"English name","name (FR)":"French name","name (RU)":"Russian name","type":"Type","typical reactions":"Typical reactions in the library",
  "viewer note":"Illustrative particle model: displayed particle counts are reduced and are not a literal microscopic ratio.",
  "badge precipitate in solution":"(as a precipitate in solution)","phase note":"States are inferred from substance data and solution context; states you write yourself, such as (s), (l), (g) or (aq), are used as written.",
  "net ionic":"Net ionic equation","no net ionic":"Not applicable: no clear net ionic equation in the data for this reaction.",
  "conditions":"Conditions","phenomenon":"Observation","source note":"Atomic data from the mendeleev dataset (IUPAC/RSC-derived); compounds and reactions cross-checked against Wikipedia and PubChem where available. Scope: {E} elements, {C} compounds, {R} selected school reactions ({N} of them do not occur).",
  "open pubchem":"Look up on PubChem","open wikipedia vi":"Wikipedia (Vietnamese)","open wikipedia en":"Wikipedia (English)",
  "scope compounds":"Compound scope: {C} verified basic inorganic and organic substances (oxides, acids, bases, salts, school-level organics). All known compounds are not covered.",
  "scope reactions":"Reaction scope: {R} verified entries: {B} balanced reactions that pass atom conservation, plus {N} reactions that do not occur. Use Reaction Studio to balance other equations.",
  "no reaction":"This reaction does not occur.","no reaction short":"no reaction",
  "stepwise":"Step-by-step","only result":"Result only","ion spectator tip":"Spectator ions are removed from the net equation.",
  "valence electrons":"Valence electrons","valence note ei":"Valence electrons from the outermost shell of the neutral atom.",
  "results found":"results",
  "all conditions":"All conditions","heated / burned":"Heated / burned","room temperature":"Room temperature","dilute acid":"Dilute acid","concentrated acid":"Concentrated acid","cold concentrated acid (passivation)":"Cold concentrated acid (passivation)","no reaction":"No reaction","passivated (conditional)":"Conditional (passivated)","caution gas vs evaporation":"Gas evolved by this chemical reaction, not solvent evaporation. The page does not mark evaporation without matching data or physical conditions.",
  "physical properties":"Physical properties","chemical properties":"Chemical properties","element type":"Element (single substance)","compound type":"Compound","density note":"Density and melting/boiling points: see the Wikipedia/PubChem links below (this page does not print unverified numbers).","use in lab":"Common uses","state label":"State at room conditions","click a cell":"Click an element cell to see its details."
},
fr:{
  "Metals":"Métaux","Non-metals":"Non-métaux","Metalloids":"Métalloïdes","Noble gases":"Gaz nobles","f-block":"Bloc f",
  "mol":"mol","reactants":"Réactifs","products":"Produits","coefficient row":"Ligne des coefficients","given row":"Quantités données",
  "clear":"Effacer","reset":"Réinitialiser","limiting reagent":"Réactif limitant","excess":"En excès","theoretical product":"Produit théorique",
  "oxidised":"oxydé","reduced":"réduit","unchanged":"inchangé","oxidising agent":"oxydant","reducing agent":"réducteur",
  "electron balance":"Bilan électronique : électrons cédés = électrons reçus.","electron imbalance":"Électrons cédés ≠ électrons reçus.",
  "not redox":"Aucun élément ne change de nombre d'oxydation dans cette réaction.",
  "cannot determine":"Données insuffisantes pour déterminer les nombres d'oxydation avec certitude ici.",
  "precipitate":"Précipité","gas evolved":"Gaz dégagé","state assumed":"État déduit","unknown element":"Symbole d'élément invalide",
  "balanced":"Équilibrée. Conservation des atomes et des charges vérifiée.","reaction type":"Type de réaction",
  "mass (g)":"Masse (g)","amount (mol)":"Quantité (mol)","gas volume (L)":"Volume de gaz (L)",
  "element":"Élément","compound":"Composé","reaction":"Réaction","no results":"Introuvable dans le jeu de données vérifié. Essayez PubChem ou Wikipédia (liens dans le panneau) ; cette page n'invente pas de données manquantes.",
  "use in studio":"Utiliser dans Reaction Studio","atomic number":"Numéro atomique","relative atomic mass":"Masse atomique relative",
  "electron config":"Configuration électronique","electron shells":"Électrons par couche","group":"Groupe","period":"Période","block":"Bloc",
  "pauling electronegativity":"Électronégativité de Pauling","common oxidation states":"Nombres d'oxydation courants","state at STP":"État dans les conditions normales",
  "category":"Catégorie","protons":"Protons","even if unknown":"Non déterminé","molar mass":"Masse molaire (g/mol)",
  "composition":"Composition","atom ratio":"Rapport atomique","solubility":"Solubilité","colour":"Couleur","formula":"Formule",
    "name (VI)":"Nom vietnamien","name (EN)":"Nom anglais","name (FR)":"Nom français","name (RU)":"Nom russe","type":"Type","typical reactions":"Réactions typiques de la bibliothèque",
  "viewer note":"Modèle particulaire illustratif : les nombres affichés sont réduits, ce ne sont pas les proportions microscopiques réelles.",
  "badge precipitate in solution":"(sous forme de précipité en solution)","phase note":"Les états sont déduits des données et du contexte de solution ; les états que vous écrivez, comme (s), (l), (g) ou (aq), sont utilisés tels quels.",
  "net ionic":"Équation ionique nette","no net ionic":"Non applicable : pas d'équation ionique nette claire dans les données pour cette réaction.",
  "conditions":"Conditions","phenomenon":"Observation","source note":"Données atomiques du jeu mendeleev (dérivé IUPAC/RSC) ; composés et réactions vérifiés avec Wikipédia et PubChem quand c'est possible. Portée : {E} éléments, {C} composés, {R} réactions scolaires sélectionnées (dont {N} sans réaction).",
  "open pubchem":"Chercher sur PubChem","open wikipedia vi":"Wikipédia (vietnamien)","open wikipedia en":"Wikipédia (anglais)",
  "scope compounds":"Portée des composés : {C} substances inorganiques et organiques de base vérifiées (oxydes, acides, bases, sels, organiques scolaires). Pas tous les composés connus.",
  "scope reactions":"Portée des réactions : {R} entrées vérifiées, dont {B} réactions équilibrées et {N} réactions qui n'ont pas lieu. Utilisez Reaction Studio pour d'autres équations.",
  "no reaction":"Cette réaction n'a pas lieu.","no reaction short":"pas de réaction",
  "stepwise":"Étape par étape","only result":"Résultat seul","ion spectator tip":"Les ions spectateurs sont retirés de l'équation nette.",
  "valence electrons":"Électrons de valence","valence note ei":"Électrons de valence de la couche externe de l'atome neutre.",
  "results found":"résultats",
  "all conditions":"Toutes les conditions","heated / burned":"Chauffé / brûlé","room temperature":"Température ambiante","dilute acid":"Acide dilué","concentrated acid":"Acide concentré","cold concentrated acid (passivation)":"Acide concentré froid (passivation)","no reaction":"Pas de réaction","passivated (conditional)":"Conditionnel (passivation)","caution gas vs evaporation":"Gaz dégagé par cette réaction chimique, pas une évaporation du solvant. La page ne signale pas d'évaporation sans données ni conditions physiques correspondantes.",
  "physical properties":"Propriétés physiques","chemical properties":"Propriétés chimiques","element type":"Corps simple","compound type":"Composé","density note":"Densité et points de fusion/ébullition : voir les liens Wikipédia/PubChem ci-dessous (cette page n'affiche pas de chiffres non vérifiés).","use in lab":"Usages courants","state label":"État aux conditions ambiantes","click a cell":"Cliquez sur une case pour voir le détail."
},
ru:{
  "Metals":"Металлы","Non-metals":"Неметаллы","Metalloids":"Металлоиды","Noble gases":"Благородные газы","f-block":"f-блок",
  "mol":"моль","reactants":"Реагенты","products":"Продукты","coefficient row":"Ряд коэффициентов","given row":"Заданные количества",
  "clear":"Сбросить","reset":"Сброс","limiting reagent":"Лимитирующий реагент","excess":"Избыток","theoretical product":"Теоретический продукт",
  "oxidised":"окислен","reduced":"восстановлен","unchanged":"без изменений","oxidising agent":"окислитель","reducing agent":"восстановитель",
  "electron balance":"Электронный баланс: отдано = принято.","electron imbalance":"Отдано электронов ≠ принято.",
  "not redox":"Ни один элемент не меняет степень окисления в этой реакции.",
  "cannot determine":"Недостаточно данных, чтобы уверенно определить степени окисления здесь.",
  "precipitate":"Осадок","gas evolved":"Выделившийся газ","state assumed":"Выведенное состояние","unknown element":"Недопустимый символ элемента",
  "balanced":"Сбалансировано. Сохранение атомов и заряда проверено.","reaction type":"Тип реакции",
  "mass (g)":"Масса (г)","amount (mol)":"Количество (моль)","gas volume (L)":"Объём газа (л)",
  "element":"Элемент","compound":"Соединение","reaction":"Реакция","no results":"Не найдено в проверенном наборе данных. Попробуйте PubChem или Википедию (ссылки в панели вещества); страница не выдумывает отсутствующие данные.",
  "use in studio":"Использовать в Reaction Studio","atomic number":"Атомный номер","relative atomic mass":"Относительная атомная масса",
  "electron config":"Электронная конфигурация","electron shells":"Электроны по оболочкам","group":"Группа","period":"Период","block":"Блок",
  "pauling electronegativity":"Электроотрицательность по Полингу","common oxidation states":"Обычные степени окисления","state at STP":"Состояние при стандартных условиях",
  "category":"Категория","protons":"Протоны","even if unknown":"Не определено","molar mass":"Молярная масса (г/моль)",
  "composition":"Состав","atom ratio":"Атомное соотношение","solubility":"Растворимость","colour":"Цвет","formula":"Формула",
    "name (VI)":"Вьетнамское название","name (EN)":"Английское название","name (FR)":"Французское название","name (RU)":"Русское название","type":"Тип","typical reactions":"Типичные реакции в подборке",
  "viewer note":"Иллюстративная частичная модель: отображаемые количества сокращены и не являются буквальным микроскопическим соотношением.",
  "badge precipitate in solution":"(в виде осадка в растворе)","phase note":"Состояния выводятся из данных о веществах и контекста раствора; состояния, записанные вами, например (s), (l), (g) или (aq), используются как записано.",
  "net ionic":"Сокращённое ионное уравнение","no net ionic":"Неприменимо: в данных нет ясного сокращённого ионного уравнения для этой реакции.",
  "conditions":"Условия реакции","phenomenon":"Наблюдение","source note":"Атомные данные из набора mendeleev (по данным IUPAC/RSC); соединения и реакции сверены с Википедией и PubChem, где это возможно. Охват: {E} элементов, {C} соединений, {R} отобранных школьных реакций (из них {N} без реакции).",
  "open pubchem":"Найти в PubChem","open wikipedia vi":"Википедия (вьетнамский)","open wikipedia en":"Википедия (английский)",
  "scope compounds":"Охват соединений: {C} проверенных базовых неорганических и органических веществ (оксиды, кислоты, основания, соли, школьная органика). Не все известные соединения.",
  "scope reactions":"Охват реакций: {R} проверенных записей, включая {B} сбалансированных реакций и {N} случаев, когда реакция не идёт. Используйте Reaction Studio для других уравнений.",
  "no reaction":"Реакция не идёт.","no reaction short":"реакция не идёт",
  "stepwise":"Пошагово","only result":"Только результат","ion spectator tip":"Ионы-зрители удалены из сокращённого уравнения.",
  "valence electrons":"Валентные электроны","valence note ei":"Валентные электроны внешней оболочки нейтрального атома.",
  "results found":"результатов",
  "all conditions":"Все условия","heated / burned":"Нагревание / горение","room temperature":"Комнатная температура","dilute acid":"Разбавленная кислота","concentrated acid":"Концентрированная кислота","cold concentrated acid (passivation)":"Холодная концентрированная кислота (пассивация)","no reaction":"Без реакции","passivated (conditional)":"Условно (пассивация)","caution gas vs evaporation":"Газ выделяется в результате этой химической реакции, а не испарения растворителя. Страница не отмечает испарение без соответствующих данных или физических условий.",
  "physical properties":"Физические свойства","chemical properties":"Химические свойства","element type":"Простое вещество","compound type":"Соединение","density note":"Плотность и температуры плавления/кипения: см. ссылки на Википедию/PubChem ниже (эта страница не печатает непроверенные числа).","use in lab":"Обычное применение","state label":"Состояние при обычных условиях","click a cell":"Нажмите на ячейку элемента, чтобы увидеть подробности."
}};

var TYPE_TR={
"Phản ứng hoá hợp":{en:"Synthesis reaction",fr:"Réaction de synthèse",ru:"Реакция соединения"},
"Phản ứng hoá hợp (oxi hoá - khử)":{en:"Synthesis (redox)",fr:"Synthèse (redox)",ru:"Соединение (окислительно-восстановительная)"},
"Phản ứng phân huỷ":{en:"Decomposition reaction",fr:"Réaction de décomposition",ru:"Реакция разложения"},
"Phản ứng thế":{en:"Displacement reaction",fr:"Réaction de déplacement",ru:"Реакция замещения"},
"Phản ứng trao đổi":{en:"Exchange reaction",fr:"Réaction d'échange",ru:"Реакция обмена"},
"Phản ứng oxi hoá - khử":{en:"Redox reaction",fr:"Réaction redox",ru:"Окислительно-восстановительная реакция"},
"Phản ứng trung hoà":{en:"Neutralisation reaction",fr:"Réaction de neutralisation",ru:"Реакция нейтрализации"},
"Phản ứng tạo kết tủa":{en:"Precipitation reaction",fr:"Réaction de précipitation",ru:"Реакция осаждения"},
"Phản ứng tạo khí":{en:"Gas-forming reaction",fr:"Réaction dégageant un gaz",ru:"Реакция с выделением газа"},
"Phản ứng cháy":{en:"Combustion reaction",fr:"Réaction de combustion",ru:"Реакция горения"},
"không xảy ra":{en:"No reaction",fr:"Pas de réaction",ru:"Реакция не идёт"}
};
function trType(ty){ var m=TYPE_TR[ty]; if(!m) return ty; var l=lang(); return l==="vi"?ty:(m[l]||ty); }
function el(html){ var d=document.createElement("div"); d.innerHTML=html; return d.firstElementChild; }
function fmtF(f){ return E.fmtFormula(f); }
function specButton(formula, labelHtml){
  var b=document.createElement("button"); b.type="button"; b.className="spec-btn"; b.dataset.formula=formula;
  b.innerHTML=labelHtml||fmtF(formula);
  b.setAttribute("aria-label", formula);
  return b;
}
function displaySpeciesHTML(speciesArr, coeffs, states, opts){
  opts=opts||{};
  var out=[];
  speciesArr.forEach(function(s,i){
    var base=s.display.replace(/\((s|l|g|aq)\)$/,"");
    var stTag="";
    if(states && states[i]) stTag="("+states[i].state+")";
    var coeff=(coeffs && coeffs[i]>1)? coeffs[i]:"";
    var wrap=document.createElement("span");
    wrap.className="spec-token";
    var btn=specButton(base, (coeff?coeff:"")+fmtF(base)+stTag+(states&&states[i]&&states[i].charge?E.fmtCharge(states[i].charge):""));
    wrap.appendChild(btn);
    out.push(wrap);
  });
  return out;
}

/* ---------- state ---------- */
var current=null; // {lhs,rhs,coeffs,states,redox,type,inputs}
var viz=null;

/* ---------- Reaction Studio ---------- */
function baseFormula(s){ if(s && typeof s==="object" && s.display!=null) s=s.display; return String(s).replace(/\((s|l|g|aq)\)$/,""); }
function lhsKey(arr){ return arr.map(baseFormula).sort().join("+"); }
function findNoReaction(lhsArr){
  var key=lhsKey(lhsArr);
  var hasReal=CHEM.reactions.some(function(r){ return !r.noReaction && lhsKey(r.lhs)===key; });
  if(hasReal) return null;
  return CHEM.reactions.find(function(r){ return r.noReaction && !r.conditional && lhsKey(r.lhs)===key; }) || null;
}
function noReactionMessage(r){
  var reason=(lang()==="vi"?r.reason_vi:r.reason_en)||r.reason_vi||r.phenomenon||"";
  return tr("no reaction")+(reason?" "+reason:"");
}
function runReaction(text){
  var errBox=document.getElementById("eqError"); var res=document.getElementById("eqResult");
  errBox.hidden=true; res.hidden=true;
  var parsed;
  try{ parsed=E.parseEquation(text); }
  catch(e){ showError(e.message); return null; }
  var noRx=findNoReaction(parsed.lhs);
  if(noRx){ showError(noReactionMessage(noRx)); return null; }
  if(!parsed.rhs || !parsed.rhs.length){
    // suggest products from library if reactants match a known reaction
    var suggestion=CHEM.reactions.find(function(r){ return !r.noReaction && lhsKey(r.lhs)===lhsKey(parsed.lhs.map(function(s){ return s.display; })); });
    if(suggestion){
      var eq=suggestion.equation.replace(/->/g," -> ");
      document.getElementById("eqInput").value=eq;
      return runReaction(eq);
    }
    showError(tr("no results")+" "+tr("products")+": ?");
    return null;
  }
  var coeffs;
  try{ coeffs=E.balanceSpecies(parsed.lhs, parsed.rhs); }
  catch(e){ showError(cleanErr(e.message)); return null; }
  var ver=E.verifyBalance(parsed.lhs, parsed.rhs, coeffs);
  if(!ver.ok){ showError("Balance check failed."); return null; }
  var states=E.analyzeStates(parsed.lhs, parsed.rhs);
  var redox=E.analyzeRedox(parsed.lhs, parsed.rhs, coeffs);
  var typ=E.classify(parsed.lhs, parsed.rhs, redox);
  current={lhs:parsed.lhs, rhs:parsed.rhs, coeffs:coeffs, states:states, redox:redox, type:typ, inputs:{}};
  renderEquation(); renderPhenomena(); renderRedox(); renderMoleTable(); setupAnimation(); renderNetIonic();
  res.hidden=false;
  return current;
}
function cleanErr(m){ return m.replace("Unknown element symbol","Unknown element symbol"); }
function showError(m){ var b=document.getElementById("eqError"); b.textContent=m; b.hidden=false; }
function findReaction(reactantFormulas){
  return CHEM.reactions.find(function(r){
    return r.lhs.length===reactantFormulas.length && r.lhs.every(function(f,i){ return f===reactantFormulas[i]; });
  });
}
function renderEquation(){
  var box=document.getElementById("eqDisplay"); box.innerHTML="";
  var species=current.lhs.concat(current.rhs);
  var states=current.states;
  current.lhs.forEach(function(s,i){ box.appendChild(eqToken(i)); if(i<current.lhs.length-1) box.appendChild(document.createTextNode(" + ")); });
  box.appendChild(document.createTextNode(" → "));
  current.rhs.forEach(function(s,j){
    var i=current.lhs.length+j; box.appendChild(eqToken(i));
    if(j<current.rhs.length-1) box.appendChild(document.createTextNode(" + "));
  });
  function eqToken(i){
    var s=species[i], st=states[i];
    var c=current.coeffs[i];
    var btn=specButton(s.formula.replace(/\((s|l|g|aq)\)$/,""), (c>1?c:"")+fmtF(s.formula)+"("+st.state+")"+(s.charge?E.fmtCharge(s.charge):""));
    btn.style.minHeight="44px";
    if(st.precipitate) btn.style.color="var(--accent)";
    if(st.gas) btn.style.color="var(--accent-2)";
    return btn;
  }
  var meta=tr("balanced")+" "+tr("reaction type")+": "+trType(current.type)+". "+tr("phase note");
  var libHit=CHEM.reactions.find(function(r){ return !r.noReaction && r.lhs.length===current.lhs.length && r.rhs.length===current.rhs.length && r.lhs.every(function(f,i){ return f.replace(/\((s|l|g|aq)\)$/,"")===current.lhs[i].formula.replace(/\((s|l|g|aq)\)$/,""); }) && r.rhs.every(function(f,j){ return f.replace(/\((s|l|g|aq)\)$/,"")===current.rhs[j].formula.replace(/\((s|l|g|aq)\)$/,""); }); });
  if(libHit){ var ct=condTextOf(libHit); if(ct) meta+=" "+tr("conditions")+": "+ct+"."; var ph=phenTextOf(libHit); if(ph) meta+=" "+tr("phenomenon")+": "+ph; }
  document.getElementById("eqMeta").textContent=meta;
}
function renderPhenomena(){
  var box=document.getElementById("phenomena"); box.innerHTML="";
  var any=false;
  current.states.forEach(function(st){
    if(st.precipitate){
      any=true;
      var p=el('<span class="pill pill--ppt">'+tr("precipitate")+": "+fmtF(st.formula)+" "+tr("badge precipitate in solution")+'</span>');
      box.appendChild(p);
    }
    if(st.gas){
      any=true;
      var cp=CHEM.compByFormula[st.formula];
      var nm=cp?((lang()==="vi"?cp.name_vi:cp.name_en)||cp.name_en):st.formula;
      var p2=el('<span class="pill pill--gas">'+tr("gas evolved")+": "+fmtF(st.formula)+" ("+esc(nm)+")</span>");
      box.appendChild(p2);
    }
    if(st.status!=="known"){
      var p3=el('<span class="pill">'+tr("state assumed")+": "+fmtF(st.formula)+"("+st.state+")</span>");
      box.appendChild(p3);
    }
  });
  if(any){
    var hasGas=current.states.some(function(s){return s.gas;});
    if(hasGas) box.appendChild(el('<span class="pill">'+esc(tr("caution gas vs evaporation"))+'</span>'));
  }
}
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }

/* ---------- Redox ---------- */
function renderRedox(){
  var out=document.getElementById("redoxOut");
  var rx=current.redox;
  out.innerHTML="";
  if(!rx || !rx.ok){
    out.appendChild(el('<p class="hint">'+esc(tr("cannot determine"))+"</p>"));
    return;
  }
  if(!rx.isRedox){
    out.appendChild(el('<p class="hint">'+esc(tr("not redox"))+"</p>"));
  }
  // EN chips
  var ens=document.createElement("div"); ens.style.marginBottom="10px";
  var seen={};
  Object.keys(rx.changes).forEach(function(elSym){
    if(seen[elSym]) return; seen[elSym]=1;
    var e=CHEM.elemBySym[elSym]; if(!e || e.en==null) return;
    var b=el('<button type="button" class="en-row" data-enel="'+elSym+'">'+elSym+": "+e.en.toFixed(2)+" (Pauling)</button>");
    b.addEventListener("click", function(){ openElement(e); });
    ens.appendChild(b);
  });
  if(ens.children.length) out.appendChild(ens);
  Object.keys(rx.changes).forEach(function(elSym){
    var c=rx.changes[elSym];
    var row=document.createElement("div"); row.className="oxrow";
    var btn=specButton(elSym, elSym); row.appendChild(btn);
    var span=document.createElement("span"); span.className="ox-change";
    if(c.complex){
      span.textContent="";
      var b=document.createElement("span"); b.className="ox-change"; b.textContent=fmtVal(c.before)+" → "+fmtVal(c.after);
      row.appendChild(b);
      var tag=document.createElement("span"); tag.className="ox-tag ox-same"; tag.textContent=tr("cannot determine");
      row.appendChild(tag);
    } else {
      var cls=c.delta>0?"ox-up":(c.delta<0?"ox-down":"ox-same");
      var word=c.delta>0?tr("oxidised"):(c.delta<0?tr("reduced"):tr("unchanged"));
      span.innerHTML=elSym+" : "+E.fmtOx(c.before)+" → "+E.fmtOx(c.after);
      span.className="ox-change "+cls;
      row.appendChild(span);
      var tag2=document.createElement("span"); tag2.className="ox-tag "+cls; tag2.textContent=word;
      row.appendChild(tag2);
      if(c.delta>0){
        var r=document.createElement("span"); r.textContent=tr("reducing agent")+": "+speciesWith(elSym,"reactant");
        row.appendChild(r);
      }
      if(c.delta<0){
        var o=document.createElement("span"); o.textContent=tr("oxidising agent")+": "+speciesWith(elSym,"reactant");
        row.appendChild(o);
      }
    }
    out.appendChild(row);
  });
  if(rx.isRedox){
    var simple=Object.keys(rx.changes).every(function(k){ return typeof rx.changes[k].delta==="number"; });
    var msg=document.createElement("p"); msg.className="hint";
    if(simple){
      msg.textContent=(rx.electronBalanced?tr("electron balance"):tr("electron imbalance"))+" e⁻: "+rx.eLost+" / "+rx.eGained+".";
      rx.halves.forEach(function(h){
        var c=rx.changes[h.el]; if(!c) return;
        var line=document.createElement("div"); line.style.fontFamily="var(--mono)"; line.style.fontSize=".88rem";
        line.textContent=(h.kind==="oxidation"? (h.el+" → "+h.el+"("+E.fmtOx(c.after)+") + "+h.e+"e⁻") : (h.el+"("+E.fmtOx(c.before)+") + "+h.e+"e⁻ → "+h.el+"("+E.fmtOx(c.after)+")"));
        out.appendChild(line);
      });
    } else {
      msg.textContent=tr("cannot determine");
      // still show partial: elements with simple deltas
      var lost=[],gained=[];
      Object.keys(rx.changes).forEach(function(k){ var c=rx.changes[k]; if(typeof c.delta==="number"&&c.delta!==0){ (c.delta>0?lost:gained).push(k);} });
      if(lost.length||gained.length) msg.textContent+=" ("+lost.join(", ")+" → "+gained.join(", ")+")";
    }
    out.appendChild(msg);
  }
  function fmtVal(v){ return Array.isArray(v)?v.map(E.fmtOx).join(", "):E.fmtOx(v); }
  function speciesWith(elSym, side){
    var idx=current.redox.perSpecies.findIndex(function(r){ return r.ox && elSym in r.ox && r.side===side; });
    if(idx<0) return elSym;
    return current.redox.perSpecies[idx].formula;
  }
}

/* ---------- Mole calculator ---------- */
function renderMoleTable(){
  var wrap=document.getElementById("moleTable");
  var species=current.lhs.concat(current.rhs);
  var nL=current.lhs.length;
  var head=current.coeffs.map(function(c,i){
    var s=species[i];
    return '<th><button type="button" class="spec-btn" data-formula="'+esc(s.formula.replace(/\((s|l|g|aq)\)$/,""))+'">'+(c>1?c:"")+fmtF(s.formula)+"</button></th>";
  }).join("");
  var coeffRow=current.coeffs.map(function(c){ return "<td>"+c+" "+tr("mol")+"</td>"; }).join("");
  var inputRow=current.coeffs.map(function(c,i){
    return '<td><input type="number" inputmode="decimal" min="0" step="any" data-mole-idx="'+i+'" aria-label="'+esc(species[i].formula)+' ('+tr("mol")+')" value="'+(current.inputs[i]!==undefined?current.inputs[i]:"")+'" placeholder="?"> '+tr("mol")+"</td>";
  }).join("");
  wrap.innerHTML="<table><thead><tr><th></th>"+head+"</tr></thead><tbody>"+
    "<tr><td>"+tr("coefficient row")+"</td>"+coeffRow+"</tr>"+
    "<tr><td>"+tr("given row")+"</td>"+inputRow+"</tr>"+
    '<tr id="moleResultRow" hidden><td>'+tr("theoretical product")+"</td>"+"<td colspan=\""+current.coeffs.length+"\"></td></tr>"+
    "</tbody></table>"+
    '<div class="mole-actions"><button type="button" class="btn" id="moleClear">'+tr("clear")+'</button><button type="button" class="btn" id="moleReset">'+tr("reset")+"</button></div>"+
    '<label class="hint" style="display:inline-flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="moleStepwise" checked> '+tr("stepwise")+'</label>';
  wrap.querySelectorAll("[data-mole-idx]").forEach(function(inp){
    inp.addEventListener("input", onMoleInput);
  });
  document.getElementById("moleClear").addEventListener("click", function(){ current.inputs={}; renderMoleTable(); updateMoleResults(); });
  document.getElementById("moleReset").addEventListener("click", function(){ current.inputs={}; renderMoleTable(); updateMoleResults(); });
  updateMoleResults();
}
function onMoleInput(ev){
  var inp=ev.target, idx=+inp.dataset.moleIdx;
  var raw=inp.value.trim();
  if(raw===""){ delete current.inputs[idx]; inp.removeAttribute("aria-invalid"); }
  else {
    var v=parseFloat(raw.replace(",","."));
    if(!isFinite(v) || v<0){ inp.setAttribute("aria-invalid","true"); return; }
    inp.removeAttribute("aria-invalid");
    if(v===0){ delete current.inputs[idx]; }
    else current.inputs[idx]=v;
  }
  updateMoleResults();
}
function updateMoleResults(){
  if(!current) return;
  var parsedInputs={};
  Object.keys(current.inputs).forEach(function(k){ parsedInputs[k]=current.inputs[k]; });
  var explain=document.getElementById("moleExplain");
  var row=document.getElementById("moleResultRow");
  var stepwiseEl=document.getElementById("moleStepwise");
  var stepwise=!stepwiseEl || stepwiseEl.checked;
  if(!Object.keys(parsedInputs).length){
    explain.hidden=true; if(row) row.hidden=true;
    highlightLimiting(null); renderMoleExtra(null,null);
    return;
  }
  var res;
  try{ res=E.moleCalc(current.coeffs, current.lhs.length, parsedInputs); }
  catch(e){ explain.hidden=false; explain.textContent=e.message; return; }
  current.moleResult=res;
  // fill result row: show computed perIndex for non-input cells, reacted/excess notes in explanation
  if(row){
    row.hidden=false;
    var cells=row.querySelectorAll("td");
    // first td is label; rebuild
    row.innerHTML="<td>"+tr("theoretical product")+"</td>"+current.coeffs.map(function(c,i){
      var v=res.perIndex[i];
      var txt=v==null?"—":E.fmtNum(v)+" "+tr("mol");
      if(res.mode==="limiting" && res.reacted[i]!=null && i<current.lhs.length){
        txt+=" ("+tr("excess")+": "+E.fmtNum(res.excess[i]||0)+" "+tr("mol")+")";
      }
      return "<td>"+txt+"</td>";
    }).join("");
  }
  highlightLimiting(res.limiting);
  explain.hidden=!stepwise;
  if(stepwise){
    var lines=[];
    lines.push(res.explanation);
    if(res.mode==="limiting"){
      var limSpecies=current.lhs[res.limiting];
      lines.push(tr("limiting reagent")+": "+limSpecies.formula.replace(/\((s|l|g|aq)\)$/,"")+" — ξ = "+E.fmtNum(res.xi)+".");
      Object.keys(res.excess).forEach(function(i){
        var sp=(current.lhs[i]).formula.replace(/\((s|l|g|aq)\)$/,"");
        lines.push(sp+": "+tr("excess")+" = "+E.fmtNum(res.excess[i])+" "+tr("mol")+".");
      });
      current.rhs.forEach(function(s,j){
        var i=current.lhs.length+j;
        lines.push(s.formula.replace(/\((s|l|g|aq)\)$/,"")+": "+E.fmtNum(res.perIndex[i])+" "+tr("mol")+" ("+tr("theoretical product")+").");
      });
    }
    explain.innerHTML=lines.map(function(l){ return "<div>"+esc(l)+"</div>"; }).join("");
  }
  renderMoleExtra(res, parsedInputs);
}
function highlightLimiting(idx){
  document.querySelectorAll("[data-mole-idx]").forEach(function(inp){
    var trEl=inp.closest("td");
    if(trEl) trEl.classList.toggle("mole-limiting", idx!==null && +inp.dataset.moleIdx===idx);
  });
}
function renderMoleExtra(res, inputs){
  var out=document.getElementById("moleExtraOut");
  if(!res || !current){ out.innerHTML=""; return; }
  var species=current.lhs.concat(current.rhs);
  var lines=species.map(function(s,i){
    var n=res.perIndex[i]; if(n==null) return "";
    var base=s.formula.replace(/\((s|l|g|aq)\)$/,"");
    var M; try{ M=E.molarMass(base); }catch(e){ return ""; }
    var mass=n*M;
    var gas="";
    if(current.states[i].state==="g"){
      var T=parseFloat(document.getElementById("gasT").value)||298;
      var P=parseFloat(document.getElementById("gasP").value)||1;
      gas=" · "+tr("gas volume (L)")+": "+E.fmtNum(E.gasVolume(n,T,P));
    }
    return "<div>"+fmtF(base)+": "+tr("amount (mol)")+" "+E.fmtNum(n)+" · "+tr("mass (g)")+" "+E.fmtNum(mass)+gas+"</div>";
  }).filter(Boolean).join("");
  out.innerHTML=lines;
}
document.getElementById("gasT").addEventListener("input", function(){ if(current&&current.moleResult) renderMoleExtra(current.moleResult, current.inputs); });
document.getElementById("gasP").addEventListener("input", function(){ if(current&&current.moleResult) renderMoleExtra(current.moleResult, current.inputs); });

/* ---------- Animation ---------- */
function setupAnimation(){
  var canvas=document.getElementById("animCanvas");
  if(!viz) viz=new window.ChemVisualizer(canvas,{});
  var species=current.lhs.concat(current.rhs);
  viz.setReaction({
    species:species.map(function(s){ return {formula:s.formula.replace(/\((s|l|g|aq)\)$/,"")}; }),
    coeffs:current.coeffs, states:current.states, nLhs:current.lhs.length
  });
  document.getElementById("animCaption").textContent=tr("viewer note");
}
document.getElementById("animPlay").addEventListener("click", function(){ if(viz) viz.play(); });
document.getElementById("animPause").addEventListener("click", function(){ if(viz) viz.pause(); });
document.getElementById("animReplay").addEventListener("click", function(){ if(viz) viz.replay(); });
document.getElementById("animStep").addEventListener("click", function(){
  if(!viz||!current) return;
  viz.pause();
  if(!viz._spawned){ viz._spawned=true; viz.spawnProducts(); viz.draw(); }
  else { viz.draw(); }
});
document.getElementById("animSpeed").addEventListener("change", function(e){ if(viz) viz.setSpeed(parseFloat(e.target.value)); });

/* ---------- Net ionic (from curated data if matching reaction) ---------- */
function renderNetIonic(){
  var box=document.getElementById("netIonic"); if(!box) return;
  var glass=current.lhs.concat(current.rhs).map(function(s){return s.formula.replace(/\((s|l|g|aq)\)$/,"");}).join("+");
  var match=CHEM.reactions.find(function(r){
    var lhsF=r.lhs.join("+"), rhsF=r.rhs.join("+");
    var curL=current.lhs.map(function(s){return s.formula.replace(/\((s|l|g|aq)\)$/,"");}).join("+");
    var curR=current.rhs.map(function(s){return s.formula.replace(/\((s|l|g|aq)\)$/,"");}).join("+");
    return lhsF===curL && rhsF===curR;
  });
  if(match && match.net){
    box.innerHTML="<strong>"+tr("net ionic")+":</strong> <span>"+esc(match.net)+"</span><div class=\"hint\">"+esc(tr("ion spectator tip"))+"</div>";
  } else {
    box.innerHTML="<span class=\"hint\">"+esc(tr("no net ionic"))+"</span>";
  }
}

/* ---------- Tabs ---------- */
document.querySelectorAll(".stab").forEach(function(btn){
  btn.addEventListener("click", function(){
    document.querySelectorAll(".stab").forEach(function(b){ b.classList.toggle("is-active", b===btn); });
    ["reaction","periodic","compounds","library"].forEach(function(t){
      document.getElementById("tab-"+t).hidden = t!==btn.dataset.tab;
    });
    if(btn.dataset.tab==="reaction" && current) setupAnimation();
  });
});

/* ---------- Periodic table ---------- */
var PT_POS={}; // z -> {col,row}
CHEM.elements.forEach(function(e){
  var col,row;
  if(e.z===1){ col=1; row=1; }
  else if(e.z===2){ col=18; row=1; }
  else if(e.z>=3 && e.z<=4){ col=e.z-2; row=2; }
  else if(e.z>=5 && e.z<=10){ col=e.z+8; row=2; }
  else if(e.z>=11 && e.z<=12){ col=e.z-10; row=3; }
  else if(e.z>=13 && e.z<=18){ col=e.z; row=3; }
  else if(e.z>=19 && e.z<=36){ col=e.z-18; row=4; }
  else if(e.z>=37 && e.z<=54){ col=e.z-36; row=5; }
  else if(e.z===55||e.z===56){ col=e.z-54; row=6; }
  else if(e.z>=57 && e.z<=71){ col=e.z-54; row=9; } // f-block row 9 (display)
  else if(e.z>=72 && e.z<=86){ col=e.z-68; row=6; }
  else if(e.z===87||e.z===88){ col=e.z-86; row=7; }
  else if(e.z>=89 && e.z<=103){ col=e.z-86; row=10; }
  else if(e.z>=104){ col=e.z-100; row=7; }
  PT_POS[e.z]={col:col,row:row};
});
function catClass(cat){ return "pt-cell--"+cat; }
function buildPeriodic(){
  var grid=document.getElementById("ptGrid"); grid.innerHTML="";
  var legend=document.getElementById("ptLegend");
  var cats=[["metal","Metals"],["nonmetal","Non-metals"],["metalloid","Metalloids"],["noble","Noble gases"],["fblock","f-block"]];
  legend.innerHTML=cats.map(function(c){ return '<span><i class="'+("pt-cell--"+c[0])+'"></i>'+esc(tr(c[1]))+"</span>"; }).join("");
  // cells by position
  var maxRow=10, maxCol=18;
  for(var row=1;row<=maxRow;row++){
    for(var col=1;col<=maxCol;col++){
      var found=CHEM.elements.find(function(e){ return PT_POS[e.z].col===col && PT_POS[e.z].row===row; });
      var cell=document.createElement("button"); cell.type="button"; cell.className="pt-cell"; cell.style.gridColumn=col; cell.style.gridRow=row;
      if(found){
        cell.classList.add(catClass(found.cat)); cell.dataset.sym=found.sym; cell.setAttribute("role","gridcell");
        cell.setAttribute("aria-label", found.sym+" "+elemName(found));
        cell.innerHTML='<span class="z">'+found.z+'</span><span class="s">'+found.sym+"</span>";
        (function(el0, cell0){
          cell0.addEventListener("click", function(){ openElement(el0); });
          cell0.addEventListener("mouseenter", function(ev){ showTip(el0, cell0); });
          cell0.addEventListener("mouseleave", hideTip);
          cell0.addEventListener("focus", function(){ showTip(el0, cell0); });
          cell0.addEventListener("blur", hideTip);
        })(found, cell);
      } else {
        cell.classList.add("is-dim"); cell.disabled=true; cell.setAttribute("aria-hidden","true"); cell.tabIndex=-1;
      }
      grid.appendChild(cell);
    }
    if(row===7){
      // spacer rows 8 handled by init; f-block rows 9-10 already placed
    }
  }
}
var tipEl=null;
function showTip(e, anchor){
  hideTip();
  tipEl=document.createElement("div"); tipEl.className="pt-tip";
  var nm=elemName(e);
  tipEl.innerHTML="<strong>"+esc(e.sym)+"</strong> "+esc(nm)+"<br>"+e.z+" · "+e.mass+(e.en!=null?" · EN "+e.en.toFixed(2):"")+"<br>"+esc(e.econf||"");
  document.body.appendChild(tipEl);
  var r=anchor.getBoundingClientRect();
  tipEl.style.left=Math.min(window.innerWidth-270, r.left)+"px";
  tipEl.style.top=(r.bottom+8)+"px";
}
function hideTip(){ if(tipEl){ tipEl.remove(); tipEl=null; } }
function filterPeriodic(){
  var q=(document.getElementById("ptSearch").value||"").trim().toLowerCase();
  var f=document.getElementById("ptFilter").value;
  document.querySelectorAll(".pt-cell[data-sym]").forEach(function(cell){
    var e=CHEM.elemBySym[cell.dataset.sym];
    var matchCat=(f==="all"||e.cat===f);
    var matchQ=!q||e.sym.toLowerCase()===q||(e.name_vi||"").toLowerCase().indexOf(q)>=0||(e.name_en||"").toLowerCase().indexOf(q)>=0||(e.name_fr||"").toLowerCase().indexOf(q)>=0||(e.name_ru||"").toLowerCase().indexOf(q)>=0;
    cell.classList.toggle("is-dim", !(matchCat&&matchQ));
    cell.style.pointerEvents=(matchCat&&matchQ)?"":"none";
  });
}
document.getElementById("ptSearch").addEventListener("input", filterPeriodic);
document.getElementById("ptFilter").addEventListener("change", filterPeriodic);

/* ---------- Compound Explorer ---------- */
function buildCompounds(){
  document.getElementById("coScope").textContent=tr("scope compounds");
  var grid=document.getElementById("coGrid"); grid.innerHTML="";
  CHEM.compounds.forEach(function(c){
    var b=document.createElement("button"); b.type="button"; b.className="co-card"; b.dataset.formula=c.formula; b.dataset.type=c.type;
    b.innerHTML='<span class="f">'+fmtF(c.formula)+'</span><span class="n">'+esc(lang()==="vi"?c.name_vi:c.name_en||c.name_vi)+"</span>";
    b.addEventListener("click", function(){ openCompound(c); });
    grid.appendChild(b);
  });
}
function filterCompounds(){
  var q=(document.getElementById("coSearch").value||"").trim().toLowerCase();
  var f=document.getElementById("coFilter").value;
  document.querySelectorAll(".co-card").forEach(function(card){
    var c=CHEM.compByFormula[card.dataset.formula];
    var matchT=(f==="all"||c.type===f);
    var matchQ=!q||c.formula.toLowerCase()===q||(c.name_vi||"").toLowerCase().indexOf(q)>=0||(c.name_en||"").toLowerCase().indexOf(q)>=0;
    card.style.display=(matchT&&matchQ)?"":"none";
  });
}
document.getElementById("coSearch").addEventListener("input", filterCompounds);
document.getElementById("coFilter").addEventListener("change", filterCompounds);

/* ---------- Reaction Library ---------- */
function buildLibrary(){
  document.getElementById("libScope").textContent=tr("scope reactions");
  var sel=document.getElementById("libFilter");
  while(sel.options.length>1) sel.remove(1);
  var types=[...new Set(CHEM.reactions.map(function(r){return r.type;}))];
  types.forEach(function(t){ var o=document.createElement("option"); o.value=t; o.textContent=trType(t); sel.appendChild(o); });
  var list=document.getElementById("libList"); list.innerHTML="";
  CHEM.reactions.forEach(function(r){
    var isNo=!!r.noReaction;
    var item=document.createElement("div"); item.className="lib-item"; item.dataset.type=r.type; item.dataset.idx=CHEM.reactions.indexOf(r);
    item.dataset.search=(r.lhs.join(" ")+" "+r.rhs.join(" ")+" "+r.type+" "+r.equation+" "+(r.reason_vi||"")+" "+(r.reason_en||"")+" "+(r.cond||"")+" "+(r.condText?(r.condText.vi||"")+" "+(r.condText.en||"") : "")+" "+(r.phenomenon||"")+" "+(r.phenomenon_en||"")+" "+(r.noReaction?"no reaction không phản ứng thụ động": "")).toLowerCase();
    var lhsHtml=r.lhs.map(function(f,i){ var c=r.coeff[i]; return (c>1?c:"")+fmtF(f); }).join(" + ");
    var rhsHtml=isNo? esc(tr("no reaction short")) : r.rhs.map(function(f,j){ var i=r.lhs.length+j; var c=r.coeff[i]; return (c>1?c:"")+fmtF(f); }).join(" + ");
    var useEq=isNo? r.lhs.join(" + ")+" -> " : r.equation;
    item.innerHTML='<div class="eq">'+lhsHtml+" → "+rhsHtml+'</div><div class="meta">'+esc(trType(r.type))+(condTextOf(r)?" · "+esc(tr("conditions"))+": "+esc(condTextOf(r)):"")+(phenTextOf(r)?" · "+esc(tr("phenomenon"))+": "+esc(phenTextOf(r)):"")+"</div>";
    // make formulas clickable
    item.querySelectorAll(".eq").forEach(function(){});
    var btn=document.createElement("button"); btn.type="button"; btn.className="btn"; btn.textContent=tr("use in studio");
    btn.addEventListener("click", function(){
      activateTab("reaction");
      document.getElementById("eqInput").value=useEq.replace(/->/g," -> ").replace(/\s+/g," ").trim();
      runReaction(useEq);
      window.scrollTo({top:0,behavior:"smooth"});
    });
    item.appendChild(btn);
    // formula buttons
    addFormulaButtons(item, r);
    list.appendChild(item);
  });
}
function addFormulaButtons(container, r){
  // wrap formula text nodes are already HTML; simpler: append small buttons row
  var row=document.createElement("div"); row.style.marginTop="8px"; row.style.display="flex"; row.style.flexWrap="wrap"; row.style.gap="6px";
  var all=r.lhs.concat(r.rhs);
  all.forEach(function(f){
    var base=f.replace(/\((s|l|g|aq)\)$/,"");
    var b=specButton(base, null); b.style.minHeight="44px"; b.style.border="1px solid var(--line)"; b.style.padding="8px 10px";
    row.appendChild(b);
  });
  container.appendChild(row);
}
function condGroupOf(r){
  if(r.noReaction) return r.conditional? "passivated" : "none";
  var c=r.cond||"";
  if(/đặc.*nguội|nguội.*đặc/.test(c)) return "conc-cold";
  if(/đặc/.test(c)) return "conc";
  if(/loãng/.test(c)) return "dilute";
  if(/nung|đốt|nhiệt độ cao|đun nóng/.test(c)) return "hot";
  if(/thường|phòng thí nghiệm/.test(c)) return "room";
  return "room";
}
function fillCondFilter(){
  var sel=document.getElementById("libCond"); if(!sel) return;
  var groups=[["all","all conditions"],["hot","heated / burned"],["room","room temperature"],["dilute","dilute acid"],["conc","concentrated acid"],["conc-cold","cold concentrated acid (passivation)"],["none","no reaction"],["passivated","passivated (conditional)"]];
  sel.innerHTML=groups.map(function(g){ return '<option value="'+g[0]+'">'+esc(tr(g[1])==="all conditions"?"all conditions":g[1])+"</option>"; }).join("");
}
function filterLibrary(){
  var q=(document.getElementById("libSearch").value||"").trim().toLowerCase();
  var f=document.getElementById("libFilter").value;
  var cg=document.getElementById("libCond");
  var want=cg?cg.value:"all";
  document.querySelectorAll(".lib-item").forEach(function(item){
    var r=CHEM.reactions[+item.dataset.idx];
    var matchT=(f==="all")||item.dataset.type===f;
    var matchC=(want==="all")||condGroupOf(r)===want;
    var matchQ=!q||item.dataset.search.indexOf(q)>=0;
    item.style.display=(matchT&&matchC&&matchQ)?"":"none";
  });
}
document.getElementById("libSearch").addEventListener("input", filterLibrary);
document.getElementById("libFilter").addEventListener("change", filterLibrary);
var _lc=document.getElementById("libCond"); if(_lc) _lc.addEventListener("change", filterLibrary);
function activateTab(name){
  document.querySelectorAll(".stab").forEach(function(b){ b.classList.toggle("is-active", b.dataset.tab===name); });
  ["reaction","periodic","compounds","library"].forEach(function(t){ document.getElementById("tab-"+t).hidden=t!==name; });
}

/* ---------- Substance panel ---------- */
function openPanel(html){
  var panel=document.getElementById("substancePanel");
  document.getElementById("spBody").innerHTML=html;
  panel.hidden=false;
  var close=panel.querySelector(".sp-close"); if(close) close.focus();
}
function closePanel(){ document.getElementById("substancePanel").hidden=true; }
document.querySelectorAll("#substancePanel [data-close]").forEach(function(n){ n.addEventListener("click", closePanel); });
document.addEventListener("keydown", function(e){ if(e.key==="Escape"){ closePanel(); hideTip(); } });
function rowHtml(k,v){ return "<dt>"+esc(k)+"</dt><dd>"+v+"</dd>"; }
function condTextOf(r){ if(!r) return ""; var ct=r.condText; if(ct){ var v=ct[lang()]||ct.vi||ct.en; if(v) return v; } return r.cond||""; }
function phenTextOf(r){ if(!r) return ""; if(lang()==="vi") return r.phenomenon||""; return r.phenomenon_en||r.phenomenon||""; }
function stateLabel(st){ var m={s:["(r)","(s)","(solide)","(тв.)"],l:["(lỏng)","(l)","(liquide)","(ж.)"],g:["(khí)","(g)","(gazeux)","(г.)"],aq:["(dung dịch)","(aq)","(aqueux)","(р-р)"]}; var a=m[st]; if(!a) return ""; var i={vi:0,en:1,fr:2,ru:3}[lang()]||0; return a[i]; }
function propOf(o,base){ if(!o) return ""; var lg=lang(); if(lg==="vi") return o[base+"_vi"]||o[base]||""; return o[base+"_"+lg]||""; }
function fieldOf(o,base){ return propOf(o,base); }
function elemName(e){ if(!e) return ""; var lg=lang(); if(lg==="vi") return e.name_vi||e.name_en||""; return e["name_"+lg]||e.name_en||e.name_vi||""; }
function openElement(e){
  var nmVi=e.name_vi, nmEn=e.name_en, nmFr=e.name_fr, nmRu=e.name_ru;
  var shells=(e.shells||[]).join(", ");
  var valence=e.shells&&e.shells.length?e.shells[e.shells.length-1]:"—";
  var stateMap={g:"(g)",l:"(l)",s:"(s)",unknown:"?"};
  var stateTxt=(e.phase==="unknown"||!e.phase)?"— "+esc(tr("even if unknown")):((stateLabel(e.phase)?esc(stateLabel(e.phase)):(stateMap[e.phase]||e.phase)));
  var oxList=(e.ox&&e.ox.length)?e.ox.map(E.fmtOx).join(", "):"—";
  var comp=CHEM.compByFormula[e.sym];
  var reacts=CHEM.reactions.filter(function(r){ return r.lhs.concat(r.rhs).some(function(f){ return f.replace(/\((s|l|g|aq)\)$/,"")===e.sym; }); });
  var reactHtml=reacts.length? reacts.map(function(r){
      var isNo=!!r.noReaction;
      var useEq=isNo? r.lhs.join(" + ")+" -> " : r.equation;
      var btnLabel=isNo? (r.lhs.join(" + ")+" → "+tr("no reaction short")) : r.equation;
      return '<div><button type="button" class="spec-btn" data-use-eq="'+esc(useEq)+'">'+esc(btnLabel)+"</button></div>"; }).join("") : "—";
  var physTxt=(comp&&propOf(comp,"physical"))?esc(propOf(comp,"physical")):("— "+esc(tr("density note")));
  var chemTxt=(comp&&propOf(comp,"chemical"))?esc(propOf(comp,"chemical")):"—";
  var title=elemName(e)||nmVi||nmEn;
  var html="<h2 id=\"spTitle\">"+esc(title)+"</h2>"+
    '<div class="formula">'+e.sym+"</div><dl>"+
    rowHtml(tr("element type"), esc(tr("element type")))+
    rowHtml(tr("name (VI)"), esc(nmVi))+rowHtml(tr("name (EN)"), esc(nmEn))+
    (((lang()==="fr"&&nmFr)||(lang()==="ru"&&nmRu))?rowHtml(tr(lang()==="fr"?"name (FR)":"name (RU)"), esc(lang()==="fr"?nmFr:nmRu)):"")+
    rowHtml(tr("atomic number"), e.z)+rowHtml(tr("relative atomic mass"), e.mass)+
    rowHtml(tr("protons"), e.z)+rowHtml(tr("electron config"), esc(e.econf||"—"))+
    rowHtml(tr("electron shells"), esc(shells||"—"))+
    rowHtml(tr("group"), e.group||"—")+rowHtml(tr("period"), e.period||"—")+rowHtml(tr("block"), e.block?(e.block+"-"+tr("block")):"—")+
    rowHtml(tr("pauling electronegativity"), e.en!=null?e.en.toFixed(2):"—")+
    rowHtml(tr("common oxidation states"), oxList)+
    rowHtml(tr("state label"), stateTxt)+
    rowHtml(tr("valence electrons"), valence+ " — "+esc(tr("valence note ei")))+
    rowHtml(tr("physical properties"), physTxt)+
    rowHtml(tr("chemical properties"), chemTxt)+
    rowHtml(tr("typical reactions"), reactHtml)+
    "</dl>"+
    '<div class="sp-src">'+esc(tr("source note"))+"<br>"+
    '<a href="https://pubchem.ncbi.nlm.nih.gov/#query='+encodeURIComponent(e.sym)+'" target="_blank" rel="noopener">'+tr("open pubchem")+"</a> · "+
    '<a href="https://vi.wikipedia.org/wiki/'+encodeURIComponent(nmVi)+'" target="_blank" rel="noopener">'+tr("open wikipedia vi")+"</a> · "+
    '<a href="https://en.wikipedia.org/wiki/'+encodeURIComponent(nmEn.replace(/ /g,"_"))+'" target="_blank" rel="noopener">'+tr("open wikipedia en")+"</a></div>";
  openPanel(html);
  document.querySelectorAll("#spBody [data-use-eq]").forEach(function(b){
    b.addEventListener("click", function(){
      closePanel(); activateTab("reaction");
      document.getElementById("eqInput").value=b.dataset.useEq.replace(/->/g," -> ");
      runReaction(b.dataset.useEq);
    });
  });
}
function openCompound(c){
  var nmVi=c.name_vi, nmEn=c.name_en;
  var comp=Object.keys(c.comp).map(function(k){ return k+"×"+c.comp[k]; }).join(", ");
  var oxTxt="—";
  try{ var p=E.parseFormula(c.formula); var ox=E.oxidationInSpecies(c.formula,p.comp,p.charge); if(ox) oxTxt=Object.keys(ox).map(function(k){return k+": "+E.fmtOx(ox[k]);}).join(", "); }catch(err){}
  var reacts=CHEM.reactions.filter(function(r){ return r.lhs.concat(r.rhs).some(function(f){ return f.replace(/\((s|l|g|aq)\)$/,"")===c.formula; }); });
  var reactHtml=reacts.length? reacts.map(function(r){ 
      var isNo=!!r.noReaction;
      var useEq=isNo? r.lhs.join(" + ")+" -> " : r.equation;
      var btnLabel=isNo? (r.lhs.join(" + ")+" → "+tr("no reaction short")) : r.equation;
      return '<div><button type="button" class="spec-btn" data-use-eq="'+esc(useEq)+'">'+esc(btnLabel)+"</button></div>"; }).join("") : "—";
  var html="<h2 id=\"spTitle\">"+esc((lang()==="vi"?nmVi:nmEn)||nmVi||nmEn)+"</h2>"+
    '<div class="formula">'+fmtF(c.formula)+"</div><dl>"+
    rowHtml(tr("name (VI)"), esc(nmVi||"—"))+rowHtml(tr("name (EN)"), esc(nmEn||"—"))+
    rowHtml(tr("formula"), fmtF(c.formula)+((c.phase&&c.phase!=="unknown")?" "+esc(stateLabel(c.phase)||("("+c.phase+")")):""))+
    rowHtml(tr("molar mass"), c.molar?E.fmtNum(c.molar)+" g/mol":"—")+
    rowHtml(tr("composition"), comp)+rowHtml(tr("atom ratio"), comp)+
    rowHtml(tr("solubility"), esc(fieldOf(c,"solubility")||"—"))+rowHtml(tr("colour"), esc(fieldOf(c,"color")||"—"))+
    rowHtml(tr("physical properties"), esc(propOf(c,"physical")||"—"))+rowHtml(tr("chemical properties"), esc(propOf(c,"chemical")||"—"))+
    rowHtml(tr("type"), esc(fieldOf(c,"type")||"—"))+rowHtml(tr("common oxidation states"), esc(oxTxt))+
    rowHtml(tr("typical reactions"), reactHtml)+
    "</dl>"+
    '<div class="sp-src">'+esc(tr("source note"))+"<br>"+
    '<a href="https://pubchem.ncbi.nlm.nih.gov/#query='+encodeURIComponent(c.formula)+'" target="_blank" rel="noopener">'+tr("open pubchem")+"</a> · "+
    '<a href="https://vi.wikipedia.org/wiki/'+encodeURIComponent(nmVi||c.formula)+'" target="_blank" rel="noopener">'+tr("open wikipedia vi")+"</a></div>";
  openPanel(html);
  document.querySelectorAll("[data-use-eq]").forEach(function(b){
    b.addEventListener("click", function(){
      closePanel(); activateTab("reaction");
      document.getElementById("eqInput").value=b.dataset.useEq.replace(/->/g," -> ");
      runReaction(b.dataset.useEq);
    });
  });
}
function openSubstance(formula){
  var base=String(formula).replace(/\((s|l|g|aq)\)$/,"").trim();
  var e=CHEM.elemBySym[base];
  var c=CHEM.compByFormula[base];
  // single element symbol -> element panel; compounds that are also elements in list use element panel too
  var isSingleEl=false;
  try{ var pp=E.parseFormula(base); var kk=Object.keys(pp.comp); isSingleEl=(kk.length===1&&pp.comp[kk[0]]===1); }catch(err){}
  if(e && isSingleEl){ openElement(e); return; }
  if(c){ openCompound(c); return; }
  if(e){ openElement(e); return; }
  // try parse (ion etc.)
  openPanel("<h2 id=\"spTitle\">"+esc(base)+"</h2><p class=\"hint\">"+esc(tr("no results"))+"</p>");
}
document.addEventListener("click", function(ev){
  var btn=ev.target.closest(".spec-btn[data-formula]");
  if(btn){ openSubstance(btn.dataset.formula); }
});

/* ---------- Search ---------- */
function normalize(s){ return String(s||"").toLowerCase().replace(/\s+/g," ").trim(); }
function doSearch(qRaw){
  var box=document.getElementById("searchResults");
  var q=normalize(qRaw);
  if(!q){ box.hidden=true; box.innerHTML=""; return; }
  var out=[];
  CHEM.elements.forEach(function(e){
    if(e.sym.toLowerCase()===q || normalize(e.name_vi).indexOf(q)>=0 || normalize(e.name_en).indexOf(q)>=0 || normalize(e.name_fr||"").indexOf(q)>=0 || normalize(e.name_ru||"").indexOf(q)>=0){
      out.push({kind:tr("element"), label:e.sym+" — "+elemName(e), act:function(){ openElement(e); }});
    }
  });
  CHEM.compounds.forEach(function(c){
    if(normalize(c.formula)===q || normalize(c.name_vi).indexOf(q)>=0 || normalize(c.name_en).indexOf(q)>=0){
      out.push({kind:tr("compound"), label:c.formula+" — "+(lang()==="vi"?c.name_vi:c.name_en), act:function(){ openCompound(c); }});
    }
  });
  CHEM.reactions.forEach(function(r){
    var hay=normalize(r.lhs.join(" ")+" "+r.rhs.join(" ")+" "+r.type+" "+r.equation);
    var typeWords={"tạo kết tủa":"precipitation","kết tủa":"precipitate","oxi hóa - khử":"redox","oxi hoá - khử":"redox","trung hòa":"neutralisation","trung hoà":"neutralisation"};
    var hit=hay.indexOf(q)>=0;
    if(!hit){
      Object.keys(typeWords).forEach(function(k){ if(q.indexOf(k)>=0 && hay.indexOf(typeWords[k])>=0) hit=true; });
      if(q.indexOf("precipitation")>=0 && /kết tủa|precip/.test(hay)) hit=true;
      if(q.indexOf("redox")>=0 && hay.indexOf("oxi")>=0) hit=true;
    }
    if(hit) out.push({kind:tr("reaction"), label:(r.noReaction? r.lhs.join(" + ")+" → "+tr("no reaction short") : r.equation)+" ("+trType(r.type)+")", act:function(){
      activateTab("reaction");
      var useEq=r.noReaction? r.lhs.join(" + ")+" -> " : r.equation;
      document.getElementById("eqInput").value=useEq.trim();
      runReaction(useEq);
    }});
  });
  box.innerHTML=""; box.hidden=false;
  if(!out.length){
    box.innerHTML="<div class=\"sr-empty\">"+esc(tr("no results"))+"<br><a href=\"https://pubchem.ncbi.nlm.nih.gov/#query="+encodeURIComponent(qRaw)+"\" target=\"_blank\" rel=\"noopener\">PubChem: "+esc(qRaw)+"</a></div>";
    return;
  }
  out.slice(0,18).forEach(function(r){
    var b=document.createElement("button"); b.type="button";
    b.innerHTML='<span class="sr-kind">'+esc(r.kind)+"</span><span>"+esc(r.label)+"</span>";
    b.addEventListener("click", function(){ box.hidden=true; r.act(); });
    box.appendChild(b);
  });
  var foot=document.createElement("div"); foot.className="sr-empty"; foot.textContent=out.length+" "+tr("results found");
  box.appendChild(foot);
}
var searchTimer=null;
document.getElementById("chemSearch").addEventListener("input", function(e){
  clearTimeout(searchTimer);
  searchTimer=setTimeout(function(){ doSearch(e.target.value); }, 160);
});
document.getElementById("chemSearch").addEventListener("keydown", function(e){
  if(e.key==="Enter"){ doSearch(e.target.value); }
});
document.addEventListener("click", function(ev){
  var box=document.getElementById("searchResults");
  if(box && !box.contains(ev.target) && ev.target.id!=="chemSearch") box.hidden=true;
});

/* ---------- examples & run ---------- */
document.querySelectorAll(".chipbtn[data-eq]").forEach(function(b){
  b.addEventListener("click", function(){
    document.getElementById("eqInput").value=b.dataset.eq;
    runReaction(b.dataset.eq);
  });
});
document.getElementById("runBtn").addEventListener("click", function(){
  runReaction(document.getElementById("eqInput").value);
});
document.getElementById("eqInput").addEventListener("keydown", function(e){
  if(e.key==="Enter") runReaction(e.target.value);
});

/* ---------- language change: re-render dynamic parts ---------- */
function refreshLanguage(){
  // data-i18n elements handled by page script; rebuild grids so names follow language
  buildPeriodic(); filterPeriodic();
  buildCompounds(); filterCompounds();
  buildLibrary(); fillCondFilter(); filterLibrary();
  if(current){ renderEquation(); renderPhenomena(); renderRedox(); renderMoleTable(); renderNetIonic(); }
}
var _lastLang=lang();
setInterval(function(){ var l=lang(); if(l!==_lastLang){ _lastLang=l; refreshLanguage(); } }, 600);

/* ---------- init ---------- */
buildPeriodic(); buildCompounds(); buildLibrary(); fillCondFilter(); filterLibrary();
runReaction(document.getElementById("eqInput").value);
})();
