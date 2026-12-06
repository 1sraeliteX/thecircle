(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const read = (key, fallback) => { try { const value = JSON.parse(localStorage.getItem(`circlers:${key}`)); return value ?? fallback; } catch { return fallback; } };
  const save = (key, value) => { try { localStorage.setItem(`circlers:${key}`, JSON.stringify(value)); } catch { alert('Browser storage is full. Try a smaller image.'); } };
  const hashPassword = async password => {
    if (!globalThis.crypto?.subtle) return null;
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
    return [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  };
  const productsSeed = [
    {id:'circle-starter',name:'Circle Starter',description:'A welcoming home for your first community and the people who make it yours.',price:12,category:'Membership',image:'',active:true},
    {id:'gathering-pass',name:'Gathering Pass',description:'Access to our community meetups, workshops, and shared experiences.',price:24,category:'Events',image:'',active:true},
    {id:'field-notes',name:'The Circle Field Notes',description:'A beautifully practical guide to building thoughtful communities together.',price:18,category:'Goods',image:'',active:true}
  ];
  const defaultEvents = [
    {id:'welcome-night',title:'The Circlers Welcome Night',date:'2026-12-12',location:'Online gathering',description:'Meet fellow members, share what brings you here, and find your first circle.'},
    {id:'makers-hour',title:'Community Makers Hour',date:'2026-12-19',location:'Online workshop',description:'Bring one idea and leave with a few new collaborators.'}
  ];
  const data = {
    products:read('products', productsSeed), users:read('users', []), orders:read('orders', []),
    announcements:read('announcements', [
      {id:'hello',title:'Welcome to thecirclers — find your people and make good things happen.',link:'#about'},
      {id:'launch',title:'Explore upcoming gatherings and meet your next collaborators.',link:'#events'}
    ]), events:read('events', defaultEvents), cart:read('cart', []), current:read('current', null), site:read('site', {}),
    contentNotices:read('contentNotices', []), seen:read('seen', {})
  };
  const homeDefaults = {
    brandName:document.querySelector('header nav a[aria-label="thecirclers home"] span')?.textContent||'thecirclers',
    heroEyebrow:$('#hero-eyebrow')?.textContent||'A place to find your people',
    heroTitle:$('#hero-title')?.innerText.replace(/\n/g,'\n')||'Find your circle.\nMake something matter.',
    heroSubtitle:$('#hero-subtitle')?.textContent||'A calmer way to meet people who care about the same things you do.',
    promoTitle:$('#promo-title')?.textContent||'Bring your people a little closer.',
    promoCopy:$('#promo-copy')?.textContent||'Create a space for shared interests, bright ideas, and the next thing you make together.',
    featureEyebrow:$('#feature-eyebrow')?.textContent||'Your circle, your way',
    featureTitle:$('#feature-title')?.textContent||'A space that feels like yours.',
    featureCopy:$('#feature-copy')?.textContent||'Give your community a welcoming home, set a rhythm that works, and keep the conversation moving without the noise.',
    shopEyebrow:$('#home-shop .eyebrow')?.textContent||'A little something for your circle',
    shopTitle:$('#home-shop-title')?.textContent||'From the community.',
    buildEyebrow:$('#build-eyebrow')?.textContent||'Made for together',
    buildTitle:$('#build-title')?.textContent||'Build around what brings you together.',
    buildCopy:$('#build-copy')?.textContent||'A flexible set of spaces and tools for the interests, ideas, and plans worth sharing.',
    stepperTitle:$('#stepper-title')?.innerText||'Bring it all together.',
    stepperCopy:$('#stepper-copy')?.textContent||'Start with a spark. Add the right people and a few thoughtful tools. The rest is yours to shape.',
    assistantTitle:$('#assistant-title')?.innerText||'A little help finding your next step.',
    assistantCopy:$('#assistant-copy')?.textContent||'Get a hand organizing ideas, finding useful threads, and keeping your circle moving. You set the direction.',
    securityTitle:$('#security-title')?.innerText||'Community, with care built in.',
    securityCopy:$('#security-copy')?.textContent||'Clear controls and thoughtful defaults help your circle feel welcoming, private, and ready for the right conversations.',
    panel02Eyebrow:$('#panels-0-label')?.textContent||'More than a feed',
    panel02Title:$('#panel-blue-title')?.innerText||'A little less scrolling.\nA lot more belonging.',
    panel02Copy:$('#panels-0-copy')?.textContent||'Make room for conversations with a point of view, and people who are glad you showed up.',
    panel03Eyebrow:$('#panels-1-label')?.textContent||'Gather with intention',
    panel03Title:$('#panel-teal-title')?.innerText||'The best ideas\nhappen in good company.',
    panel03Copy:$('#panels-1-copy')?.textContent||'Bring a spark, invite your circle, and see what can grow when everyone has a place to contribute.',
    panel04Eyebrow:$('#panels-2-label')?.textContent||'Your own kind of space',
    panel04Title:$('#panel-navy-title')?.innerText||'Small circles.\nWide-open possibilities.',
    panel04Copy:$('#panels-2-copy')?.textContent||'From a shared hobby to a bold new project, make a home for the things you want to do together.',
    panel05Eyebrow:$('#panels-3-label')?.textContent||'A community, by design',
    panel05Title:$('#panel-split-title')?.innerText||'Different voices.\nOne shared direction.',
    panel05Copy:$('#panels-3-copy')?.textContent||'Find the people, perspectives, and momentum to turn a passing thought into a collective thing.'
  };
  const homepageImageSections = [
    {id:'02',title:'More than a feed — A little less scrolling. A lot more belonging.',selector:'.panel-blue'},
    {id:'03',title:'Gather with intention — The best ideas happen in good company.',selector:'.panel-teal'},
    {id:'04',title:'Your own kind of space — Small circles. Wide-open possibilities.',selector:'.panel-navy'},
    {id:'05',title:'A community, by design — Different voices. One shared direction.',selector:'.panel-split'},
    {id:'06',title:'Build around what brings you together.',selector:'#build article > div:first-child'},
    {id:'07',title:'Bring it all together.',selector:'#circles .mt-14 > div:last-child'},
    {id:'08',title:'A little help finding your next step.',selector:'#assistant .relative.mt-10'},
    {id:'09',title:'Community, with care built in.',selector:'.panel-security'}
  ];
  const homepageTextSections = [
    {id:'01',title:'Find your circle. Make something matter.',fields:[['heroEyebrow','Small heading',false],['heroTitle','Main headline',true],['heroSubtitle','Supporting text',true],['promoTitle','Welcome card title',false],['promoCopy','Welcome card text',true]]},
    {id:'02',title:'More than a feed',fields:[['panel02Eyebrow','Eyebrow',false],['panel02Title','Section headline',true],['panel02Copy','Supporting text',true]]},
    {id:'03',title:'Gather with intention',fields:[['panel03Eyebrow','Eyebrow',false],['panel03Title','Section headline',true],['panel03Copy','Supporting text',true]]},
    {id:'04',title:'Your own kind of space',fields:[['panel04Eyebrow','Eyebrow',false],['panel04Title','Section headline',true],['panel04Copy','Supporting text',true]]},
    {id:'05',title:'A community, by design',fields:[['panel05Eyebrow','Eyebrow',false],['panel05Title','Section headline',true],['panel05Copy','Supporting text',true]]},
    {id:'06',title:'Build around what brings you together.',fields:[['buildEyebrow','Section eyebrow',false],['buildTitle','Section headline',true],['buildCopy','Section description',true],['featureEyebrow','Feature-card eyebrow',false],['featureTitle','Feature-card title',true],['featureCopy','Feature-card text',true]]},
    {id:'07',title:'Bring it all together.',fields:[['stepperTitle','Section headline',true],['stepperCopy','Supporting text',true]]},
    {id:'08',title:'A little help finding your next step.',fields:[['assistantTitle','Section headline',true],['assistantCopy','Supporting text',true]]},
    {id:'09',title:'Community, with care built in.',fields:[['securityTitle','Section headline',true],['securityCopy','Supporting text',true]]}
  ];
  const currencyOptions = [['USD','US Dollar ($)'],['NGN','Nigerian Naira (₦)'],['GHS','Ghanaian Cedi (₵)'],['KES','Kenyan Shilling (KSh)'],['ZAR','South African Rand (R)'],['EUR','Euro (€)'],['GBP','British Pound (£)'],['INR','Indian Rupee (₹)'],['CAD','Canadian Dollar (C$)'],['AUD','Australian Dollar (A$)'],['JPY','Japanese Yen (¥)']];
  const routes = ['about','login','register','products','profile','events','announcements','cart','checkout','admin-login','admin'];
  const persist = key => save(key, data[key]);
  const setNotice = text => { const node = $('#app-notice'); if (node) node.textContent = text; };
  const currency = amount => {
    const raw = String(amount ?? '').trim();
    if (!raw) return '';
    if (!/^[-+]?\d+(\.\d+)?$/.test(raw)) return raw;
    const numeric = Number(raw);
    const code = data.site.currency || 'USD';
    if (numeric === 0) return 'Free';
    try { return new Intl.NumberFormat('en-US',{style:'currency',currency:code}).format(numeric); }
    catch { return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(numeric); }
  };
  const unreadCount = key => Math.max(0, data[key].length - (data.seen[key] ?? data[key].length));
  const markSeen = key => { if (data.seen[key] !== data[key].length) { data.seen[key] = data[key].length; persist('seen'); } };
  const activeProducts = () => data.products.filter(product => product.active !== false);
  const getProduct = id => data.products.find(product => product.id === id);
  const cartCount = () => data.cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = () => data.cart.reduce((sum, item) => {
    const price = getProduct(item.id)?.price;
    const numeric = typeof price === 'number' || /^[-+]?\d+(\.\d+)?$/.test(String(price ?? '').trim()) ? Number(price) : 0;
    return sum + numeric * item.quantity;
  }, 0);
  const dateLabel = value => value ? new Date(`${value}T12:00:00`).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}) : 'Date to be announced';
  const todayStr = () => new Date().toISOString().slice(0,10);
  const eventStatus = date => { if(!date) return 'upcoming'; const today=todayStr(); if(date<today) return 'past'; if(date>today) return 'upcoming'; return 'today'; };
  const eventStatusLabel = date => ({past:'Event has passed',today:'Happening today',upcoming:'Upcoming event'})[eventStatus(date)];
  const adminQuery = () => new URLSearchParams(location.hash.split('?')[1] || '');
  const adminEditId = () => adminQuery().get('edit');
  const adminEditLink = (tab,id) => `#admin?tab=${tab}&edit=${encodeURIComponent(id)}`;
  const adminTabLink = tab => `#admin?tab=${tab}`;
  const showAdminTab = tab => { const target=adminTabLink(tab); if(location.hash===target) render(); else location.hash=target; };
  const shell = (kicker,title,lead,content) => `<div class="app-wrap"><div class="app-topline"><div><p class="app-kicker">${safe(kicker)}</p><h1 class="app-title">${safe(title)}</h1>${lead ? `<p class="app-lead">${safe(lead)}</p>` : ''}</div></div>${content}</div>`;
  const productCard = product => `<article class="app-card app-product">${product.link ? `<a class="app-product-image" href="${safe(product.link)}" aria-label="Open link for ${safe(product.name)}">${product.image ? `<img src="${safe(product.image)}" alt="${safe(product.name)}">` : '<span aria-hidden="true">◉</span>'}</a>` : `<div class="app-product-image">${product.image ? `<img src="${safe(product.image)}" alt="${safe(product.name)}">` : '<span aria-hidden="true">◉</span>'}</div>`}<div class="app-product-body"><p class="app-kicker">${safe(product.category || 'The Circlers')}</p><h3>${safe(product.name)}</h3><p class="app-muted">${safe(product.description)}</p><p class="app-price">${currency(product.price)}</p><button class="app-btn primary" data-action="add-cart" data-id="${safe(product.id)}">Add to cart</button></div></article>`;
  const eventCard = event => `<article class="app-card app-event-card">${event.link ? `<a class="event-ticket-art" href="${safe(event.link)}" aria-label="Open link for ${safe(event.title)}">` : '<div class="event-ticket-art">'}${event.image?`<img class="event-ticket-image" src="${safe(event.image)}" alt="${safe(event.title)} event artwork">`:'<div class="event-ticket-placeholder" aria-hidden="true"><span>✳</span><span class="event-ticket-orbit"></span></div>'}<span class="event-ticket-label">THE CIRCLE GATHERING</span><span class="event-ticket-date"><strong>${safe(event.date ? new Date(`${event.date}T12:00:00`).getDate() : '—')}</strong><span>${safe(event.date ? new Date(`${event.date}T12:00:00`).toLocaleDateString(undefined,{month:'short',year:'numeric'}) : 'Coming soon')}</span></span>${event.link ? '</a>' : '</div>'}<div class="event-ticket-body"><div class="event-ticket-copy"><p class="app-kicker">${safe(event.location||'Community event')}</p><h3>${safe(event.title)}</h3><p class="app-muted">${safe(event.description||'Join the community for a shared experience.')}</p></div><div class="event-ticket-stub" aria-label="Event ticket"><span class="event-ticket-stub-label">ADMIT</span><strong>ONE</strong><span class="event-ticket-stub-code">✳ &nbsp; CIRCLE</span></div></div><div class="event-ticket-footer"><span><span class="event-ticket-dot status-${eventStatus(event.date)}" role="img" aria-label="${eventStatusLabel(event.date)}"></span>${safe(dateLabel(event.date))}</span><span>${safe(event.location||'Online')}</span>${event.price!==''&&event.price!=null?`<span class="event-ticket-price">${currency(event.price)}</span>`:''}<a href="#register" class="event-ticket-cta">Get details <span aria-hidden="true">↗</span></a></div></article>`;
  const empty = message => `<div class="app-card app-empty">${safe(message)}</div>`;
  const productList = () => activeProducts().length ? `<div class="app-grid">${activeProducts().map(productCard).join('')}</div>` : empty('No products are available yet. Check back soon.');
  const eventsList = () => data.events.length ? `<div class="app-list">${data.events.slice().sort((a,b) => (a.date || '').localeCompare(b.date || '')).map(eventCard).join('')}</div>` : empty('No events have been announced yet.');
  const aboutPage = () => shell('A place to belong','About us','We bring people together around shared interests, bright ideas, and the good things they can make together.',`<div class="app-grid"><article class="app-card"><p class="app-kicker">Our purpose</p><h3>Make belonging feel possible.</h3><p class="app-muted">The Circlers is a community-first space for finding people who care about the same things. We make it easier to meet, gather, learn, and turn a spark into something shared.</p></article><article class="app-card"><p class="app-kicker">How we work</p><h3>Small circles. Real connection.</h3><p class="app-muted">We believe thoughtful communities grow through welcoming spaces, useful events, clear communication, and the freedom to shape a circle around its people.</p></article><article class="app-card"><p class="app-kicker">Come say hello</p><h3>Your next circle starts here.</h3><p class="app-muted">Browse the shop, explore an event, or create an account to join the community.</p><div class="app-actions"><a class="app-btn primary" href="#products">Explore products</a><a class="app-btn" href="#register">Join us</a></div></article></div>`);
  const loginPage = () => shell('Welcome back','Login','Sign in to find your people and keep up with your circles.',`<div class="app-card app-auth"><div class="app-alert" id="app-notice" role="status" aria-live="polite"></div><button class="app-btn" type="button" data-action="google-login" style="width:100%"><strong aria-hidden="true">G</strong> Continue with Google</button><div class="app-divider">or use your email</div><form class="app-form" data-form="login"><label>Email address<input class="app-input" name="email" type="email" autocomplete="email" required></label><label>Password<span class="password-field"><input id="login-password" class="app-input" name="password" type="password" aria-label="Password" autocomplete="current-password" required minlength="6"><button class="password-toggle" type="button" data-action="toggle-password" aria-label="Show password" aria-pressed="false" aria-controls="login-password"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></span></label><button class="app-btn primary" type="submit">Login</button></form><p class="app-muted">New here? <a href="#register">Create an account</a></p><p class="app-muted"><a href="#admin-login">Admin sign in</a></p><p class="app-note">Google sign-in requires a configured Google Identity OAuth client and a secure authentication backend. This static demo does not authenticate with Google.</p></div>`);
  const registerPage = () => shell('Join the community','Create your account','A few details and you’re on your way to finding your circle.',`<div class="app-card app-auth"><div class="app-alert" id="app-notice" role="status" aria-live="polite"></div><button class="app-btn" type="button" data-action="google-login" style="width:100%"><strong aria-hidden="true">G</strong> Sign up with Google</button><div class="app-divider">or register with email</div><form class="app-form" data-form="register"><label>Your name<input class="app-input" name="name" autocomplete="name" required maxlength="80"></label><label>Email address<input class="app-input" name="email" type="email" autocomplete="email" required></label><label>Password<span class="password-field"><input id="register-password" class="app-input" name="password" type="password" aria-label="Password" autocomplete="new-password" required minlength="8"><button class="password-toggle" type="button" data-action="toggle-password" aria-label="Show password" aria-pressed="false" aria-controls="register-password"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></span></label><button class="app-btn primary" type="submit">Create account</button></form><p class="app-muted">Already have an account? <a href="#login">Login</a></p><p class="app-note">Google sign-in needs OAuth setup and a secure backend. Accounts in this static prototype are stored only in this browser.</p></div>`);
  const productsPage = () => {
    const query = new URLSearchParams(location.hash.split('?')[1] || '').get('q')?.trim() || '';
    const products = activeProducts().filter(product => !query || `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query.toLowerCase()));
    const list = products.length ? `<div class="app-grid">${products.map(productCard).join('')}</div>` : empty(query ? `No products match “${query}”.` : 'No products are available yet. Check back soon.');
    return shell('The shop','Products', query ? `Results for “${query}”.` : 'Explore memberships, gatherings, and goods from the Circlers community.', list);
  };
  const profilePage = () => {
    if (!data.current || data.current.role !== 'user') return shell('Your account','Your profile','Sign in to view your account and purchases.',`<div class="app-card"><p class="app-muted">You’re not signed in yet.</p><div class="app-actions"><a class="app-btn primary" href="#login">Login</a><a class="app-btn" href="#register">Register</a></div></div>`);
    const orders = data.orders.filter(order => order.email === data.current.email);
    return shell('Your account','Profile',`Signed in as ${data.current.email}.`, `<div class="app-grid"><article class="app-card"><p class="app-kicker">Member</p><h3>${safe(data.current.name)}</h3><p class="app-muted">${safe(data.current.email)}</p><button class="app-btn danger" data-action="logout">Log out</button></article><article class="app-card"><p class="app-kicker">Your purchases</p><h3>${orders.length} order${orders.length === 1 ? '' : 's'}</h3><p class="app-muted">View your order history below.</p></article></div><h2 class="app-section-title" style="margin:38px 0 16px">Order history</h2>${orders.length ? `<div class="app-list">${orders.map(order => `<article class="app-card"><div class="app-list-row"><strong>Order ${safe(order.id)}</strong><span>${currency(order.total)}</span></div><p class="app-muted">${safe(dateLabel(order.date))} · ${order.items.map(item => `${safe(item.name)} × ${item.quantity}`).join(', ')}</p></article>`).join('')}</div>` : empty('Your completed orders will appear here.')}`);
  };
  const announcementsPage = () => shell('Community updates','Announcements','The latest notes and updates from the Circlers team.',data.announcements.length ? `<div class="app-list">${data.announcements.map(item => `<article class="app-card"><p class="app-kicker">Community update</p><h3>${safe(item.title)}</h3>${item.link ? `<a class="app-btn" href="${safe(item.link)}" style="margin-top:16px">Learn more</a>` : ''}</article>`).join('')}</div>` : empty('There are no announcements yet.'));
  const eventsPage = () => shell('Meet up','Events','Find a gathering, learn something new, and meet people who share your curiosity.',eventsList());
  const cartPage = () => {
    const lines = data.cart.map(item => { const product = getProduct(item.id); return product ? `<div class="app-list-row cart-item-row"><div class="cart-item-details">${product.image ? `<img class="cart-item-image" src="${safe(product.image)}" alt="${safe(product.name)}">` : '<span class="cart-item-image cart-item-image-empty" aria-hidden="true">◉</span>'}<div><strong>${safe(product.name)}</strong><p class="app-muted">${currency(product.price)} each</p></div></div><div class="app-actions" style="margin:0"><button class="app-btn" data-action="quantity" data-id="${safe(product.id)}" data-delta="-1" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button class="app-btn" data-action="quantity" data-id="${safe(product.id)}" data-delta="1" aria-label="Increase quantity">+</button><button class="app-btn danger" data-action="remove-cart" data-id="${safe(product.id)}">Remove</button></div></div>` : ''; }).join('');
    return shell('Your bag', 'Cart', 'Review your items before you continue.', data.cart.length ? `<div class="app-checkout-grid"><section class="app-card"><div class="app-list">${lines}</div></section><aside class="app-card"><p class="app-kicker">Order summary</p><div class="app-list-row"><span>Subtotal</span><strong>${currency(cartTotal())}</strong></div><p class="app-muted">Taxes and any delivery details are confirmed at checkout.</p><a class="app-btn primary" href="#checkout">Continue to checkout</a></aside></div>` : `${empty('Your cart is empty.')}<div class="app-actions"><a class="app-btn primary" href="#products">Browse products</a></div>`);
  };
  const checkoutPage = () => {
    if (!data.cart.length) return shell('Checkout','Nothing to check out','Your cart is empty.',`<div class="app-actions"><a class="app-btn primary" href="#products">Browse products</a></div>`);
    const current = data.current?.role === 'user' ? data.current : {};
    return shell('Almost there','Checkout','Confirm your contact details to place this demo order.',`<div class="app-checkout-grid"><form class="app-card app-form" data-form="checkout"><label>Full name<input class="app-input" name="name" value="${safe(current.name || '')}" required autocomplete="name"></label><label>Email address<input class="app-input" name="email" type="email" value="${safe(current.email || '')}" required autocomplete="email"></label><label>Order notes<textarea class="app-input" name="notes" placeholder="Anything we should know?"></textarea></label><button class="app-btn primary" type="submit">Place demo order · ${currency(cartTotal())}</button><p class="app-note">Demo checkout only: no payment is collected or processed. Connect a PCI-compliant payment provider before accepting real orders.</p></form><aside class="app-card"><p class="app-kicker">Order summary</p>${data.cart.map(item => { const product=getProduct(item.id); return product ? `<div class="app-list-row"><span>${safe(product.name)} × ${item.quantity}</span><strong>${currency(product.price*item.quantity)}</strong></div>` : ''; }).join('')}<div class="app-list-row"><strong>Total</strong><strong>${currency(cartTotal())}</strong></div></aside></div>`);
  };
  const adminLoginPage = () => shell('Restricted area','Admin login','Sign in to manage the demo store, members, updates, and events.',`<div class="app-card app-auth"><div class="app-alert" id="app-notice" role="status" aria-live="polite"></div><form class="app-form" data-form="admin-login"><label>Admin email<input class="app-input" name="email" type="email" required autocomplete="username"></label><label>Password<span class="password-field"><input id="admin-password" class="app-input" name="password" type="password" aria-label="Password" required autocomplete="current-password"><button class="password-toggle" type="button" data-action="toggle-password" aria-label="Show password" aria-pressed="false" aria-controls="admin-password"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></span></label><button class="app-btn primary" type="submit">Sign in to admin</button></form><p class="app-note">Prototype credentials: admin@thecirclers.demo / circle-admin. This client-side demo is not secure and must not be used for real administration.</p></div>`);
  const homepageFieldMarkup = (section,key,label,multiline) => {
    const saved=section.id==='01'?(data.site[key]??homeDefaults[key]):(data.site.sectionText?.[section.id]?.[key]??data.site[key]??homeDefaults[key]);
    const name=section.id==='01'?key:`sectionText_${section.id}_${key}`;
    return `<label class="homepage-copy-field ${multiline?'is-multiline':''}">${safe(label)}${multiline?`<textarea name="${safe(name)}" maxlength="400">${safe(saved)}</textarea>`:`<input class="app-input" name="${safe(name)}" value="${safe(saved)}" maxlength="160">`}</label>`;
  };
  const homepageSectionCard = section => {
    const image=section.id==='01'?data.site.heroImage:(data.site.sectionImages?.[section.id]||'');
    const fileName=section.id==='01'?'siteHeroFile':`sectionImageFile_${section.id}`;
    const dataName=section.id==='01'?'siteHeroData':`sectionImageData_${section.id}`;
    const clearName=section.id==='01'?'clearHero':`clearSectionImage_${section.id}`;
    const previewId=section.id==='01'?'site-hero-preview':`section-image-preview-${section.id}`;
    return `<section class="homepage-section-card" data-section-editor="${safe(section.id)}"><header class="homepage-section-heading"><span class="homepage-section-number">${safe(section.id)}</span><div><h3>${safe(section.title)}</h3><p>${section.id==='01'?'Main hero and welcome card':`Edit copy and background for homepage section ${safe(section.id)}`}</p></div></header><div class="homepage-section-columns"><div class="homepage-copy-fields">${section.fields.map(([key,label,multiline])=>homepageFieldMarkup(section,key,label,multiline)).join('')}</div><div class="homepage-image-field"><label class="homepage-upload-label">Section image <span>Optional · max 10 MB</span><input class="app-input" type="file" name="${fileName}" accept="image/*"></label><input type="hidden" name="${dataName}"><div class="upload-preview" id="${previewId}" aria-live="polite">${image?`<img src="${safe(image)}" alt="Current background for section ${safe(section.id)}"><span class="upload-preview-caption">Current section image</span>`:'<span class="upload-preview-placeholder">Add an image for this section</span>'}</div><label class="homepage-clear"><input type="checkbox" name="${clearName}"> Remove current image</label></div></div></section>`;
  };
  const homepageEditor = () => `<div class="homepage-editor-intro"><span class="homepage-editor-icon" aria-hidden="true">✳</span><div><p class="app-kicker">Homepage studio</p><h2>Make the homepage yours.</h2><p>Each numbered card pairs its text with the image used behind that same section.</p></div></div><form class="homepage-editor" data-form="site"><section class="homepage-brand-card"><div><p class="app-kicker">Brand identity</p><h3>Logo and site name</h3><p class="app-muted">These appear in the site navigation and footer.</p></div><label>Brand name<input class="app-input" name="brandName" value="${safe(data.site.brandName??homeDefaults.brandName)}" maxlength="60" required></label><div class="homepage-logo-upload"><label class="homepage-upload-label">Logo image <span>Optional · max 10 MB</span><input class="app-input" type="file" name="siteLogoFile" accept="image/*"></label><input type="hidden" name="siteLogoData"><div class="upload-preview homepage-logo-preview" id="site-logo-preview" aria-live="polite">${data.site.logo?`<img src="${safe(data.site.logo)}" alt="Current site logo">`:'<span class="upload-preview-placeholder">Logo preview</span>'}</div><label class="homepage-clear"><input type="checkbox" name="clearLogo"> Remove current logo</label></div></section><section class="homepage-shop-card"><div><p class="app-kicker">Product showcase</p><h3>Shop section heading</h3><p class="app-muted">This title appears above the homepage products.</p></div><label>Small heading<input class="app-input" name="shopEyebrow" value="${safe(data.site.shopEyebrow??homeDefaults.shopEyebrow)}" maxlength="100"></label><label>Section title<input class="app-input" name="shopTitle" value="${safe(data.site.shopTitle??homeDefaults.shopTitle)}" maxlength="120"></label></section><section class="homepage-shop-card"><div><p class="app-kicker">Pricing</p><h3>Currency</h3><p class="app-muted">Used everywhere a price or ticket amount is shown.</p></div><label>Display currency<select class="app-input" name="currency">${currencyOptions.map(([code,label])=>`<option value="${safe(code)}" ${((data.site.currency||'USD')===code)?'selected':''}>${safe(label)}</option>`).join('')}</select></label></section><div class="homepage-section-list">${homepageTextSections.map(homepageSectionCard).join('')}</div><div class="homepage-editor-actions"><button class="app-btn primary" type="submit">Save homepage changes</button><button class="app-btn" type="button" data-action="reset-site">Restore default copy and images</button><span>Changes are saved in this browser.</span></div></form>`;
  const adminPage = () => {
    if (!data.current || data.current.role !== 'admin') { location.hash = '#admin-login'; return ''; }
    const tab = new URLSearchParams(location.hash.split('?')[1] || '').get('tab') || 'overview';
    const tabs = [['overview','Overview'],['homepage','Homepage'],['users','User'],['events','Events'],['announcements','Announcements'],['products','Products'],['orders','Orders']];
    let body = '';
    if (tab === 'homepage') body=homepageEditor();
    else if (tab === 'homepage-legacy') {
      const value=key=>data.site[key]??homeDefaults[key];
      body=`<div class="app-note">Edit the main homepage copy and branding here. These changes are saved in this browser and appear on the home page immediately.</div><form class="app-card app-form homepage-editor" data-form="site"><h3>Homepage copy</h3><div class="app-grid"><label>Brand name<input class="app-input" name="brandName" value="${safe(value('brandName'))}" maxlength="60" required></label><label>Hero eyebrow<input class="app-input" name="heroEyebrow" value="${safe(value('heroEyebrow'))}" maxlength="100"></label><label class="homepage-wide">Hero headline<textarea name="heroTitle" maxlength="180" required>${safe(value('heroTitle'))}</textarea><span class="app-muted">Use a new line to create a line break.</span></label><label class="homepage-wide">Hero subtitle<textarea name="heroSubtitle" maxlength="300">${safe(value('heroSubtitle'))}</textarea></label><label>Welcome card title<input class="app-input" name="promoTitle" value="${safe(value('promoTitle'))}" maxlength="120"></label><label>Welcome card text<textarea name="promoCopy" maxlength="300">${safe(value('promoCopy'))}</textarea></label><label>Feature eyebrow<input class="app-input" name="featureEyebrow" value="${safe(value('featureEyebrow'))}" maxlength="100"></label><label>Feature title<input class="app-input" name="featureTitle" value="${safe(value('featureTitle'))}" maxlength="120"></label><label class="homepage-wide">Feature description<textarea name="featureCopy" maxlength="400">${safe(value('featureCopy'))}</textarea></label><label>Shop section eyebrow<input class="app-input" name="shopEyebrow" value="${safe(value('shopEyebrow'))}" maxlength="100"></label><label>Shop section title<input class="app-input" name="shopTitle" value="${safe(value('shopTitle'))}" maxlength="120"></label></div><h3 class="homepage-media-heading">Homepage images</h3><div class="app-grid homepage-media-grid"><div class="homepage-media-field"><label>01 — Find your circle. Make something matter.<input class="app-input" type="file" name="siteHeroFile" accept="image/*"><span class="app-muted">Hero background image.</span></label><input type="hidden" name="siteHeroData"><div class="upload-preview homepage-hero-preview" id="site-hero-preview" aria-live="polite">${data.site.heroImage?`<img src="${safe(data.site.heroImage)}" alt="Current homepage background">`:'<span class="upload-preview-placeholder">Hero image preview</span>'}</div><label class="homepage-clear"><input type="checkbox" name="clearHero"> Remove current image</label></div><div class="homepage-media-field"><label>Logo<input class="app-input" type="file" name="siteLogoFile" accept="image/*"><span class="app-muted">Replaces the circle mark in the header and footer.</span></label><input type="hidden" name="siteLogoData"><div class="upload-preview homepage-logo-preview" id="site-logo-preview" aria-live="polite">${data.site.logo?`<img src="${safe(data.site.logo)}" alt="Current site logo">`:'<span class="upload-preview-placeholder">Logo preview</span>'}</div><label class="homepage-clear"><input type="checkbox" name="clearLogo"> Remove current logo</label></div></div><h3 class="homepage-media-heading">Section backgrounds</h3><p class="app-muted">Use the numbered sections below to identify image slots. They stay the same even if you edit the visible headings.</p><div class="app-grid homepage-section-image-grid">${homepageImageSections.map(section=>{const image=data.site.sectionImages?.[section.id]||'';return `<div class="homepage-media-field"><label>${safe(section.id)} — ${safe(section.title)}<input class="app-input" type="file" name="sectionImageFile_${section.id}" accept="image/*"><span class="app-muted">Upload a background image for section ${safe(section.id)}.</span></label><input type="hidden" name="sectionImageData_${section.id}"><div class="upload-preview" id="section-image-preview-${section.id}" aria-live="polite">${image?`<img src="${safe(image)}" alt="Current section ${safe(section.id)} background">`:'<span class="upload-preview-placeholder">Section background preview</span>'}</div><label class="homepage-clear"><input type="checkbox" name="clearSectionImage_${section.id}"> Remove this image</label></div>`;}).join('')}</div><div class="app-actions"><button class="app-btn primary" type="submit">Save homepage changes</button><button class="app-btn" type="button" data-action="reset-site">Restore default copy and images</button></div></form>`;
    }
    else if (tab === 'products') {
      const editing=data.products.find(item=>item.id===adminEditId());
      body=`<div class="app-checkout-grid"><form class="app-card app-form" data-form="product"><h3>${editing?'Edit product':'Add a product'}</h3><input type="hidden" name="editId" value="${safe(editing?.id||'')}"><label>Product name<input class="app-input" name="name" value="${safe(editing?.name||'')}" required maxlength="100"></label><label>Description<textarea name="description" required maxlength="500">${safe(editing?.description||'')}</textarea></label><label>Price<input class="app-input" name="price" type="text" value="${safe(editing?.price??'')}" placeholder="30, Free, or other text" required></label><label>Category<input class="app-input" name="category" value="${safe(editing?.category||'Community')}"></label><label>Image link (optional)<input class="app-input" name="link" type="text" value="${safe(editing?.link||'')}" placeholder="https://… or #products"><span class="app-muted">Tapping the product image opens this link.</span></label><label>Product image (up to 10 MB)<input class="app-input" name="imageFile" type="file" accept="image/*"><span class="app-muted">Large images are resized for the browser demo.</span></label><label>Or image URL<input class="app-input" name="imageUrl" type="url" value="${safe(editing?.image&&!editing.image.startsWith('data:')?editing.image:'')}" placeholder="https://…"></label><input type="hidden" name="imageData"><div class="upload-preview" id="product-image-preview" aria-live="polite">${editing?.image?`<img src="${safe(editing.image)}" alt="Current ${safe(editing.name)} product image"><span class="upload-preview-caption">Current product image</span>`:'<span class="upload-preview-placeholder">Your selected product image will preview here.</span>'}</div><div class="app-actions"><button class="app-btn primary" type="submit">${editing?'Save changes':'Publish product'}</button>${editing?`<a class="app-btn" href="${adminTabLink('products')}">Cancel edit</a>`:''}</div></form><section class="app-card"><h3>Current products</h3><div class="app-list">${data.products.map(product=>`<div class="app-list-row"><div class="admin-item-info">${product.image?`<img class="admin-item-thumb" src="${safe(product.image)}" alt="${safe(product.name)}">`:'<span class="admin-item-thumb admin-item-thumb-empty" aria-hidden="true">◉</span>'}<span><strong>${safe(product.name)}</strong><br><span class="app-muted">${currency(product.price)} · ${product.active===false?'Hidden':'Visible'}</span></span></div><div class="app-actions" style="margin:0"><a class="app-btn" href="${adminEditLink('products',product.id)}">Edit</a><button class="app-btn ${product.active===false?'':'danger'}" data-action="toggle-product" data-id="${safe(product.id)}">${product.active===false?'Show':'Hide'}</button><button class="app-btn danger" data-action="delete-product" data-id="${safe(product.id)}">Delete</button></div></div>`).join('')||'<p class="app-muted">No products added.</p>'}</div></section></div>`;
    }
    else if (tab === 'orders') body = `<section class="app-card"><h3>Purchased items / orders</h3>${data.orders.length?`<div class="app-table-wrap"><table class="app-table"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>${data.orders.slice().reverse().map(order=>`<tr><td>${safe(order.id)}</td><td>${safe(order.name)}<br>${safe(order.email)}</td><td><div class="admin-order-items">${order.items.map(item=>{const image=item.image||getProduct(item.id)?.image;return `<div class="admin-order-item">${image?`<img class="admin-item-thumb" src="${safe(image)}" alt="${safe(item.name)}">`:''}<span>${safe(item.name)} × ${item.quantity}</span></div>`;}).join('')}</div></td><td>${currency(order.total)}</td><td>${safe(dateLabel(order.date))}</td><td><select class="app-input" data-action="order-status" data-id="${safe(order.id)}" aria-label="Order status for ${safe(order.id)}">${['Processing','Completed','Cancelled','Refunded'].map(status=>`<option ${((order.status||'Processing')===status)?'selected':''}>${status}</option>`).join('')}</select></td><td><button class="app-btn danger" data-action="delete-order" data-id="${safe(order.id)}">Delete</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="app-empty">No demo orders yet.</p>'}</section>`;
    else if (tab === 'users') {
      const editing=data.users.find(item=>item.id===adminEditId());
      body=`<div class="app-checkout-grid"><section class="app-card"><h3>Members (${data.users.length})</h3>${data.users.length?`<div class="app-table-wrap"><table class="app-table"><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Actions</th></tr></thead><tbody>${data.users.map(user=>`<tr><td>${safe(user.name)}</td><td>${safe(user.email)}</td><td>${safe(dateLabel(user.joined))}</td><td><div class="app-actions" style="margin:0"><a class="app-btn" href="${adminEditLink('users',user.id)}">Edit</a><button class="app-btn danger" data-action="delete-user" data-id="${safe(user.id)}">Remove</button></div></td></tr>`).join('')}</tbody></table></div>`:'<p class="app-empty">No members have registered from this browser.</p>'}</section>${editing?`<form class="app-card app-form" data-form="user"><h3>Edit member</h3><input type="hidden" name="editId" value="${safe(editing.id)}"><label>Name<input class="app-input" name="name" value="${safe(editing.name)}" required maxlength="80"></label><label>Email<input class="app-input" name="email" type="email" value="${safe(editing.email)}" required></label><p class="app-note">Password cannot be viewed or changed here. The member should use their normal sign-in flow.</p><div class="app-actions"><button class="app-btn primary" type="submit">Save member</button><a class="app-btn" href="${adminTabLink('users')}">Cancel</a></div></form>`:''}</div>`;
    }
    else if (tab === 'announcements') {
      const editing=data.announcements.find(item=>item.id===adminEditId());
      body=`<div class="app-checkout-grid"><form class="app-card app-form" data-form="announcement"><h3>${editing?'Edit announcement':'Publish announcement'}</h3><input type="hidden" name="editId" value="${safe(editing?.id||'')}"><label>Message<input class="app-input" name="title" value="${safe(editing?.title||'')}" required maxlength="220"></label><label>Link (optional)<input class="app-input" name="link" value="${safe(editing?.link||'')}" placeholder="#events"></label><div class="app-actions"><button class="app-btn primary" type="submit">${editing?'Save announcement':'Publish to ticker'}</button>${editing?`<a class="app-btn" href="${adminTabLink('announcements')}">Cancel</a>`:''}</div></form><section class="app-card"><h3>Live ticker items</h3><div class="app-list">${data.announcements.map(item=>`<div class="app-list-row"><span>${safe(item.title)}</span><div class="app-actions" style="margin:0"><a class="app-btn" href="${adminEditLink('announcements',item.id)}">Edit</a><button class="app-btn danger" data-action="delete-announcement" data-id="${safe(item.id)}">Delete</button></div></div>`).join('')||'<p class="app-muted">No active announcements.</p>'}</div></section></div>`;
    }
    else if (tab === 'events') {
      const editing=data.events.find(item=>item.id===adminEditId());
      body=`<div class="app-event-admin-tools"><a class="app-btn" href="${adminTabLink('announcements')}">Manage announcements</a></div><div class="app-checkout-grid"><form class="app-card app-form" data-form="event"><h3>${editing?'Edit event':'Add an event'}</h3><input type="hidden" name="editId" value="${safe(editing?.id||'')}"><label>Event title<input class="app-input" name="title" value="${safe(editing?.title||'')}" required maxlength="120"></label><label>Date<input class="app-input" name="date" type="date" value="${safe(editing?.date||'')}" required></label><label>Location<input class="app-input" name="location" value="${safe(editing?.location||'')}" placeholder="Online or venue"></label><label>Ticket price (optional)<input class="app-input" name="price" type="text" value="${safe(editing?.price??'')}" placeholder="30, Free, or leave blank"><span class="app-muted">Enter any price text, or use 0/Free for free entry.</span></label><label>Image link (optional)<input class="app-input" name="link" type="text" value="${safe(editing?.link||'')}" placeholder="https://… or #events"><span class="app-muted">Tapping the event image opens this link.</span></label><label>Description<textarea name="description" maxlength="500">${safe(editing?.description||'')}</textarea></label><div class="app-actions"><button class="app-btn primary" type="submit">${editing?'Save event':'Publish event'}</button>${editing?`<a class="app-btn" href="${adminTabLink('events')}">Cancel</a>`:''}</div></form><section class="app-card"><h3>Upcoming events</h3><div class="app-list">${data.events.map(item=>`<div class="app-list-row">${item.image?`<img class="admin-item-thumb" src="${safe(item.image)}" alt="${safe(item.title)}">`:''}<span><strong>${safe(item.title)}</strong> <span class="event-ticket-dot status-${eventStatus(item.date)}" role="img" aria-label="${eventStatusLabel(item.date)}" style="display:inline-block;vertical-align:middle"></span><br><span class="app-muted">${safe(dateLabel(item.date))}${item.price!==''&&item.price!=null?` · ${Number(item.price)===0?'Free':currency(item.price)}`:''}</span></span><div class="app-actions" style="margin:0"><a class="app-btn" href="${adminEditLink('events',item.id)}">Edit</a><button class="app-btn danger" data-action="delete-event" data-id="${safe(item.id)}">Delete</button></div></div>`).join('')||'<p class="app-muted">No events yet.</p>'}</div></section></div>`;
    }
    else body = `<div class="app-grid"><article class="app-card"><p class="app-kicker">Products</p><h3>${data.products.length}</h3><p class="app-muted">${activeProducts().length} currently visible</p></article><article class="app-card"><p class="app-kicker">Members</p><h3>${data.users.length}</h3><p class="app-muted">Registered in this browser</p></article><article class="app-card"><p class="app-kicker">Orders</p><h3>${data.orders.length}</h3><p class="app-muted">${currency(data.orders.reduce((sum,order)=>sum+order.total,0))} demo revenue</p></article><article class="app-card"><p class="app-kicker">Updates</p><h3>${data.announcements.length} announcements · ${data.events.length} events</h3><p class="app-muted">Displayed on the public homepage</p></article></div><p class="app-note">Admin content, accounts, and orders are stored in this browser only. Add server-side authentication, database storage, access controls, and payment integration before launch.</p>`;
    return shell('Store management','Admin dashboard','Manage products, member records, demo orders, announcements, and events.',`<nav class="app-admin-tabs" aria-label="Admin sections">${tabs.map(([key,label])=>`<a class="app-btn" aria-current="${tab===key?'page':'false'}" href="#admin?tab=${key}">${label}</a>`).join('')}<button class="app-btn danger" data-action="logout">Log out</button></nav>${body}`);
  };
  function render() {
    const route = location.hash.replace(/^#/, '').split('?')[0];
    const isApp = routes.includes(route);
    if (['products','events','announcements'].includes(route)) markSeen(route);
    applySiteContent();
    $('#main').hidden = isApp;
    $('#app-main').hidden = !isApp;
    $('#home-events').hidden = isApp;
    const views = {about:aboutPage,login:loginPage,register:registerPage,products:productsPage,profile:profilePage,events:eventsPage,announcements:announcementsPage,cart:cartPage,checkout:checkoutPage,'admin-login':adminLoginPage,admin:adminPage};
    if (isApp) $('#app-main').innerHTML = views[route]();
    if(route==='admin'&&adminQuery().get('tab')==='events') attachEventImageEditor();
    paintTicker();
    paintNavNotices();
    paintHomeProducts();
    $('#app-main').scrollIntoView({behavior:'smooth',block:'start'});
    document.title = `${isApp ? route[0].toUpperCase()+route.slice(1) : 'Find your people'} — thecirclers`;
    document.querySelectorAll('[data-cart-count]').forEach(node => node.textContent = cartCount());
    const adminHref = data.current?.role === 'admin' ? '#admin' : '#admin-login';
    document.querySelectorAll('#mobile-links a, #footer-links a').forEach(link => {
      if (link.textContent.replace(/\s+/g, ' ').trim().startsWith('Admin')) link.setAttribute('href', adminHref);
    });
  }
  function applySiteContent() {
    const site=data.site||{};
    const text=(selector,key)=>{const node=$(selector);if(node)node.textContent=site[key]??homeDefaults[key];};
    const sectionText=(selector,sectionId,key,defaultKey=key)=>{const node=$(selector);if(node)node.textContent=site.sectionText?.[sectionId]?.[key]??site[key]??homeDefaults[defaultKey];};
    const sectionHeading=(selector,sectionId,key,defaultKey=key)=>{const node=$(selector);if(node)node.innerHTML=safe(site.sectionText?.[sectionId]?.[key]??site[key]??homeDefaults[defaultKey]).replace(/\n/g,'<br>');};
    text('#hero-eyebrow','heroEyebrow');
    const title=$('#hero-title'); if(title) title.innerHTML=safe(site.heroTitle??homeDefaults.heroTitle).replace(/\n/g,'<br>');
    text('#hero-subtitle','heroSubtitle'); text('#promo-title','promoTitle'); text('#promo-copy','promoCopy');
    ['#panels-0-label','#panels-1-label','#panels-2-label','#panels-3-label'].forEach((selector,index)=>sectionText(selector,`0${index+2}`,`panel0${index+2}Eyebrow`));
    ['#panel-blue-title','#panel-teal-title','#panel-navy-title','#panel-split-title'].forEach((selector,index)=>sectionHeading(selector,`0${index+2}`,`panel0${index+2}Title`));
    ['#panels-0-copy','#panels-1-copy','#panels-2-copy','#panels-3-copy'].forEach((selector,index)=>sectionText(selector,`0${index+2}`,`panel0${index+2}Copy`));
    sectionText('#build-eyebrow','06','buildEyebrow'); sectionHeading('#build-title','06','buildTitle'); sectionText('#build-copy','06','buildCopy');
    sectionText('#feature-eyebrow','06','featureEyebrow'); sectionHeading('#feature-title','06','featureTitle'); sectionText('#feature-copy','06','featureCopy');
    sectionHeading('#stepper-title','07','stepperTitle'); sectionText('#stepper-copy','07','stepperCopy');
    sectionHeading('#assistant-title','08','assistantTitle'); sectionText('#assistant-copy','08','assistantCopy');
    sectionHeading('#security-title','09','securityTitle'); sectionText('#security-copy','09','securityCopy');
    text('#home-shop .eyebrow','shopEyebrow'); text('#home-shop-title','shopTitle');
    const brand=site.brandName??homeDefaults.brandName;
    const headerLink=$('header nav a[aria-label="thecirclers home"]'); const footerLink=$('footer a[href="#top"]');
    if(headerLink){const label=$('span',headerLink);if(label)label.textContent=brand;}
    if(footerLink){const label=$('span',footerLink);if(label)label.textContent=brand;}
    [headerLink,footerLink].filter(Boolean).forEach(link=>{
      let image=$('.custom-brand-logo',link); const mark=$('svg',link);
      if(site.logo){if(!image){image=document.createElement('img');image.className='custom-brand-logo';image.alt=`${brand} logo`;link.insertBefore(image,link.firstChild);}image.src=site.logo;image.alt=`${brand} logo`;if(mark)mark.hidden=true;}
      else {image?.remove();if(mark)mark.hidden=false;}
    });
    const hero=$('#top');
    if(hero){if(site.heroImage){hero.classList.add('has-home-hero-image');hero.style.setProperty('--home-hero-image',`url("${site.heroImage}")`);}else{hero.classList.remove('has-home-hero-image');hero.style.removeProperty('--home-hero-image');}}
    homepageImageSections.forEach(section=>{
      const target=$(section.selector); if(!target) return;
      $('.homepage-section-background',target)?.remove();
      const image=site.sectionImages?.[section.id]; if(!image){target.classList.remove('has-homepage-section-image');return;}
      const background=document.createElement('img'); background.className='homepage-section-background'; background.src=image; background.alt=''; background.setAttribute('aria-hidden','true');
      target.insertBefore(background,target.firstChild);
      target.classList.add('has-homepage-section-image');
    });
  }
  function paintNavNotices() {
    ['products','events'].forEach(route => {
      document.querySelectorAll(`[data-nav-notice="${route}"]`).forEach(dot => { dot.hidden = unreadCount(route) === 0; });
    });
  }
  function paintHomeProducts() {
    const target = $('#home-product-list');
    if (target) target.innerHTML = activeProducts().length ? activeProducts().map(productCard).join('') : empty('Products from the community will appear here soon.');
  }
  function attachEventImageEditor() {
    const form=$('#app-main [data-form="event"]'); if(!form) return;
    const editing=data.events.find(item=>item.id===form.elements.editId?.value);
    const label=document.createElement('label'); label.innerHTML='Event image (up to 10 MB)<input class="app-input" name="eventImageFile" type="file" accept="image/*"><span class="app-muted">Upload a picture to show with the event listing.</span>';
    const hidden=document.createElement('input'); hidden.type='hidden'; hidden.name='imageData';
    const preview=document.createElement('div'); preview.className='upload-preview'; preview.id='event-image-preview'; preview.setAttribute('aria-live','polite');
    preview.innerHTML=editing?.image?`<img src="${safe(editing.image)}" alt="Current ${safe(editing.title)} event image"><span class="upload-preview-caption">Current event image</span>`:'<span class="upload-preview-placeholder">Event image preview will appear here.</span>';
    const actions=form.querySelector('.app-actions'); form.insertBefore(label,actions); form.insertBefore(hidden,actions); form.insertBefore(preview,actions);
  }
  function paintTicker() {
    const banner = $('#announcement');
    const route = location.hash.replace(/^#/, '').split('?')[0];
    const noticeIndex = data.contentNotices.findIndex(item => item.route === route);
    const notice = noticeIndex >= 0 ? data.contentNotices[noticeIndex] : null;
    const first = data.announcements[0];
    if (banner) banner.textContent = notice?.title || first?.title || 'Good things happen when we find each other.';
    const cta = $('#announcement-cta'); if (cta) cta.textContent = notice ? 'View update' : (first ? 'Read more' : 'Explore the circles');
    const globalLink = $('#announcement-link'); if (globalLink) globalLink.href = notice?.link || first?.link || '#announcements';
    if (noticeIndex >= 0) {
      data.contentNotices.splice(noticeIndex, 1);
      persist('contentNotices');
    }
    const updateCount=unreadCount('announcements');
    ['#updates-count','#mobile-updates-count'].forEach(selector=>{const badge=$(selector);if(badge){badge.textContent=String(updateCount);badge.setAttribute('aria-label',`${updateCount} new announcement${updateCount===1?'':'s'}`);badge.hidden=updateCount===0;}});
    const home = $('#home-events');
    if (home) {
      const entries = data.events.length ? data.events.map(event => `<a href="#events">✳ ${safe(dateLabel(event.date))} · ${safe(event.title)} — view events ↗</a>`) : [`<a href="#events">Explore community events ↗</a>`];
      const duplicated = [...entries,...entries].join('');
      home.innerHTML = `<div class="home-event-track">${duplicated}</div>`;
    }
  }
  const addToCart = id => { const line=data.cart.find(item=>item.id===id); if(line) line.quantity++; else data.cart.push({id,quantity:1}); persist('cart'); render(); };
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action]'); if (!button) return;
    const {action,id} = button.dataset;
    if (action === 'toggle-password') {
      const input = button.parentElement.querySelector('input');
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      button.setAttribute('aria-pressed', String(show));
      button.innerHTML = show
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a15.7 15.7 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 3-.5"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
      input.focus();
      return;
    }
    if(action==='reset-site'&&confirm('Restore the original homepage copy and remove custom logo and hero image?')){data.site={};persist('site');applySiteContent();showAdminTab('homepage');return;}
    if (action === 'add-cart') addToCart(id);
    if (action === 'remove-cart') { data.cart=data.cart.filter(item=>item.id!==id); persist('cart'); render(); }
    if (action === 'quantity') { const line=data.cart.find(item=>item.id===id); if(line) line.quantity+=Number(button.dataset.delta); data.cart=data.cart.filter(item=>item.quantity>0); persist('cart'); render(); }
    if (action === 'google-login') setNotice('Google sign-in is not connected yet. Configure Google Identity and a secure auth backend to enable it.');
    if (action === 'logout') { data.current=null; persist('current'); location.hash='#login'; }
    if (action === 'toggle-product') { const product=getProduct(id); if(product) product.active=product.active===false; persist('products'); render(); }
    if (action === 'delete-product' && confirm('Permanently delete this product? It will also be removed from open carts.')) { data.products=data.products.filter(item=>item.id!==id); data.cart=data.cart.filter(item=>item.id!==id); persist('products'); persist('cart'); render(); }
    if (action === 'delete-user' && confirm('Remove this member from the demo user list?')) { data.users=data.users.filter(user=>user.id!==id); persist('users'); render(); }
    if (action === 'delete-announcement') { data.announcements=data.announcements.filter(item=>item.id!==id); persist('announcements'); render(); }
    if (action === 'delete-event') { data.events=data.events.filter(item=>item.id!==id); persist('events'); render(); }
    if (action === 'delete-order' && confirm('Permanently delete this demo order?')) { data.orders=data.orders.filter(order=>order.id!==id); persist('orders'); render(); }
  });
  document.addEventListener('change', event => {
    if (event.target.dataset.action === 'order-status') {
      const order=data.orders.find(item=>item.id===event.target.dataset.id);
      if(order) { order.status=event.target.value; persist('orders'); }
      return;
    }
    const sectionImageMatch=event.target.name.match(/^sectionImageFile_(\d{2})$/);
    if (!['imageFile','eventImageFile','siteLogoFile','siteHeroFile'].includes(event.target.name) && !sectionImageMatch || !event.target.files?.[0]) return;
    const file=event.target.files[0]; if(!file.type.startsWith('image/')) { alert('Choose an image file.'); event.target.value=''; return; }
    if(file.size>10*1024*1024) { alert('Choose an image smaller than 10 MB.'); event.target.value=''; return; }
    const form=event.target.closest('form');
    const targets=sectionImageMatch?[`sectionImageData_${sectionImageMatch[1]}`,`#section-image-preview-${sectionImageMatch[1]}`]:{imageFile:['imageData','.upload-preview'],eventImageFile:['imageData','.upload-preview'],siteLogoFile:['siteLogoData','#site-logo-preview'],siteHeroFile:['siteHeroData','#site-hero-preview']}[event.target.name];
    const preview=form.querySelector(targets[1]);
    if(form.elements.imageUrl) form.elements.imageUrl.value='';
    form.elements[targets[0]].value='';
    preview.innerHTML='<span class="upload-preview-placeholder">Preparing image preview…</span>';
    createImageBitmap(file).then(bitmap => {
      const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
      const canvas=document.createElement('canvas'); canvas.width=Math.max(1,Math.round(bitmap.width*scale)); canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height); bitmap.close();
      const makeBlob=quality=>new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));
      (async()=>{
        let blob; for(const quality of [.84,.76,.68,.60,.52]) { blob=await makeBlob(quality); if(blob&&blob.size<=650*1024) break; }
        if(!blob) throw new Error('Could not process this image.');
        const reader=new FileReader(); reader.onload=()=>{ form.elements[targets[0]].value=reader.result; preview.innerHTML=`<img src="${reader.result}" alt="Preview of ${safe(file.name)}"><span class="upload-preview-caption">${safe(file.name)} · ${(file.size/1024/1024).toFixed(1)} MB original</span>`; }; reader.readAsDataURL(blob);
      })().catch(error=>{ preview.innerHTML='<span class="upload-preview-placeholder">Image preview could not be processed. Try a different image.</span>'; alert(error.message); });
    }).catch(()=>{ preview.innerHTML='<span class="upload-preview-placeholder">Image preview could not be loaded. Try a different image.</span>'; alert('Could not open this image. Try a different file.'); });
  });
  document.addEventListener('input', event => {
    if(event.target.name!=='imageUrl') return;
    const form=event.target.closest('form'); const preview=form.querySelector('.upload-preview');
    if(!event.target.value.trim()) { if(!form.elements.imageFile.files?.length) preview.innerHTML='<span class="upload-preview-placeholder">Your selected product image will preview here.</span>'; return; }
    form.elements.imageFile.value=''; form.elements.imageData.value='';
    const image=document.createElement('img'); image.alt='Preview of product image URL'; image.src=event.target.value.trim();
    image.onerror=()=>{ preview.innerHTML='<span class="upload-preview-placeholder">Could not load that image URL. Check the link and try again.</span>'; };
    preview.replaceChildren(image);
  });
  document.addEventListener('submit', async event => {
    const form=event.target.closest('[data-form]'); if(!form) return;
    event.preventDefault(); const values=Object.fromEntries(new FormData(form).entries());
    if(form.dataset.form==='register') {
      const email=values.email.trim().toLowerCase();
      if(data.users.some(user=>user.email===email)){setNotice('That email is already registered. Please log in.');return;}
      const passwordHash=await hashPassword(values.password); if(!passwordHash){setNotice('Secure browser crypto is unavailable. Use a local web server or configure a real authentication provider.');return;}
      const user={id:crypto.randomUUID?.()||String(Date.now()),name:values.name.trim(),email,joined:new Date().toISOString().slice(0,10),passwordHash};
      data.users.push(user); data.current={id:user.id,name:user.name,email:user.email,role:'user'}; persist('users'); persist('current'); location.hash='#profile';
    }
    if(form.dataset.form==='login') {
      const email=values.email.trim().toLowerCase();
      if(email==='admin@thecirclers.demo') {
        if(values.password==='circle-admin') { data.current={name:'Demo Administrator',email,role:'admin'}; persist('current'); location.hash='#admin'; }
        else setNotice('That is the demo admin email. Check the admin password or use Admin sign in.');
        return;
      }
      const user=data.users.find(item=>item.email===email);
      const passwordHash=await hashPassword(values.password);
      if(!user||!passwordHash||user.passwordHash!==passwordHash){setNotice('Email or password did not match a demo account in this browser.');return;}
      data.current={id:user.id,name:user.name,email:user.email,role:'user'}; persist('current'); location.hash='#profile';
    }
    if(form.dataset.form==='admin-login') {
      if(values.email.trim().toLowerCase()==='admin@thecirclers.demo'&&values.password==='circle-admin'){data.current={name:'Demo Administrator',email:'admin@thecirclers.demo',role:'admin'};persist('current');location.hash='#admin';}
      else setNotice('Admin email or password did not match the displayed demo credentials.');
    }
    if(form.dataset.form==='checkout') {
      const items=data.cart.map(line=>{const product=getProduct(line.id); if(!product)return null; const raw=String(product.price??'').trim(); const numeric=/^[-+]?\d+(\.\d+)?$/.test(raw)?Number(raw):0; return {id:product.id,name:product.name,price:product.price,numericPrice:numeric,quantity:line.quantity,image:product.image||''};}).filter(Boolean);
      const order={id:`TC-${Date.now().toString().slice(-8)}`,name:values.name.trim(),email:values.email.trim().toLowerCase(),items,total:items.reduce((sum,item)=>sum+item.numericPrice*item.quantity,0),date:new Date().toISOString().slice(0,10),notes:values.notes.trim()};
      data.orders.push(order); data.cart=[]; persist('orders'); persist('cart'); if(data.current?.role==='user'&&data.current.email===order.email) data.current={...data.current,name:order.name}; persist('current');
      $('#app-main').innerHTML=shell('Order received','Thanks for your order','This prototype has recorded a demo order, but has not charged a payment method.',`<div class="app-card"><p class="app-kicker">Order ${safe(order.id)}</p><h3>${currency(order.total)}</h3><p class="app-muted">A demo order record has been saved in this browser for ${safe(order.email)}.</p><div class="app-actions"><a class="app-btn primary" href="#products">Keep exploring</a><a class="app-btn" href="#profile">View profile</a></div></div>`);
      document.querySelectorAll('[data-cart-count]').forEach(node=>node.textContent='0');
    }
    if(form.dataset.form==='product') {
      const existing=data.products.find(item=>item.id===values.editId);
      const product={...(existing||{}),id:existing?.id||(crypto.randomUUID?.()||String(Date.now())),name:values.name.trim(),description:values.description.trim(),price:values.price.trim(),category:values.category.trim()||'Community',link:values.link.trim(),image:values.imageData||values.imageUrl.trim()||existing?.image||'',active:existing?.active??true};
      if(existing) data.products=data.products.map(item=>item.id===existing.id?product:item); else data.products.unshift(product);
      data.contentNotices=data.contentNotices.filter(item=>item.route!=='products');
      data.contentNotices.unshift({route:'products',title:`New product published: ${product.name}`,link:'#products'});
      persist('contentNotices'); persist('products'); showAdminTab('products');
    }
    if(form.dataset.form==='announcement') {
      const existing=data.announcements.find(item=>item.id===values.editId);
      const item={...(existing||{}),id:existing?.id||(crypto.randomUUID?.()||String(Date.now())),title:values.title.trim(),link:values.link.trim()||'#announcements'};
      if(existing) data.announcements=data.announcements.map(current=>current.id===existing.id?item:current); else data.announcements.unshift(item);
      data.contentNotices=data.contentNotices.filter(notice=>notice.route!=='announcements');
      data.contentNotices.unshift({route:'announcements',title:`New update: ${item.title}`,link:'#announcements'});
      persist('contentNotices'); persist('announcements'); showAdminTab('announcements');
    }
    if(form.dataset.form==='event') {
      const existing=data.events.find(item=>item.id===values.editId);
      const item={...(existing||{}),id:existing?.id||(crypto.randomUUID?.()||String(Date.now())),title:values.title.trim(),date:values.date,location:values.location.trim()||'Online',description:values.description.trim(),price:values.price.trim(),link:values.link.trim(),image:values.imageData||existing?.image||''};
      if(existing) data.events=data.events.map(current=>current.id===existing.id?item:current); else data.events.push(item);
      data.contentNotices=data.contentNotices.filter(notice=>notice.route!=='events');
      data.contentNotices.unshift({route:'events',title:`New event published: ${item.title}`,link:'#events'});
      persist('contentNotices'); persist('events'); showAdminTab('events');
    }
    if(form.dataset.form==='site') {
      const textValue = key => String(values[key] ?? '').trim();
      const sectionImages={...(data.site.sectionImages||{})};
      const sectionText={...(data.site.sectionText||{})};
      homepageImageSections.forEach(section => {
        const uploaded=values[`sectionImageData_${section.id}`];
        if(uploaded) sectionImages[section.id]=uploaded;
        else if(values[`clearSectionImage_${section.id}`]) delete sectionImages[section.id];
      });
      homepageTextSections.forEach(section => {
        if(section.id==='01') return;
        sectionText[section.id] = Object.fromEntries(section.fields.map(([key]) => [key, textValue(`sectionText_${section.id}_${key}`)]));
      });
      data.site={
        brandName:textValue('brandName') || homeDefaults.brandName,
        heroEyebrow:textValue('heroEyebrow'),
        heroTitle:textValue('heroTitle'),
        heroSubtitle:textValue('heroSubtitle'),
        promoTitle:textValue('promoTitle'),
        promoCopy:textValue('promoCopy'),
        featureEyebrow:sectionText['06']?.featureEyebrow??data.site.featureEyebrow??homeDefaults.featureEyebrow,
        featureTitle:sectionText['06']?.featureTitle??data.site.featureTitle??homeDefaults.featureTitle,
        featureCopy:sectionText['06']?.featureCopy??data.site.featureCopy??homeDefaults.featureCopy,
        buildEyebrow:sectionText['06']?.buildEyebrow??data.site.buildEyebrow??homeDefaults.buildEyebrow,
        buildTitle:sectionText['06']?.buildTitle??data.site.buildTitle??homeDefaults.buildTitle,
        buildCopy:sectionText['06']?.buildCopy??data.site.buildCopy??homeDefaults.buildCopy,
        stepperTitle:sectionText['07']?.stepperTitle??data.site.stepperTitle??homeDefaults.stepperTitle,
        stepperCopy:sectionText['07']?.stepperCopy??data.site.stepperCopy??homeDefaults.stepperCopy,
        assistantTitle:sectionText['08']?.assistantTitle??data.site.assistantTitle??homeDefaults.assistantTitle,
        assistantCopy:sectionText['08']?.assistantCopy??data.site.assistantCopy??homeDefaults.assistantCopy,
        securityTitle:sectionText['09']?.securityTitle??data.site.securityTitle??homeDefaults.securityTitle,
        securityCopy:sectionText['09']?.securityCopy??data.site.securityCopy??homeDefaults.securityCopy,
        shopEyebrow:textValue('shopEyebrow'),
        shopTitle:textValue('shopTitle'),
        currency:textValue('currency')||data.site.currency||'USD',
        logo:values.siteLogoData||(values.clearLogo?'':data.site.logo||''),
        heroImage:values.siteHeroData||(values.clearHero?'':data.site.heroImage||''),
        sectionImages,sectionText
      };
      persist('site'); applySiteContent(); showAdminTab('homepage');
    }
    if(form.dataset.form==='user') {
      const existing=data.users.find(item=>item.id===values.editId); const email=values.email.trim().toLowerCase();
      if(!existing) return;
      if(data.users.some(item=>item.id!==existing.id&&item.email===email)){alert('Another member already uses that email.');return;}
      const updated={...existing,name:values.name.trim(),email}; data.users=data.users.map(item=>item.id===existing.id?updated:item);
      data.orders=data.orders.map(order=>order.email===existing.email?{...order,email}:order); persist('orders');
      if(data.current?.id===existing.id){data.current={...data.current,name:updated.name,email:updated.email};persist('current');}
      persist('users'); showAdminTab('users');
    }
  });
  window.addEventListener('hashchange', render);
  render();
})();
