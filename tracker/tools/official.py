#!/usr/bin/env python3
"""官方记录图层：FBI 仇恨犯罪数据（反亚裔）+ NYPD 仇恨犯罪数据 -> tracker/data/official.json

用法：python3 -I tracker/tools/official.py --fbi fbi.csv --nypd nypd.csv --dst tracker/data/official.json
只输出汇总数，不输出单起事件，也不输出施害者族裔。坐标只到城市或县，手工录入，保留两位小数。
"""
import argparse, collections, csv, json
CITY = """New York|NY|纽约市|40.71|-74.01
Los Angeles|CA|洛杉矶|34.05|-118.24
Seattle|WA|西雅图|47.61|-122.33
San Francisco|CA|旧金山|37.77|-122.42
San Jose|CA|圣何塞|37.34|-121.89
Boston|MA|波士顿|42.36|-71.06
Philadelphia|PA|费城|39.95|-75.17
Sunnyvale|CA|森尼韦尔|37.37|-122.04
Fairfax County Police Department|VA|费尔法克斯县|38.85|-77.28
Sacramento|CA|萨克拉门托|38.58|-121.49
Portland|OR|波特兰|45.52|-122.68
Chicago|IL|芝加哥|41.88|-87.63
Edison Township|NJ|爱迪生|40.52|-74.41
Denver|CO|丹佛|39.74|-104.99
Honolulu|HI|檀香山|21.31|-157.86
Cambridge|MA|剑桥（麻州）|42.37|-71.11
Vancouver|WA|温哥华（华盛顿州）|45.64|-122.66
Washington|DC|华盛顿特区|38.91|-77.04
King/County|WA|金县|47.49|-121.84
San Diego|CA|圣迭戈|32.72|-117.16
Berkeley|CA|伯克利|37.87|-122.27
Phoenix|AZ|菲尼克斯|33.45|-112.07
Fort Lee|NJ|李堡|40.85|-73.97
Reno|NV|里诺|39.53|-119.81
Bellevue|WA|贝尔维尤|47.61|-122.20
Irvine|CA|尔湾|33.68|-117.83
Fremont|CA|弗里蒙特|37.55|-121.99
Cherry Hill Township|NJ|樱桃山|39.93|-75.03
Mountain View|CA|山景城|37.39|-122.08
Oakland|CA|奥克兰|37.80|-122.27
San Luis Obispo|CA|圣路易斯-奥比斯波|35.28|-120.66
Stockton|CA|斯托克顿|37.96|-121.29
Torrance|CA|托伦斯|33.84|-118.34
Marlboro Township|NJ|马尔伯勒|40.32|-74.25
Austin|TX|奥斯汀|30.27|-97.74
San Mateo|CA|圣马特奥|37.56|-122.32
Middletown Township|NJ|米德尔敦|40.39|-74.12
Columbus|OH|哥伦布|39.96|-83.00
Kent|WA|肯特|47.38|-122.23
Monroe Township, Middlesex County|NJ|门罗镇|40.34|-74.43
Santa Clara/County|CA|圣克拉拉县|37.23|-121.70
Los Angeles/County|CA|洛杉矶县警|34.32|-118.23
St. Paul|MN|圣保罗|44.95|-93.09
Minneapolis|MN|明尼阿波利斯|44.98|-93.27
Las Vegas Metropolitan Police Department|NV|拉斯维加斯|36.17|-115.14
Tacoma|WA|塔科马|47.25|-122.44
Nassau/County|NY|拿骚县|40.73|-73.59
Santa Monica|CA|圣莫尼卡|34.02|-118.49
Alameda|CA|阿拉米达|37.77|-122.24
Piscataway Township|NJ|皮斯卡特维|40.55|-74.46
Franklin Township, Somerset County|NJ|富兰克林镇|40.48|-74.55
Huntington Beach|CA|亨廷顿比奇|33.66|-118.00
Cleveland|OH|克利夫兰|41.50|-81.69
Bellingham|WA|贝灵厄姆|48.75|-122.48
Santa Cruz/County|CA|圣克鲁斯县|37.06|-122.01
Jersey City|NJ|泽西城|40.72|-74.04
Lawrence Township, Mercer County|NJ|劳伦斯镇|40.30|-74.73
Woodbury|NJ|伍德伯里|39.84|-75.15
Houston|TX|休斯敦|29.76|-95.37
Dallas|TX|达拉斯|32.78|-96.80
Santa Clara|CA|圣克拉拉|37.35|-121.95
Davis|CA|戴维斯|38.54|-121.74
Fullerton|CA|富勒顿|33.87|-117.92
Hamilton/County|OH|汉密尔顿县（辛辛那提一带）|39.20|-84.54
San Antonio|TX|圣安东尼奥|29.42|-98.49
Long Beach|CA|长滩|33.77|-118.19
Union City|CA|联合城|37.59|-122.04
Pasadena|CA|帕萨迪纳|34.15|-118.14
San Diego/County|CA|圣迭戈县|33.03|-116.74
Boulder|CO|博尔德|40.01|-105.27
Manalapan Township|NJ|马纳拉潘|40.28|-74.34
Riverside|CA|河滨|33.95|-117.40
Campbell|CA|坎贝尔|37.29|-121.95
Walnut Creek|CA|核桃溪|37.91|-122.06
Richmond|CA|里士满（加州）|37.94|-122.35
San Mateo/County|CA|圣马特奥县|37.43|-122.40
Aurora|CO|奥罗拉|39.73|-104.83
Newton|MA|牛顿|42.34|-71.21
Plainsboro Township|NJ|普莱恩斯伯勒|40.33|-74.59
Howell Township|NJ|豪厄尔|40.18|-74.20
Neptune Township|NJ|内普丘恩|40.21|-74.05
Clifton|NJ|克利夫顿|40.86|-74.16
Bridgewater Township|NJ|布里奇沃特|40.59|-74.61
Tempe|AZ|坦佩|33.43|-111.94
Emeryville|CA|埃默里维尔|37.83|-122.29
Los Gatos|CA|洛斯加托斯|37.23|-121.97
Secaucus|NJ|锡考克斯|40.79|-74.06
Salem|OR|塞勒姆|44.94|-123.04
Watauga|TX|沃托加|32.86|-97.25
Tukwila|WA|塔克维拉|47.47|-122.26
Fresno|CA|弗雷斯诺|36.74|-119.79
Lakewood Township|NJ|莱克伍德|40.10|-74.22
San Marcos|TX|圣马科斯|29.88|-97.94
Carlsbad|CA|卡尔斯巴德|33.16|-117.35
Ann Arbor|MI|安娜堡|42.28|-83.74
Paramus|NJ|帕拉默斯|40.94|-74.08
Clinton Township|NJ|克林顿镇|40.64|-74.85
Hackensack|NJ|哈肯萨克|40.89|-74.04
Randolph Township|NJ|伦道夫|40.85|-74.58
South Brunswick Township|NJ|南布朗斯维克|40.38|-74.53
Montgomery Township|NJ|蒙哥马利镇|40.43|-74.67
Washington/County|OR|华盛顿县（俄勒冈）|45.56|-123.10
Loudoun/County|VA|劳登县|39.09|-77.64
Renton|WA|伦顿|47.48|-122.22
Garden Grove|CA|加登格罗夫|33.77|-117.94
Santa Clarita|CA|圣克拉丽塔|34.39|-118.54
Westminster|CA|威斯敏斯特|33.76|-118.00
Bloomington|IN|布卢明顿|39.17|-86.53
Ramsey/County|MN|拉姆齐县|45.02|-93.10
Hasbrouck Heights|NJ|哈斯布鲁克高地|40.86|-74.08
Travis/County|TX|特拉维斯县|30.33|-97.78
Twentynine Palms|CA|二十九棕榈|34.14|-116.05
Palo Alto|CA|帕洛阿尔托|37.44|-122.14
Baltimore County Police Department|MD|巴尔的摩县|39.46|-76.64
Baltimore|MD|巴尔的摩|39.29|-76.61
Maplewood|MN|梅普尔伍德|45.00|-93.00
Raleigh|NC|罗利|35.78|-78.64
Edmonds|WA|埃德蒙兹|47.81|-122.38
Eugene|OR|尤金|44.05|-123.09
Clackamas/County|OR|克拉克默斯县|45.19|-122.22
Atlanta|GA|亚特兰大|33.75|-84.39
Bozeman|MT|博兹曼|45.68|-111.04"""
ALIAS = {("Metro Transit Police", "DC"): "Washington|DC", ("California State University:", "San Jose"): "San Jose|CA", ("Boston University", "MA"): "Boston|MA",
         ("University of Texas:", "Austin"): "Austin|TX", ("University of California:", "Los Angeles"): "Los Angeles|CA"}
FIX = {"NB": "NE", "GM": "GU"}
SEV = [("致死", ["Murder"]), ("性侵", ["Rape", "Sodomy", "Fondling", "Sexual Assault"]), ("持械或重伤害", ["Aggravated Assault"]), ("抢劫", ["Robbery"]), ("动手打人", ["Simple Assault"]),
       ("恐吓威胁", ["Intimidation"]), ("毁坏财物、纵火", ["Destruction", "Arson"]), ("入室或盗窃", ["Burglary", "Larceny", "Theft", "Shoplifting", "Stolen"])]
YEARS = [str(y) for y in range(2019, 2026)]


def kind(o):
    for zh, ks in SEV:
        if any(k in o for k in ks):
            return zh
    return "其他"


def main():
    ap = argparse.ArgumentParser()
    for k in ("fbi", "nypd", "dst"):
        ap.add_argument("--" + k, required=True)
    a = ap.parse_args()
    cities = {}
    for l in CITY.splitlines():
        en, st, zh, la, lo = l.split("|")
        cities[en + "|" + st] = {"zh": zh, "en": en.replace("/County", " County").replace(" Township", "").replace(" Police Department", "").replace(" Metropolitan", ""), "r": st, "lat": float(la), "lon": float(lo), "n": 0, "y": [0] * 7}
    states, rest, total, off_all = {}, collections.defaultdict(collections.Counter), collections.Counter(), collections.Counter()
    fed = juv = 0
    for x in csv.DictReader(open(a.fbi, encoding="utf-8-sig")):
        y = YEARS.index(x["data_year"]); st = FIX.get(x["state_abbr"], x["state_abbr"]); k = kind(x["offense_name"])
        total[x["data_year"]] += 1; off_all[k] += 1
        j = x["juvenile_victim_count"] not in ("NULL", "", "0"); juv += j
        if st == "FS":
            fed += 1; continue
        s = states.setdefault(st, {"n": 0, "y": [0] * 7, "k": collections.Counter(), "juv": 0, "school": 0})
        s["n"] += 1; s["y"][y] += 1; s["k"][k] += 1; s["juv"] += j; s["school"] += "School" in x["location_name"]
        nm, un, ty = x["pug_agency_name"], x["pub_agency_unit"], x["agency_type_name"]
        key = ALIAS.get((nm, st)) or ALIAS.get((nm, un)) or (nm + "/County|" + st if ty == "County" and "County" not in nm else nm + "|" + st)
        if key in cities:
            cities[key]["n"] += 1; cities[key]["y"][y] += 1
        else:
            rest[st][(nm + (" " + un if un not in ("NULL", "") else "")).replace(" Township", "").replace(":", "") + (" County" if ty == "County" and "County" not in nm else "")] += 1
    for st, s in states.items():
        s["k"] = s["k"].most_common(); s["rest"] = sorted(rest[st].items(), key=lambda t: (-t[1], t[0])); s["agencies"] = len(rest[st]) + sum(1 for c in cities.values() if c["r"] == st and c["n"])
    ny, boro = {}, collections.Counter()
    B = {"PATROL BORO MAN": "曼哈顿", "PATROL BORO BKLYN": "布鲁克林", "PATROL BORO QUEENS": "皇后区", "PATROL BORO BRONX": "布朗克斯", "PATROL BORO STATEN": "史坦顿岛"}
    for x in csv.DictReader(open(a.nypd, encoding="utf-8-sig")):
        i = x["Full Complaint ID"]
        if i in ny:
            continue
        ny[i] = x["Complaint Year Number"]
        boro[next((v for k, v in B.items() if x["Patrol Borough Name"].upper().startswith(k)), "其他")] += 1
    out = {"as_of": "2026-12-26", "years": YEARS, "total": sum(total.values()), "by_year": [total[y] for y in YEARS], "kinds": off_all.most_common(), "federal": fed, "juv": juv,
           "source": {"title": "FBI 犯罪数据网站（Crime Data Explorer），仇恨犯罪总表", "url": "https://cde.ucr.cjis.gov/"},
           "note": "FBI 仇恨犯罪数据里动机含“反亚裔”的事件，含同时有别种偏见的事件，所以比 FBI 只算单一偏见的数字略多（2025 年：357 对 339）。警察局自愿上报，很多地方不报或少报，数字低不等于安全。一起事件有几项罪名时按最重的一项归类。",
           "nypd": {"by_year": sorted(collections.Counter(ny.values()).items()), "boro": boro.most_common(), "n": len(ny), "through": "2026-09", "source": {"title": "纽约市开放数据：NYPD 仇恨犯罪", "url": "https://data.cityofnewyork.us/Public-Safety/NYPD-Hate-Crimes/bqiq-cu78"}},
           "states": states, "cities": sorted((c for c in cities.values() if c["n"]), key=lambda c: -c["n"])}
    json.dump(out, open(a.dst, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(out["total"], out["by_year"], out["kinds"], "联邦", fed, "未成年受害者", juv)
    print("上图城市", len(out["cities"]), sum(c["n"] for c in out["cities"]), "其余机构", sum(len(v) for v in rest.values()), out["nypd"]["by_year"], out["nypd"]["boro"])
    print("没对上的城市", [k for k, c in cities.items() if c["n"] < 4])


main()
