# 少女织物社 · 情绪收集罐 — setup guide

Files:
- `index.html`: the public page. People write notes, get a 取件码 (pickup code), check their replies and read the 回信墙 (reply wall).
- `admin.html`: your private 社长办公室. You log in, pick 🩷 / 🩵 / 💛, write your reply and choose whether to make it public.
- `config.js`: your Supabase keys, the three characters' names, colors and sign-offs, and the mood boxes.
- `setup.sql`: creates the database and its security rules.
- `style.css`, `api.js`, `shared.js`: the site's styles and code. You don't need to edit these.
- `assets/`: optional images (see step 5).

## 0. Preview first (no setup needed)
Open `index.html` in your browser. While `config.js` is still empty, the site runs in **demo mode**: notes are saved only on your computer, so you can try everything. `admin.html` lets you in without a password in demo mode.

## 1. Create a free Supabase project
1. Go to https://supabase.com, sign up and click **New project**. Pick any name and password, and choose a region close to your visitors (for example Singapore).
2. Wait about a minute for the project to finish setting up.

## 2. Create the database
1. In your project, open **SQL Editor**, then **New query**.
2. Open `setup.sql` and replace **both** `YOUR_EMAIL@example.com` with the email you'll use to log in to the admin page.
3. Paste the whole file into the editor and click **Run**. It should say "Success".

## 3. Create your admin login (and lock it)
1. Go to **Authentication**, then **Users**, then **Add user**, then **Create new user**. Use the same email as in step 2, set a password and tick **Auto Confirm User**.
2. Go to **Authentication**, then **Sign In / Providers**, and turn **off** "Allow new users to sign up". This way nobody else can make an account.

## 4. Connect the site
1. Go to **Project Settings**, then **API** (or **Data API**). Copy the **Project URL** and the **anon / publishable** key.
2. Paste both into `config.js`.
   ⚠️ Never paste the `service_role` / secret key. That one is like a master key.

## 5. (Optional) Add your own drawings
Save transparent PNGs into the `assets/` folder with **exactly** these names. Any slot without a file just disappears, so you can add them one at a time.

| File | Where it shows | Suggested size |
|---|---|---|
| `header.png` | above the title | about 1200px wide |
| `note-top.png` | peeking over the top of the sticky note (replaces the 3 yarn balls) | about 600 × 200px |
| `note-corner.png` | a "sticker" on the note's top-left corner | about 300 × 300px |
| `note-bottom-left.png` | empty space in the bottom-left of the note | about 400px tall |
| `note-bottom-right.png` | empty space next to the 放进罐子 stamp | about 300px tall |
| `pink.png`, `blue.png`, `yellow.png` | each character's little head: on the 想让谁回信 buttons, on replies and in your admin page | about 200 × 200px |

Tip: crop the PNGs tightly around the drawing, with no extra transparent border, so they sit nicely.

## Renaming the characters
Open `config.js` and edit `name`, `role` and `sign` (the sign-off under each reply) for each character. Then update it on GitHub (see "Making changes later" in step 6). Old replies update to the new names automatically.

## 6. Put it online (GitHub + Cloudflare Pages)
**A. Upload the files to GitHub**
1. Sign up at https://github.com, click **+** in the top right, then **New repository**. Name it something like `emotion-jar`, keep it **Public** and click **Create repository**.
2. On the new page, click **uploading an existing file**.
3. Open your `emotion-jar` folder, select **everything inside it** (Ctrl+A), not the folder itself, and drag it onto the page. The `assets` and `vendor` folders come along too.
4. Scroll down and click **Commit changes**.

**B. Publish with Cloudflare Pages**
1. Sign up at https://dash.cloudflare.com, then go to **Workers & Pages**, then **Create**, then the **Pages** tab, then **Connect to Git**.
2. Connect your GitHub account and pick the `emotion-jar` repository.
3. Build settings: Framework preset **None**, leave the build command **empty** and set the output directory to `/`. Click **Save and Deploy**.
4. After about a minute you get a link like `https://emotion-jar.pages.dev`.
- Your public link is `https://emotion-jar.pages.dev/`.
- Your admin page is `https://emotion-jar.pages.dev/admin.html`. Don't post this one. It's protected by your password anyway.

**Making changes later:** on GitHub, open the file (for example `config.js`) and click ✏️ to edit, or use **Add file**, then **Upload files** to replace pictures. Commit, and Cloudflare updates the site by itself within a minute or two.

The anon key in `config.js` is visible to anyone on a public repo. That's normal, because it's meant to be public, and the database rules from `setup.sql` protect the notes. Never put the service_role key there.

*(Simpler alternative: GitHub Pages. In your repo, go to Settings, then Pages, set the source to the `main` branch and click Save. It's often slower in mainland China, though.)*

## Notes
- **Privacy:** visitors can only see their own note (with its pickup code) and replies you made public. Only your login can read everything. This was tested.
- **Spam:** the jar accepts at most 20 notes per minute in total, and there's a hidden trap field for bots. If someone floods it, delete the junk notes in the admin page.
- **Heavy notes:** the admin page puts a ⚠ on notes that mention self-harm or suicide. For those, step out of character, reply sincerely and point them to 12356 (120 / 110 in an emergency). You don't have to carry those alone, so talk to someone you trust too.
- **Mainland China:** overseas services can be slow or unreachable from some mainland networks. Before you share the link, test it from a phone on a mainland network with **no VPN**: put a note in the jar *and* check its 取件码. The database library is bundled in `vendor/`. The handwriting font comes from a CDN, and if that's blocked the page simply uses the system's 楷体 instead.
- **Free plan:** free Supabase projects pause after about a week with no activity. Open the Supabase dashboard and click "Restore" if that happens.
