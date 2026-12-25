# Clerk: development → production шилжилт (D-110)

uran.work одоо Clerk-ийн **development** instance-ийг ашиглаж байна: апп `uran-studio`, `app_3M2JKMGkGq92oXDfCyZfpdBxY2x`,
`desired-hermit-1455`. Тэнд 100/100 хэрэглэгч байгаа тул шинэ хүн бүртгүүлж чадахгүй. Нууц үг болон имэйлээр нэвтрэх сонголт
унтраалттай, зөвхөн Google ашигладаг.

**Дүрэм:** ⚠ тэмдэгтэй алхам production-ий өгөгдлийг өөрчилдөг. Тиймээс эзэмшигчийн зөвшөөрөлтэйгээр, тэр өөрөө ажиллуулна.
Нууц түлхүүрийг чат, лог, git-д бичихгүй.

## 1. Production instance (Clerk Dashboard)
1. ✅ 2026-12-25-нд үүсгэсэн: `ins_3Nwjkcv4sdQihbD2tncjEAkyCyo`, домэйн `uran.work`, тохиргоог dev-ээс хуулсан. Үнэгүй
   багцад ордоггүй хоёр тохиргоог dev instance дээр урьдчилан унтраасан: бүртгэлийн үед утасны дугаар асуух, "Secured by
   Clerk" лого нуух.
2. DNS (GoDaddy, `ns19/ns20.domaincontrol.com`) дээр CNAME бичлэгүүд: `clerk` → `frontend-api.clerk.services`,
   `accounts` → `accounts.clerk.services`, `clkmail` → `mail.dzo1izq9pfje.clerk.services`,
   `clk._domainkey` → `dkim1.dzo1izq9pfje.clerk.services`, `clk2._domainkey` → `dkim2.dzo1izq9pfje.clerk.services`.
   `_dmarc` бичлэг аль хэдийн байгаа тул хоёр дахийг нэмэхгүй, Clerk үүнийг хүлээн зөвшөөрсөн. Домэйн ногоон болж, SSL
   олгогдтол хүлээнэ.
3. **Google:** Google Cloud Console → OAuth client (Web application):
   - Authorized JavaScript origin: `https://uran.work`
   - Redirect URI: `https://clerk.uran.work/v1/oauth_callback`
   - OAuth consent screen-ийг **In production** төлөвт оруулна. Тэгэхгүй бол зөвхөн test хэрэглэгчид нэвтэрч чадна.
   - Client ID болон secret-ийг Clerk production instance → SSO → Google хэсэгт оруулна.
4. Тохиргоо dev-тэй ижил байгааг шалгана: зөвхөн Google, нууц үг унтраалттай.

## 2. Нөөц (backup)
- Өгөгдлийн сан: `pg_dump -Fc -f backups/uran-$(date +%F-%H%M).dump "<DATABASE_URL>"`. Hosting-ийн snapshot эсвэл branch
  (Neon, Supabase) ч бас тохирно. `backups/` хавтас git-д орохгүй.
- Clerk dev хэрэглэгчид: 3-р алхмын `export` нь өөрөө нөөц болдог. Dev instance-д юу ч өөрчлөхгүй.

## 3. Хэрэглэгчдийг шилжүүлэх (Clerk CLI)
```sh
npm i -g clerk && clerk auth login        # нэг удаа, браузер нээгдэнэ
unset CLERK_SECRET_KEY                    # shell дээр түлхүүр үлдсэн бол --instance ажиллахгүй
clerk migrate export clerk --app app_3M2JKMGkGq92oXDfCyZfpdBxY2x --instance dev
clerk migrate import <export-run-id> --app app_3M2JKMGkGq92oXDfCyZfpdBxY2x --instance prod --dry-run
```
- Dry-run-ий үр дүнг (хэдэн хүн орох, хэд нь татгалзагдах) Claude-д үзүүлнэ.
- ⚠ Импорт: `clerk migrate import <export-run-id> --app … --instance prod`. Эзэмшигч өөрийн терминалд ажиллуулна, CLI зөвшөөрөл асууна.
- Хэрэглэгч бүр шинэ `user_` ID авна. Хуучин ID нь `external_id` болж үлдэнэ.
- `publicMetadata` (admin эрх) хамт шилждэг. Буцаах команд: `clerk migrate undo <import-run-id> --app … --instance prod`.
- Нууц үг шилждэггүй, гэхдээ нууц үгээр нэвтрэх сонголт унтраалттай. Хэрэв export-ийн тайланд нууц үгтэй хэрэглэгч байвал тэд
  «Нууц үг мартсан»-аар шинэчилнэ.
- Google-ийн холболт шилждэггүй. Хэрэглэгч Google-ээр нэвтрэхэд баталгаажсан имэйлээр нь Clerk автоматаар холбоно.

## 4. Uran-ийн өгөгдлийг шинэ ID руу шилжүүлэх
Түр env файл бэлдэнэ (git-д оруулахгүй): `DATABASE_URL` = production өгөгдлийн сан, `CLERK_SECRET_KEY` = **production**
instance-ийн `sk_live_…` түлхүүр.
```sh
node --env-file=<файл> scripts/remap-clerk-ids.mjs             # dry run: юу ч бичихгүй, тоо харуулна
node --env-file=<файл> scripts/remap-clerk-ids.mjs --apply     # ⚠ шилжүүлнэ
```
- Ажиллаж эхлэхдээ ID хосуудыг `.clerk/remap/<цаг>.json` файлд хадгална. Тэр файлд зөвхөн ID байна.
- Нэг транзакц дотор дараах хүснэгтүүдийг шинэчилнэ: `app_users`, `generations`, `events`, мөн `member_onboarding`,
  `journey_visitors`, `journey_events` хүснэгтүүдийн `member_key`.
- Давтан ажиллуулахад аюулгүй.

## 5. Шинэ түлхүүрээр deploy хийх ⚠
uran.work нь **Render** дээр байрладаг (`my-studio-amra.onrender.com`).
1. Render → uran.work-ийн service → Environment:
   `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_…`, `CLERK_SECRET_KEY=sk_live_…`. Pull-request preview байгаа бол тэр нь
   `pk_test_…`/`sk_test_…`-ээ хэвээр хадгална (Render preview-д `IS_PULL_REQUEST=true` байдаг).
2. Тэр өдөр `src/lib/auth/clerkKeyProblem.ts`-ийн `LIVE_KEYS_REQUIRED`-ийг `true` болгосон PR-ийг main-д оруулна. Түүнээс
   өмнө production build dev түлхүүрийг ч хүлээн авдаг (зөвхөн хоёр түлхүүр хоёулаа байх, нэг instance-ийнх байх ёстой).
3. «Save, rebuild and deploy» дарна. `true` болсны дараа түлхүүр буруу байвал build зогсоно (`clerkKeyProblem`:
   `RENDER=true` бөгөөд preview биш бол `pk_live_`/`sk_live_` шаардана).
4. Deploy дууссаны дараа 4-р алхмын `--apply`-г **дахин** ажиллуулна. Энэ нь хуучин сайтын хоорондох хугацаанд хуучин ID-аар
   бичсэн мөрүүдийг нэгтгэнэ.
5. Admin эрх шилжээгүй бол: `node --env-file=<prod файл> scripts/grant-admin.mjs <имэйл>`.

## 6. Тест (production дээр)
- [ ] Шинэ хүн Google-ээр бүртгүүлнэ (Chrome, Safari)
- [ ] Хуучин хэрэглэгч нэвтэрнэ → onboarding асуулт дахин гарахгүй байх ёстой; admin-ий гишүүдийн хуудсанд түүхээрээ гарна
- [ ] Admin нэвтэрч `/admin` нээгдэнэ
- [ ] Гарах (UserButton → Sign out), дахин нэвтрэх
- [ ] Утас: iPhone Safari, Android Chrome; Instagram-ын браузерт зөвлөгөө гарч, «Chrome-оор нээх» товч ажиллана
- [ ] Хуудасны HTML-д `pk_test_` болон `accounts.dev` байхгүй байна

## Буцаах
1. Render → Environment-д dev түлхүүрийг буцааж тавина, Render → Deploys-оос өмнөх deploy-г **Rollback** хийнэ. `LIVE_KEYS_REQUIRED`-ийг
   `false` болгож буцаана, эс бөгөөс dev түлхүүртэй шинэ build зогсоно.
2. `node --env-file=<файл> scripts/remap-clerk-ids.mjs --reverse .clerk/remap/<цаг>.json` → dry run-аар шалгаад `--apply`.
   Эсвэл `pg_restore`-оор 2-р алхмын нөөцөөс сэргээнэ.
3. Шаардлагатай бол импортыг устгана: `clerk migrate undo <import-run-id> --app … --instance prod`.
   Dev instance хөндөгдөөгүй тул хуучин бүртгэлүүд хэвээр байна.
