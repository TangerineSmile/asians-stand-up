/* 州省棋盘：首页和追踪页共用。 */
window.Tiles = (() => {
  const zh = document.documentElement.lang.startsWith('zh');
  const NAMES = zh ? {AK:'阿拉斯加',ME:'缅因',WI:'威斯康星',VT:'佛蒙特',NH:'新罕布什尔',WA:'华盛顿州',ID:'爱达荷',MT:'蒙大拿',ND:'北达科他',MN:'明尼苏达',IL:'伊利诺伊',MI:'密歇根',NY:'纽约州',MA:'马萨诸塞',OR:'俄勒冈',NV:'内华达',WY:'怀俄明',SD:'南达科他',IA:'艾奥瓦',IN:'印第安纳',OH:'俄亥俄',PA:'宾夕法尼亚',NJ:'新泽西',CT:'康涅狄格',RI:'罗得岛',CA:'加利福尼亚',UT:'犹他',CO:'科罗拉多',NE:'内布拉斯加',MO:'密苏里',KY:'肯塔基',WV:'西弗吉尼亚',VA:'弗吉尼亚',MD:'马里兰',DE:'特拉华',AZ:'亚利桑那',NM:'新墨西哥',KS:'堪萨斯',AR:'阿肯色',TN:'田纳西',NC:'北卡罗来纳',SC:'南卡罗来纳',DC:'华盛顿特区',OK:'俄克拉何马',LA:'路易斯安那',MS:'密西西比',AL:'阿拉巴马',GA:'佐治亚',HI:'夏威夷',TX:'得克萨斯',FL:'佛罗里达',PR:'波多黎各',GU:'关岛',YT:'育空',NT:'西北地区',NU:'努纳武特',BC:'不列颠哥伦比亚',AB:'艾伯塔',SK:'萨斯喀彻温',MB:'马尼托巴',ON:'安大略',QC:'魁北克',NB:'新不伦瑞克',NS:'新斯科舍',PE:'爱德华王子岛',NL:'纽芬兰与拉布拉多'} : {AK:'Alaska',ME:'Maine',WI:'Wisconsin',VT:'Vermont',NH:'New Hampshire',WA:'Washington',ID:'Idaho',MT:'Montana',ND:'North Dakota',MN:'Minnesota',IL:'Illinois',MI:'Michigan',NY:'New York',MA:'Massachusetts',OR:'Oregon',NV:'Nevada',WY:'Wyoming',SD:'South Dakota',IA:'Iowa',IN:'Indiana',OH:'Ohio',PA:'Pennsylvania',NJ:'New Jersey',CT:'Connecticut',RI:'Rhode Island',CA:'California',UT:'Utah',CO:'Colorado',NE:'Nebraska',MO:'Missouri',KY:'Kentucky',WV:'West Virginia',VA:'Virginia',MD:'Maryland',DE:'Delaware',AZ:'Arizona',NM:'New Mexico',KS:'Kansas',AR:'Arkansas',TN:'Tennessee',NC:'North Carolina',SC:'South Carolina',DC:'Washington, D.C.',OK:'Oklahoma',LA:'Louisiana',MS:'Mississippi',AL:'Alabama',GA:'Georgia',HI:'Hawaii',TX:'Texas',FL:'Florida',PR:'Puerto Rico',GU:'Guam',YT:'Yukon',NT:'Northwest Territories',NU:'Nunavut',BC:'British Columbia',AB:'Alberta',SK:'Saskatchewan',MB:'Manitoba',ON:'Ontario',QC:'Quebec',NB:'New Brunswick',NS:'Nova Scotia',PE:'Prince Edward Island',NL:'Newfoundland and Labrador'};
  const US = ['AK1 ME12','WI7 VT11 NH12','WA2 ID3 MT4 ND5 MN6 IL7 MI8 NY10 MA11','OR2 NV3 WY4 SD5 IA6 IN7 OH8 PA9 NJ10 CT11 RI12','CA2 UT3 CO4 NE5 MO6 KY7 WV8 VA9 MD10 DE11','AZ3 NM4 KS5 AR6 TN7 NC8 SC9 DC10','OK5 LA6 MS7 AL8 GA9','HI1 TX5 FL10 PR12'];
  const CA = ['YT1 NT2 NU3 NL11','BC1 AB2 SK3 MB4 ON6 QC8 NB10 NS11 PE12'];
  const parse = r => r.split(' ').map(x => [x.slice(0, 2), +x.slice(2)]);
  const ROWS = [...CA.map(parse), null, ...US.map(parse)];
  const ALL = ROWS.flatMap(r => r ? r.map(x => x[0]) : []);
  const CANADA = new Set(CA.flatMap(r => parse(r).map(x => x[0])));
  function build(el, tag) {
    let h = '';
    ROWS.forEach((r, i) => {
      const row = i + 1;
      if (!r) { h += `<div class="gap" style="grid-row:${row}">${zh ? '加拿大在上，美国在下；按大致方位排列，不按面积' : 'Canada on top, the United States below. Placed roughly by position, not by size.'}</div>`; return; }
      const at = Object.fromEntries(r.map(([c, col]) => [col, c]));
      for (let col = 1; col <= 12; col++) {
        const sq = (col + row) % 2 ? 'k' : 'l', c = at[col], pos = `style="grid-column:${col};grid-row:${row}"`;
        h += c ? `<${tag}${tag === 'button' ? ' type="button"' : ''} class="t ${sq}" data-sq="${sq}" data-c="${c}" ${pos}><span>${c}</span></${tag}>` : `<i class="t ${sq}" ${pos} aria-hidden="true"></i>`;
      }
    });
    el.innerHTML = h;
  }
  const pos = () => Object.fromEntries(ROWS.flatMap((r, i) => r ? r.map(([c, col]) => [c, [col, i + 1]]) : []));
  return {NAMES, ALL, CANADA, build, pos};
})();
