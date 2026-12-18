import type { Dictionary } from "@/types/i18n";

/** Студийн «Файл», «Засах»-аас хойших цэсүүд ба товчлуурын жагсаалт. */
export const menuText: Dictionary["menus"] = {
  menus: {
    view: "Харах", pattern2d: "2D эсгүүр", garment3d: "3D хувцас", avatar: "Аватар", materials: "Материал", sewing: "Оёдол", settings: "Тохиргоо", help: "Тусламж",
  },
  submenus: { display: "Харагдац" },
  commands: {
    "tool.select": "Хэсэг сонгох", "tool.edit": "Эсгүүр засах (цэг)", "points.reset": "Зөөсөн цэгүүдийг буцаах",
    "pattern.dimensions": "Хэмжээ харуулах", "pattern.zoomIn": "Томруулах", "pattern.zoomOut": "Жижигрүүлэх", "pattern.zoomFit": "Цонхонд багтаах",
    "tool.transform": "Эсгүүр хувиргах", "tool.curvePoint": "Муруйн цэг засах", "tool.addPoint": "Цэг нэмэх / шугам хуваах",
    "tool.polygon": "Олон өнцөгт", "tool.rectangle": "Тэгш өнцөгт", "tool.ellipse": "Эллипс", "tool.internalLine": "Дотоод шугам / хэлбэр",
    "tool.dart": "Вытачка", "tool.notch": "Тэмдэг (насечка)", "pattern.seamAllowance": "Оёдлын нэмэгдэл", "pattern.symmetric": "Тэгш хэмтэй эсгүүр",
    "pattern.slashSpread": "Зүсэж дэлгэх", "pattern.pleats": "Нугалаас / хуниас", "pattern.cutSew": "Зүсээд оёх",
    "pattern.grading": "Хэмжээний шатлал", "pattern.measure": "Хэмжих (2D)", "pattern.grainLine": "Утасны чиглэл", "pattern.importDxf": "DXF оруулах…",
    "pattern.marker": "Маркер / эсгэх байрлал…",
    "select.all": "Бүх хэсгийг сонгох", "select.none": "Сонголтыг цуцлах", "piece.copy": "Хэсгийг хуулах", "piece.paste": "Хэсгийг буулгах",
    "piece.pasteMirror": "Толин тусгалаар буулгах", "piece.duplicate": "Хэсгийг давхардуулах", "piece.delete": "Зурсан хэсгийг устгах",
    "sim.toggle": "Амьдаар оёх / зогсоох", "tool.move": "Сонгох / зөөх", "tool.pin": "Хадаас", "pins.remove": "Хадаас авах", "view.front": "Урдаас", "view.side": "Хажуугаас", "view.back": "Арааас",
    "sim.quality": "Симуляцын чанар", "piece.freeze": "Хөлдөөх", "piece.deactivate": "Идэвхгүй болгох", "piece.solidify": "Хатууруулах",
    "piece.strengthen": "Бэхжүүлэх", "piece.hide": "Хэсэг нуух", "piece.layer": "Давхарга", "tool.foldArrange": "Нугалж байрлуулах",
    "tool.tack": "Түр холбох", "garment.measure": "Хэмжих тууз (3D)", "garment.ease": "Чөлөөний хүснэгт…", "arrange.reset": "3D байрлалыг буцаах", "avatar.reset": "Аватарыг ердийн хэмжээнд",
    "avatar.form": "Манекен", "avatar.body": "Бие",
    "avatar.fittingSuit": "Таарцын хувцас", "avatar.tapes": "Хэмжих тууз",
    "fabric.resetPhysics": "Даавууны шинжийг анхны утганд", "fabric.custom": "Туршилтын үр дүнгээр шинэ даавуу…",
    "sew.segment": "Хэсгээр оёх", "sew.free": "Чөлөөтэй оёх", "sew.topstitch": "Дээд оёдол", "sew.multi": "M:N оёдол", "sew.check": "Оёдлын урт шалгах", "sew.show": "Оёдлын шугам харуулах",
    "export.techPack": "Техникийн баримт (PDF)…",
    "settings.units": "Нэгж (см / инч)", "settings.grid": "Тор", "settings.snap": "Наалдах", "settings.free": "Үнэгүй горим (энэ хөтөч дээр унжуулна)",
    "display.outlines": "3D эсгүүрийн хүрээ", "display.seams": "Оёдлын зураас", "display.stitches": "Шидээс", "display.internalLines": "Дотоод шугам", "display.avatar": "Аватар", "display.xray": "Рентген (хувцас тунгалаг)",
    "help.shortcuts": "Товчлуурууд",
  },
  sheetTitle: "Товчлуурууд",
  sheetHint: "Ганц товчлуур нь текстийн талбарт бичээгүй үед ажиллана. Саарал командууд удахгүй нэмэгдэнэ.",
  fileAndEdit: "Файл ба засах",
  close: "Хаах",
  soon: "удахгүй",
};
