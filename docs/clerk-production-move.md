# Clerk: development → production шилжилт (D-110)

uran.work одоо Clerk-ийн **development** instance-ийг ашиглаж байна: апп `uran-studio`, `app_3M2JKMGkGq92oXDfCyZfpdBxY2x`,
`desired-hermit-1455`. Тэнд 100/100 хэрэглэгч байгаа тул шинэ хүн бүртгүүлж чадахгүй. Нууц үг болон имэйлээр нэвтрэх сонголт
унтраалттай, зөвхөн Google ашигладаг.

**Дүрэм:** ⚠ тэмдэгтэй алхам production-ий өгөгдлийг өөрчилдөг. Тиймээс эзэмшигчийн зөвшөөрөлтэйгээр, тэр өөрөө ажиллуулна.
Нууц түлхүүрийг чат, лог, git-д бичихгүй.

## 1. Production instance (Clerk Dashboard)
1. `uran-studio` → **Create production instance** → «Clone development settings» сонголтоор үүсгэнэ. Домэйн нь `uran.work`.
2. Dashboard-ын жагсаасан DNS бичлэгүүдийг uran.work-ийн DNS-д нэмнэ: `clerk.`, `accounts.`, `clkmail.`, `clk._domainkey.`,
   `clk2._domainkey.`. Домэйн ногоон болж, SSL олгогдтол хүлээнэ.
3. **Google:** Google Cloud Console → OAuth client (Web application):
   - Authorized JavaScript origin: `https://uran.work`
   - Redirect URI: Clerk Dashboard → SSO → Google хэсэгт заасан хаяг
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
1. Vercel → Settings → Environment Variables:
   - **Production:** `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_…`, `CLERK_SECRET_KEY=sk_live_…`
   - **Preview:** `pk_test_…`/`sk_test_…` хэвээр
2. Production-ийг redeploy хийнэ. Түлхүүр буруу байвал build зогсоно (`clerkKeyProblem`).
3. Deploy дууссаны дараа 4-р алхмын `--apply`-г **дахин** ажиллуулна. Энэ нь хуучин сайтын хоорондох хугацаанд хуучин ID-аар
   бичсэн мөрүүдийг нэгтгэнэ.
4. Admin эрх шилжээгүй бол: `node --env-file=<prod файл> scripts/grant-admin.mjs <имэйл>`.

## 6. Тест (production дээр)
- [ ] Шинэ хүн Google-ээр бүртгүүлнэ (Chrome, Safari)
- [ ] Хуучин хэрэглэгч нэвтэрнэ → onboarding асуулт дахин гарахгүй байх ёстой; admin-ий гишүүдийн хуудсанд түүхээрээ гарна
- [ ] Admin нэвтэрч `/admin` нээгдэнэ
- [ ] Гарах (UserButton → Sign out), дахин нэвтрэх
- [ ] Утас: iPhone Safari, Android Chrome; Instagram-ын браузерт зөвлөгөө гарч, «Chrome-оор нээх» товч ажиллана
- [ ] Хуудасны HTML-д `pk_test_` болон `accounts.dev` байхгүй байна

## Буцаах
1. Vercel-ийн өмнөх deploy-г **Promote to Production** хийнэ. Production-ий env-д dev түлхүүрийг буцааж тавина.
2. `node --env-file=<файл> scripts/remap-clerk-ids.mjs --reverse .clerk/remap/<цаг>.json` → dry run-аар шалгаад `--apply`.
   Эсвэл `pg_restore`-оор 2-р алхмын нөөцөөс сэргээнэ.
3. Шаардлагатай бол импортыг устгана: `clerk migrate undo <import-run-id> --app … --instance prod`.
   Dev instance хөндөгдөөгүй тул хуучин бүртгэлүүд хэвээр байна.
