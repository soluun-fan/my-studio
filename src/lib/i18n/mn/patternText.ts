import type { Dictionary } from "@/types/i18n";

export const patternText: Dictionary["pattern"] = {
  pieces: { front: "УРД", back: "АР", sleeve: "ХАНЦУЙ", neckband: "ЗАХ", skirtFront: "ЮБКА УРД", skirtBack: "ЮБКА АР", pantsFront: "ӨМД УРД", pantsBack: "ӨМД АР", waistband: "БҮСЛҮҮР", sash: "БҮС", topBand: "ДЭЭД ТУУЗ", armholeBand: "СУГАНЫ ТУУЗ", collar: "ЭРГЭЛТ ЗАХ", collarStand: "ЗАХНЫ СУУРЬ", placket: "ТОВЧНЫ ТУУЗ", pocket: "ХАЛААС", cuff: "ХАНЦУЙВЧ", hood: "ЮҮДЭН", deelBody: "ДЭЭЛ · ¼, ДӨРӨВ НУГАЛСАН ДААВУУ", deelBack: "ДЭЭЛИЙН АР", deelOuterFront: "ИХ ЭНГЭР", deelInnerFront: "БАГА ЭНГЭР", deelSleeve: "ХАНЦУЙ", deelCollar: "БОСОО ЗАХ", facing: "ДОТОР ЭНГЭР", hemBand: "ХОРМОЙН ТУУЗ", deelCuff: "ЦОМБОН НУДАРГА",
    deelCollarEdging: "ЗАХНЫ ЭМЖЭЭР (ТАШУУ)", deelOpeningEdging: "ЭНГЭРИЙН ЭМЖЭЭР (ТАШУУ)", deelHemEdging: "ХОРМОЙН ЭМЖЭЭР (ТАШУУ)", deelSleeveEdging: "ХАНЦУЙНЫ ЭМЖЭЭР (ТАШУУ)", deelOpeningFacing: "ЭНГЭРИЙН СУМАН ХАЖЛАГА", deelHemFacing: "АР, УРД ХОРМОЙН ХАЖЛАГА", deelInnerHemFacing: "ДОТООД ХОРМОЙН ХАЖЛАГА", deelSleeveFacing: "ХАНЦУЙНЫ ХАЖЛАГА", deelButtonStrip: "ЭР ШИЛБЭ, САМПИН (ТАШУУ)", deelLoopStrip: "ЭМ ШИЛБЭ, ГОГЦОО (ТАШУУ)",
    vestOuterFront: "ГАДНА ЭНГЭР", vestInnerFront: "ДОТОР ЭНГЭР", vestBackNeckFacing: "АРЫН ХҮЗҮҮНИЙ ӨНГӨЛГӨӨ", vestOuterFacing: "ГАДНА ЭНГЭРИЙН ӨНГӨЛГӨӨ", vestInnerFacing: "ДОТОР ЭНГЭРИЙН ӨНГӨЛГӨӨ", vestBackArmholeFacing: "АРЫН СУГАНЫ ӨНГӨЛГӨӨ", vestFrontArmholeFacing: "УРДЫН СУГАНЫ ӨНГӨЛГӨӨ",
    topSleeve: "ХАНЦУЙН ДЭЭД ХЭСЭГ", underSleeve: "ХАНЦУЙН ДООД ХЭСЭГ", underCollar: "ЗАХНЫ ДООД ХЭСЭГ", topCollar: "ЗАХНЫ ДЭЭД ХЭСЭГ", liningBack: "ДОТОРЛОГОО · АР", liningFront: "ДОТОРЛОГОО · УРД", liningTopSleeve: "ДОТОРЛОГОО · ХАНЦУЙН ДЭЭД", liningUnderSleeve: "ДОТОРЛОГОО · ХАНЦУЙН ДООД",
    ruffle: "СЭРВЭН ХУНИАС", tier: "ДАВХАР ҮЕ", peplum: "БЭЛХҮҮСНИЙ ХОРМОЙ", flounce: "ДЭЛГЭР ХОРМОЙ", capeCollar: "НӨМРӨГ ЗАХ", bellCuff: "ДЭЛГЭР ХАНЦУЙВЧ", band: "ЭМЖЭЭР", patch: "НӨХӨӨС",
    frill: "НАРИЙН ХУНИАС", peterPanCollar: "ДУГУЙ ХАВТГАЙ ЗАХ", sailorCollar: "ДАЛАЙЧИН ЗАХ", flutterSleeve: "ДЭРВЭГЭР ХАНЦУЙ", capSleeve: "МӨРӨВЧ ХАНЦУЙ" },
  cut: { fold: "НУГАЛААН ДЭЭР 1", pair: "2 ШИРХЭГ (ТОЛИЙН)", single: "1 ШИРХЭГ", rib: "1 ШИРХЭГ · РЕЗИН", many: "{n} ШИРХЭГ" },
  allowance: "Оёдол {sa} см орсон · Доод зах 2.5 см",
  placeOnFold: "НУГАЛААН ДЭЭР ТАВЬ",
  foldLine: "нугалах шугам",
  grainline: "УТАСНЫ ЧИГЛЭЛ",
  units: { cm: "см", in: "инч" },
  dims: {
    quarterChest: "¼ цээж {value} {unit}",
    length: "Урт {value} {unit}",
    shoulder: "Мөр {value} {unit}",
    bicep: "Шуу {value} {unit}",
    cap: "Толгой {value} {unit}",
    bandLength: "Тууз {value} {unit}",
    bandWidth: "{value} {unit}",
    quarterHip: "¼ ташаа {value} {unit}",
    legWidth: "Эгэлийн өргөн {value} {unit}",
  },
  print: {
    title: "Оёдлын эсгүүр – A4 хуудас",
    intro: "100% / Actual size-аар хэвлэнэ («fit to page» биш). Файл болгох бол «Save as PDF» сонгоно. Шалгах дөрвөлжин яг 5 см эсэхийг шалгаад, хуудас бүрийн нэг захыг хайчилж, тасархай давхцлын дагуу наана. Хэмжээсээ шалгаарай: эсгүүрийн геометрийг шалгасан ч биед суулт баталгаажаагүй. Үндсэн даавуугаа хайчлахаас өмнө туршилтын загвар оёорой.",
    square: "5 × 5 см шалгах дөрвөлжин",
    map: "Хуудасны зураг ({columns} × {rows} хуудас):",
    tile: "{name} · мөр {row}/{rows} · багана {column}/{columns} · давхцал 1 см",
  },
};
