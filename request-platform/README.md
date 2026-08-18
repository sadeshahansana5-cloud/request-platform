# RequestHub — සාමාන්‍ය ඉල්ලීම් සහ ප්‍රජා වේදිකාව

Software, Games, Movies, Services හෝ ඕනෑම දෙයක් ඉල්ලීමට, upvote කිරීමට, තත්ත්වය (status) නිරීක්ෂණය කිරීමට සහ සාකච්ඡා කිරීමට ඉඩ දෙන නවීන, mobile-first ප්‍රජා වේදිකාවකි. **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion** සහ **MongoDB (Mongoose)** මත ගොඩනගා ඇති අතර, **Vercel** එකට instant deploy කිරීම සඳහා සූදානම්ව ඇත.

---

## 📌 මූලික විශේෂාංග

- 📝 **ඉල්ලීම් පද්ධතිය** — Category, Tags, විස්තර සහ media links සමඟ ඕනෑම දෙයක් ඉල්ලීම
- 🔗 **Shareable Link** — සෑම ඉල්ලීමකටම `/request/[id]` ආකාරයේ unique link එකක්, Telegram/WhatsApp share button සමඟ
- 👍 **Upvote පද්ධතිය** — ජනප්‍රිය ඉල්ලීම් ඉහළට ගෙන ඒම
- 🏷️ **Status Badges** — Pending / In Progress / Completed / Rejected
- 💬 **Nested Comments** — reply කළ හැකි සාකච්ඡා පද්ධතියක්
- 🔍 **Search, Filter & Pagination** — instant search, category filter, sort (Latest / Popular / Discussed)
- 👤 **User Dashboard** — තමන්ගේ ඉල්ලීම් සහ upvote කළ ඒවා නිරීක්ෂණය කිරීම
- 📢 **Advertisement පද්ධතිය** — Admin විසින් සම්පූර්ණයෙන් කළමනාකරණය කරන banner/sponsored ads
- 🛠️ **Admin Dashboard** — Analytics, request management, ad management
- 🔐 **Email + OTP Authentication** — ලියාපදිංචි වීමේදී සහ login වීමේදී OTP verification
- 🌗 **Dark / Light Mode** — Glassmorphism UI, gradient accents, glowing borders
- 📱 **Mobile-First** — Touch-friendly, smooth animations, bottom navigation bar

> **සටහන:** මුළු website එකේම UI, කේතය (code), සහ content ඔක්කොම **English** භාෂාවෙන් තිබෙනවා — මෙම README එක පමණයි සම්පූර්ණයෙන් සිංහලෙන් ලියා ඇත්තේ.

---

## 🗂️ ව්‍යාපෘති ව්‍යුහය (Project Structure)

```
request-platform/
├── src/
│   ├── app/
│   │   ├── page.tsx                  → මුල් පිටුව (Feed)
│   │   ├── login/, register/         → Auth pages (OTP සමඟ)
│   │   ├── submit/                   → අලුත් ඉල්ලීමක් යැවීම
│   │   ├── request/[id]/             → ඉල්ලීමේ විස්තර පිටුව
│   │   ├── profile/                  → User Dashboard
│   │   ├── admin/, admin/login/      → Admin Dashboard
│   │   └── api/                      → සියලුම API routes (auth, requests, comments, ads, admin)
│   ├── components/                   → Navbar, RequestCard, CommentSection, AdBanner, ආදිය
│   └── lib/
│       ├── db.ts                     → MongoDB connection
│       ├── auth.ts                   → JWT session helpers
│       ├── mail.ts                   → OTP email යැවීම (Nodemailer)
│       ├── utils.ts                  → shared helpers
│       └── models/                   → Mongoose schemas (User, Request, Comment, Ad, Otp)
├── .env.example                      → අවශ්‍ය environment variables list එක
├── package.json
└── tailwind.config.ts
```

---

## ⚙️ 1 වන පියවර — Local Setup

### අවශ්‍ය දේවල් (Prerequisites)
- Node.js 18+ ස්ථාපනය කර තිබිය යුතුය
- MongoDB Atlas account එකක් (හෝ local MongoDB)
- Email යැවීම සඳහා SMTP account එකක් (Gmail App Password, Resend, Brevo, ආදිය)

### පිටපත බාගත කර dependencies install කිරීම

```bash
git clone <ඔබේ-github-repo-url>
cd request-platform
npm install
```

### Environment Variables සකසන ආකාරය

`.env.example` ගොනුව `.env` ලෙස copy කරන්න:

```bash
cp .env.example .env
```

ඉන්පසු `.env` ගොනුව විවෘත කර පහත අගයන් ඔබේම දත්ත වලින් පුරවන්න:

| Variable | විස්තරය |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string එක (Database Access → Connect) |
| `JWT_SECRET` | දිගු, අහඹු (random) අකුරු පේළියක් — session token sign කිරීමට |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Admin Dashboard එකට login වීමට යොදාගන්නා credentials |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` | OTP email යැවීමට SMTP සේවාවේ දත්ත |
| `SMTP_FROM` | Email එකේ "From" නමයි ලිපිනයයි |
| `NEXT_PUBLIC_APP_URL` | Deploy කළ පසු site එකේ URL එක (local dev සඳහා `http://localhost:3000`) |

> ⚠️ **වැදගත්:** `.env` ගොනුව කිසිවිටෙකත් GitHub වෙත push නොකරන්න. එය `.gitignore` එකේ දැනටමත් ඇතුළත් කර ඇත.

### Development Server එක Run කිරීම

```bash
npm run dev
```

`http://localhost:3000` විවෘත කර site එක බලන්න.

---

## 🐙 2 වන පියවර — GitHub වෙත Push කිරීම

1. [github.com/new](https://github.com/new) වෙත ගොස් අලුත් repository එකක් සාදන්න (public හෝ private).
2. පහත commands ඔබේ project folder එක තුළ run කරන්න:

```bash
git init
git add .
git commit -m "Initial commit - RequestHub platform"
git branch -M main
git remote add origin https://github.com/<ඔබේ-username>/<repo-name>.git
git push -u origin main
```

> `.env` ගොනුව push වන්නේ නැති බව `git status` එකෙන් තහවුරු කරගන්න.

---

## ▲ 3 වන පියවර — Vercel වෙත Deploy කිරීම

1. [vercel.com](https://vercel.com) වෙත ගොස් GitHub account එකෙන් login වන්න.
2. **"Add New → Project"** තෝරා, ඔබ දැන් push කළ GitHub repository එක import කරන්න.
3. Framework Preset එක **Next.js** ලෙස auto-detect වේවි — වෙනස් කිරීමක් අවශ්‍ය නැත.
4. **Environment Variables** කොටසට ගොස්, ඔබේ `.env` ගොනුවේ තිබූ සියලුම variables එකින් එක එකතු කරන්න:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`
   - `NEXT_PUBLIC_APP_URL` (Vercel දෙන domain එක, උදා: `https://your-app.vercel.app`)
   - `NEXT_PUBLIC_APP_NAME`
5. **"Deploy"** බොත්තම click කරන්න. විනාඩි කිහිපයකින් site එක live වේවි.
6. Deploy වූ පසු, `NEXT_PUBLIC_APP_URL` variable එක Vercel දුන් සත්‍ය domain එකට update කර, **Redeploy** කරන්න (shareable links නිවැරදිව ක්‍රියා කිරීමට).

### MongoDB Atlas → Vercel සම්බන්ධතාවය

MongoDB Atlas dashboard එකේ **Network Access** කොටසට ගොස්, Vercel serverless functions වලට සම්බන්ධ විය හැකි වන පරිදි `0.0.0.0/0` (Allow access from anywhere) එකතු කරන්න. එසේ නොකළහොත් database connection errors ලැබේවි.

---

## 🔑 Admin Dashboard වෙත ප්‍රවේශය

Deploy කිරීමෙන් පසු:

```
https://your-app.vercel.app/admin/login
```

වෙත ගොස්, `.env` (Vercel Environment Variables) හි ඇතුළත් කළ `ADMIN_EMAIL` සහ `ADMIN_PASSWORD` යොදාගෙන login වන්න.

---

## 🧪 OTP Email Testing සම්බන්ධව

- Gmail භාවිතා කරන්නේ නම්, සාමාන්‍ය password එක නොව **App Password** එකක් සාදා `SMTP_PASSWORD` ලෙස යොදන්න (Google Account → Security → 2-Step Verification → App Passwords).
- Production සඳහා [Resend](https://resend.com), [Brevo](https://brevo.com), හෝ [Postmark](https://postmarkapp.com) වැනි transactional email සේවාවක් යොදාගැනීම නිර්දේශිතයි — Gmail SMTP සීමා (rate limits) ඇති බැවිනි.

---

## 🛡️ ආරක්ෂාව සම්බන්ධ සටහන්

- Passwords `bcryptjs` භාවිතයෙන් hash කර database එකේ ගබඩා වේ.
- Session/Auth `JWT` tokens `httpOnly` cookies ලෙස ගබඩා වන අතර, client-side JavaScript වලට කියවිය නොහැක.
- Admin dashboard එකට user session cookie එකෙන් ප්‍රවේශ විය නොහැක — වෙනම admin cookie එකක් යොදාගනී.
- කිසිදු secret key එකක් source code එකේ hardcode කර නැත — සියල්ල `.env` හරහා පමණි.

---

## 📄 License

මෙම project එක ඔබේ පුද්ගලික හෝ වාණිජ භාවිතය සඳහා නිදහසේ යොදාගත හැක.
