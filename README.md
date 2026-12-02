# Digital Training Centre website

This folder is the whole website. It is plain HTML, CSS and one small script.
There is nothing to install and nothing to build.

## What is in here

- `index.html` is the home page.
- `features.html` shows all seven areas on one page.
- `sales.html`, `people.html`, `delivery.html`, `reporting.html`,
  `simulated-patient.html`, `e-learning.html` and `integrations.html` are the
  pages for each area. They are reached from Features.
- `licence.html` is the Licence page (`prices.html` only sends old links there).
- `story.html` is the Story page. It holds the piece about the live quiz.
- `404.html` is shown when someone opens an address that does not exist.
- `assets/site.css` is the design. `assets/site.js` runs the phone menu, the
  "Book a demo" panel and the small movements as you scroll. `assets/img/` holds the pictures.
- `.nojekyll` tells GitHub to publish the files exactly as they are.

## Put it on GitHub Pages

A desktop or laptop browser is the easiest way, because you can drag folders.

1. Sign in at https://github.com and choose **New repository** (the **+** at the top right).
2. Give it a name, for example `dtc-website`. Choose **Public**.
   (Private also works, but only on a paid GitHub plan.) Press **Create repository**.
3. Unzip `dtc-website.zip` on your computer.
4. On the new repository page press **uploading an existing file**
   (or **Add file > Upload files**).
5. Open the unzipped folder, select everything inside it, and drag it all onto
   the GitHub page. Dragging keeps the `assets` folder and its `img` folder as
   folders, which the site needs.
6. Wait for the upload to finish, then press **Commit changes**.
7. Go to **Settings > Pages**. Under **Build and deployment** choose
   **Deploy from a branch**. Pick the branch **main** and the folder **/ (root)**.
   Press **Save**.
8. Wait a minute or two and refresh the page. GitHub shows the link, which
   looks like `https://your-name.github.io/dtc-website/`.

### If you are on an iPad

The iPad upload button picks files, not folders, so the `assets` folder can be
lost. If you can, do the first upload from a computer. If you only have an iPad:

1. Upload the files in the top folder first (the `.html` files and `README.md`).
2. Press **Add file > Create new file**. In the name box type
   `assets/img/temp.txt`, type any word in the big box and commit. This makes
   the two folders.
3. Open the `assets` folder on GitHub and upload `site.css` and `site.js` into it.
4. Open `assets/img` and upload all the pictures into it. Then delete `temp.txt`.

The `.nojekyll` file can be hidden on some devices. If you cannot see it, leave
it out. The site still works without it.

## Changing the words

Open a page on GitHub, press the pencil, change the text between the tags and
press **Commit changes**. The live site updates in a minute or two.

The header, the footer and the "Book a demo" panel are repeated in every page.
If you change one of them, change it in every `.html` file. The menu has four
items: Home, Features, Licence and Story. The seven area pages also have a second
row that lists the areas. The email address
appears twice in each page.

## Using your own address later (optional)

The site can be shown at `www.digitaltrainingcentre.com` instead of the
github.io link.

1. In **Settings > Pages**, type `www.digitaltrainingcentre.com` under
   **Custom domain** and save. GitHub adds a small file called `CNAME`.
2. Where the domain is managed, change the `www` record to a CNAME that points
   to `your-name.github.io`.

Take care with step 2. The live website is at that address today, and changing
the record moves visitors to this site straight away. Check the github.io link
first, and leave any email (MX) records alone.

## What the site does not do

No forms send data anywhere, and there are no cookies, analytics or tracking
scripts. The only outside file is the Inter font from Google Fonts.
