import type { PhotoPart } from "@/types/photoParts";

/** What the cloth itself is read for (how it is made, weighs, hangs, shines, stretches and looks close up), part of `PHOTO_PARTS`. */
export const CLOTH_PHOTO_PARTS: PhotoPart[] = [
  { field: "clothKind", about: "How the cloth is made, close up.", choices: [
    { value: "knit", look: "looped, stretches, rolls at cut edges: tees, sweatshirts, rib tops, leggings" },
    { value: "woven", look: "threads cross at right angles, edges fray, holds a crease: shirts, jeans, suits, most dresses" },
    { value: "net", look: "an open mesh of fine threads you see through: tulle, net skirts and veils" },
    { value: "leather", look: "leather or suede, real or faux: no threads at all, a skin-like surface" },
  ] },
  { field: "clothWeight", about: "How heavy the cloth looks.", choices: [
    { value: "sheer", look: "see-through: chiffon, organza, voile, tulle" },
    { value: "light", look: "thin but not see-through: shirts, summer tops, blouses, silk" },
    { value: "medium", look: "everyday tees, chinos, light jeans, dresses that hold their shape, wool suiting" },
    { value: "heavy", look: "thick: jeans, sweatshirts, fleece, coats, corduroy, winter wool, felt" },
  ] },
  { field: "clothDrape", about: "How the cloth hangs.", choices: [
    { value: "stiff", look: "stands away from the body, holds broad folds and sharp creases" },
    { value: "soft", look: "follows the body in rounded folds" },
    { value: "fluid", look: "pours and swings, many small folds, clings where it touches" },
  ] },
  { field: "clothSheen", about: "How the cloth takes the light.", choices: [
    { value: "matt", look: "no shine" },
    { value: "soft", look: "a faint glow where the light catches the folds: silk, sateen" },
    { value: "glossy", look: "bright highlights running along the folds, the cloth shines: satin, brocade, charmeuse" },
  ] },
  { field: "clothStretch", about: "How far the cloth seems to stretch on the body.", choices: [
    { value: "none", look: "loose or eased, no pull lines" },
    { value: "some", look: "a little give, smooth where it is close" },
    { value: "high", look: "skin-tight without pulling: rib, leggings, bodycon" },
  ] },
  { field: "clothSurface", about: "What the eye catches on the surface close up.", choices: [
    { value: "smooth", look: "even and flat, no visible texture: poplin, satin, jersey" },
    { value: "ribbed", look: "fine raised lines running down a knit" },
    { value: "twill", look: "fine diagonal lines: denim, gabardine, chino" },
    { value: "slubby", look: "uneven thicker threads here and there, dry and crumpled: linen" },
    { value: "fuzzy", look: "brushed, felted or soft dry matt surface: flannel, wool coating, tweed, felt, fleece, suede" },
    { value: "pile", look: "dense short pile that changes shade with direction: velvet" },
    { value: "corded", look: "raised soft ridges in rows: corduroy" },
    { value: "crepe", look: "a fine pebbly, grainy crinkle: georgette, crepe" },
    { value: "open", look: "holes you can see through: mesh, net, lace" },
  ] },
];
