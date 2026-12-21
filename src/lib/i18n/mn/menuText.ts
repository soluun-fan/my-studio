import type { Dictionary } from "@/types/i18n";

/** Студийн «Файл», «Засах»-аас хойших цэсүүд ба товчлуурын жагсаалт. */
export const menuText: Dictionary["menus"] = {
  menus: {
    view: "Харах", pattern2d: "2D эсгүүр", garment3d: "3D хувцас", avatar: "Аватар", sewing: "Оёдол", settings: "Тохиргоо", help: "Тусламж",
  },
  submenus: { quality: "Симуляцын чанар", belt: "Бүс" },
  commands: {
    "panel.trims": "Бүс, уяа, цахилгаан",
    "tool.select": "Хэсэг сонгох", "tool.edit": "Эсгүүр засах (цэг)", "points.reset": "Зөөсөн цэгүүдийг буцаах", "pattern.drawnOnly": "Хоосноос эхлэх (зөвхөн зурсан эсгүүр)",
    "pattern.dimensions": "Хэмжээ харуулах", "pattern.zoomIn": "Томруулах", "pattern.zoomOut": "Жижигрүүлэх", "pattern.zoomFit": "Цонхонд багтаах",
    "tool.transform": "Эсгүүр хувиргах", "tool.curvePoint": "Муруйн цэг засах", "tool.addPoint": "Цэг нэмэх / шугам хуваах",
    "tool.polygon": "Олон өнцөгт", "tool.rectangle": "Тэгш өнцөгт", "tool.internalLine": "Дотоод шугам / хэлбэр",
    "tool.dart": "Вытачка", "tool.notch": "Тэмдэг (насечка)", "pattern.seamAllowance": "Оёдлын нэмэгдэл", "pattern.symmetric": "Тэгш хэмтэй эсгүүр (оёдолтой)",
    "pattern.slashSpread": "Зүсэж дэлгэх", "pattern.pleats": "Нугалаас / хуниас", "pattern.cutSew": "Зүсээд оёх",
    "pattern.grading": "Хэмжээний шатлал", "pattern.measure": "Хэмжих (2D)", "pattern.grainLine": "Утасны чиглэл", "pattern.importDxf": "DXF оруулах…",
    "pattern.marker": "Маркер / эсгэх байрлал…",
    "select.all": "Бүх хэсгийг сонгох", "select.none": "Сонголтыг цуцлах", "piece.copy": "Хэсгийг хуулах", "piece.paste": "Хэсгийг буулгах",
    "piece.pasteMirror": "Толин тусгалаар буулгах", "piece.duplicate": "Хэсгийг давхардуулах", "piece.delete": "Зурсан хэсгийг устгах",
    "sim.toggle": "Амьдаар оёх / зогсоох", "view.front": "Урдаас", "view.side": "Хажуугаас", "view.back": "Арааас",
    "quality.fast": "Хурдан (туршихад)", "quality.normal": "Энгийн", "quality.fitting": "Нарийн (эцсийн харагдац)",
    "piece.strengthen": "Бэхжүүлэх", "piece.hide": "Хэсэг нуух", "tool.foldArrange": "Нугалж байрлуулах", "garment.measure": "Хэмжих тууз (3D)", "garment.ease": "Чөлөөний хүснэгт…", "tool.arrange": "Байрлуулах цэгүүдийг харуулах", "tool.movePiece": "Эсгүүр зөөх (3D)", "piece.resetPlace": "Эсгүүрийн байрлалыг буцаах", "arrange.reset": "3D байрлалыг буцаах", "avatar.reset": "Аватарыг ердийн хэмжээнд",
    "avatar.form": "Манекен", "avatar.body": "Бие",
    "avatar.fittingSuit": "Таарцын хувцас", "avatar.tapes": "Хэмжих тууз",
    "sew.segment": "Хэсгээр оёх", "sew.free": "Чөлөөтэй оёх", "sew.turned": "Эргүүлсэн оёдол (сонгосон оёдол)", "sew.zipper": "Оёдлыг цахилгаан товч болгох", "sew.zipperClosed": "Цахилгаан товч хаалттай", "sew.tie": "Уяа", "belt.leather": "Арьсан бүс", "belt.suede": "Илгэн бүс", "belt.webbing": "Туузан бүс", "belt.elastic": "Резин бүс", "sew.sidePockets": "Хажуу оёдлын халаас", "sew.multi": "M:N оёдол", "sew.check": "Оёдлын урт шалгах", "sew.show": "Оёдлын шугам харуулах",
    "export.techPack": "Техникийн баримт (PDF)…",
    "settings.units": "Нэгж (см / инч)", "settings.grid": "Тор", "settings.snap": "Наалдах", "settings.free": "Үнэгүй горим (энэ хөтөч дээр унжуулна)",
    "help.shortcuts": "Товчлуурууд",
  },
  sheetTitle: "Товчлуурууд",
  sheetHint: "Ганц товчлуур нь текстийн талбарт бичээгүй үед ажиллана. Саарал командууд удахгүй нэмэгдэнэ.",
  fileAndEdit: "Файл ба засах",
  close: "Хаах",
  soon: "удахгүй",
};
