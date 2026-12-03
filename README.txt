================================================================
  BK TRADERS - Wholesale Distribution Website
  Your Trusted Wholesale Supply Partner
================================================================

Thank you for downloading the BK Traders website!

This folder contains a complete, ready-to-use static website
built with plain HTML5, CSS3 and vanilla JavaScript. There is
NO backend, NO framework, and NO build step required. Just open
it in a browser or upload it to any free static host.

----------------------------------------------------------------
1. WHAT'S INSIDE
----------------------------------------------------------------
bk-traders-website/
  index.html          <- page structure
  style.css           <- all styling (navy blue + gold theme)
  script.js           <- products config, cart, WhatsApp ordering
  assets/
    images/
      sunlight-soap.jpg     <- Sunlight Soap 30g
      chebut-tea-50g.jpg    <- Chebut Tea 50g
      chebut-tea-100g.jpg   <- Chebut Tea 100g
      mbogo-tea-25g.png     <- Mbogo Tea 25g
      sossi-brown-35g.jpg  <- Sossi Brown 35g
      hero-bg.jpg           <- hero background photo
  README.txt          <- this file

----------------------------------------------------------------
2. QUICK START - VIEW IT LOCALLY
----------------------------------------------------------------
EASIEST WAY (no tools needed):
  Double-click  index.html  to open it in your web browser.
  (Cart + WhatsApp work fully; localStorage works best when
   served from a server rather than a file:// URL.)

RECOMMENDED WAY (best for testing cart persistence):
  Use any tiny static server. Examples:

  Using Python (already installed on most computers):
      Open a terminal in this folder and run:
          python3 -m http.server 8000
      Then open http://localhost:8000 in your browser.

  Using Node.js:
      npx serve .
      Then open the URL it prints.

----------------------------------------------------------------
3. SET YOUR BUSINESS DETAILS (IMPORTANT - DO THIS FIRST)
----------------------------------------------------------------
Open  script.js  in any text editor (Notepad, VS Code, etc.)
and find the section near the top called "BUSINESS CONFIG":

    const BUSINESS_CONFIG = {
      name: "BK Traders",
      tagline: "Your Trusted Wholesale Supply Partner",
      whatsappNumber: "254700000000",   // <-- CHANGE THIS
      phoneDisplay: "+254 700 000 000", // <-- CHANGE THIS
      email: "info@bktraders.co.ke",     // <-- CHANGE THIS
      location: "Kenya",
    };

  - whatsappNumber: your full WhatsApp number in international
    format, DIGITS ONLY (no +, spaces or dashes).
    For Kenya: drop the leading 0 and add 254.
    Example: 0712 345 678  ->  254712345678
  - phoneDisplay: how the number should appear on the page.
  - email: your business email.
  - All 4 WhatsApp buttons use whatsappNumber automatically.

----------------------------------------------------------------
4. ENTER YOUR PRODUCT PRICES
----------------------------------------------------------------
Prices are intentionally left at 0 (I did not invent prices).

In  script.js , find the PRODUCTS array (just below the
business config). Each product has a "price" field:

    {
      id: "sunlight-soap-30g",
      name: "Sunlight Soap",
      desc: "Sunlight 30g",
      pack: "1 Dozen",
      image: "assets/images/sunlight-soap.jpg",
      price: 0,    // <-- type your wholesale price here, e.g. 150
    },

  While price is 0:
    - The card shows "Price on request"
    - The cart total shows "To be confirmed"
    - The WhatsApp message lists each price as "TBC"
  Once you type a real number (e.g. 150):
    - The card shows "KES 150"
    - The cart sums qty x price automatically
    - The WhatsApp message includes the proper total

----------------------------------------------------------------
5. ADD OR REPLACE PRODUCT IMAGES
----------------------------------------------------------------
TO REPLACE an image:
  1. Put your photo in  assets/images/  (use .jpg or .png)
  2. In script.js, update that product's "image" path, e.g.
        image: "assets/images/sunlight-soap.jpg",
  Photos are auto-cropped to fit; roughly square or portrait
  photos look best.

TO ADD A NEW PRODUCT:
  1. Drop the image into  assets/images/
  2. In the PRODUCTS array, copy any { ... } block and give it
     a unique "id", then set the name/desc/pack/image/price.

TO CHANGE the hero (top banner) image:
  Just overwrite  assets/images/hero-bg.jpg  with another
  photo of the same name.

NOTE on current images:
  - Sunlight Soap and Mbogo Tea are genuine brand photos.
  - Chebut Tea (50g & 100g) and Sossi Brown are clean,
    professionally-designed placeholders because genuine
    web images were not available. Replace them with your
    own real product photos whenever you are ready.
  - The Mbogo photo is a 250g pack; swap it for a real 25g
    photo when you have one.

----------------------------------------------------------------
6. HOW THE CART & WHATSAPP ORDER WORKS
----------------------------------------------------------------
  - Click "Add to Cart" on any product. The cart count in the
    header updates.
  - Click the cart icon to open the order drawer.
  - Use + / - to change quantities, or "Remove" to delete.
  - Fill in your Shop Name, Phone Number and Delivery Location.
    (Additional Instructions are optional.)
  - Click "Place Order via WhatsApp".
  - This opens WhatsApp with a pre-filled message containing:
        - BK Traders business name
        - Customer name, phone, location
        - Every product with quantity + price
        - The order total
        - Any extra instructions
  - The customer presses "Send" inside WhatsApp to actually
    send the order. Nothing is sent until they press Send.
  - The cart is saved in the browser (localStorage), so it
    survives a page refresh.

----------------------------------------------------------------
7. PUBLISH ONLINE (free hosting)
----------------------------------------------------------------
This whole folder is the website. You only upload THIS folder's
contents (index.html, style.css, script.js, assets/) - NOT a
Next.js project.

OPTION A - GitHub Pages (free):
  1. Create a new repository on github.com
  2. Upload ALL the files from this folder to the repo root
     (so index.html sits at the repo root, not inside a subfolder)
  3. In the repo: Settings -> Pages -> Source: Deploy from a
     branch -> Branch: main / root -> Save
  4. Your site goes live at
     https://<your-username>.github.io/<repo-name>/

OPTION B - Netlify (free, fastest):
  1. Go to https://app.netlify.com/drop
  2. Drag this entire "bk-traders-website" folder onto the page
  3. Netlify gives you a live URL instantly
  (Or connect your Git repo and set Publish directory to the
   folder that contains index.html.)

OPTION C - any other static host (Vercel, Cloudflare Pages,
Surge.sh, etc.) - same idea: upload the folder contents.

----------------------------------------------------------------
8. CUSTOMISING THE LOOK (optional)
----------------------------------------------------------------
  - Brand colours live at the top of style.css in the :root
    section (--navy-800, --gold, etc.).
  - Fonts load from Google Fonts (Poppins + Inter).
  - The floating WhatsApp button, sticky header and sticky
    footer are all handled in CSS - no JavaScript needed.
  - Mobile menu opens automatically on screens under 860px.

----------------------------------------------------------------
9. TROUBLESHOOTING
----------------------------------------------------------------
  - Cart doesn't persist after refresh?
      You're probably opening index.html as a file:// URL.
      Use a local server (see step 2) - localStorage works
      reliably only when served over http.
  - WhatsApp doesn't open?
      Check whatsappNumber is digits only (no + or spaces)
      and starts with the country code (254 for Kenya).
  - Prices show "TBC" / "Price on request"?
      That means a product's price is still 0 in script.js.
      Enter a real number (see step 4).

================================================================
  (c) 2026 BK Traders. All Rights Reserved.
  Built as a lightweight static site - easy to update, cheap
  to host, and ready to grow with your business.
================================================================
