(() => {
  "use strict";
  document.documentElement.classList.add("has-js");

  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "×" : "☰";
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); toggle.textContent = "☰";
    }));
  }

  const filters = document.querySelectorAll(".filter");
  const cards = document.querySelectorAll(".menu-card");
  filters.forEach(button => button.addEventListener("click", () => {
    filters.forEach(item => item.classList.remove("active")); button.classList.add("active");
    cards.forEach((card, index) => {
      const show = button.dataset.category === "all" || card.dataset.category === button.dataset.category;
      card.hidden = !show;
      if (show && card.animate) card.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"translateY(0)"}], {duration:420,delay:Math.min(index*45,180),easing:"cubic-bezier(.2,.75,.25,1)"});
    });
  }));

  // WhatsApp destination. This is the public number previously identified for the cafe;
  // confirm it with the owner before publishing the site to customers.
  const CAFE_WHATSAPP = "77019000145";
  const openWhatsApp = message => {
    const url = `https://wa.me/${CAFE_WHATSAPP}?text=${encodeURIComponent(message)}`;
    window.location.href = url;
  };

  // Cart
  const cart = new Map();
  const cartDialog = document.getElementById("cartDialog");
  const orderDialog = document.getElementById("orderDialog");
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const cartCount = document.getElementById("cartCount");
  const money = value => `${value.toLocaleString("ru-RU")} ₸`;
  const total = () => [...cart.values()].reduce((sum, item) => sum + item.price * item.qty, 0);
  function renderCart() {
    const count = [...cart.values()].reduce((sum, item) => sum + item.qty, 0);
    cartCount.textContent = count;
    if (!cart.size) cartItems.innerHTML = '<p class="empty-cart">Пока ничего нет. Добавьте что-нибудь вкусное из меню ☕</p>';
    else cartItems.innerHTML = [...cart.entries()].map(([name,item]) => `<div class="cart-row"><div><strong>${name}</strong><small>${money(item.price)} за шт.</small></div><div class="quantity"><button data-action="minus" data-name="${name}" aria-label="Уменьшить">−</button><b>${item.qty}</b><button data-action="plus" data-name="${name}" aria-label="Добавить">＋</button></div><strong>${money(item.price*item.qty)}</strong></div>`).join("");
    cartTotal.textContent = money(total());
    document.getElementById("orderSummary").textContent = `Ваш заказ: ${[...cart.values()].map(i=>`${i.name} × ${i.qty}`).join(", ")} · Итого: ${money(total())}`;
    document.getElementById("checkoutButton").disabled = !cart.size;
  }
  document.querySelectorAll(".add-to-cart").forEach(button => button.addEventListener("click", () => {
    const name = button.dataset.name, price = Number(button.dataset.price);
    const item = cart.get(name) || {name,price,qty:0}; item.qty++; cart.set(name,item); renderCart();
    const old = button.textContent; button.textContent = "✓ Добавлено"; button.classList.add("added");
    setTimeout(() => {button.textContent=old;button.classList.remove("added");},900);
  }));
  cartItems.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]"); if (!button) return;
    const item = cart.get(button.dataset.name); if (!item) return;
    if (button.dataset.action === "plus") item.qty++; else item.qty--;
    if (item.qty <= 0) cart.delete(button.dataset.name); renderCart();
  });
  document.getElementById("openCart").addEventListener("click", () => cartDialog.showModal());
  document.getElementById("closeCart").addEventListener("click", () => cartDialog.close());
  document.getElementById("checkoutButton").addEventListener("click", () => {if(cart.size){cartDialog.close();orderDialog.showModal();}});
  document.getElementById("closeOrder").addEventListener("click", () => orderDialog.close());
  document.getElementById("deliveryType").addEventListener("change", event => {
    const field = document.getElementById("addressField"); field.hidden = event.target.value !== "Доставка";
    field.querySelector("input").required = !field.hidden;
  });
  document.getElementById("orderForm").addEventListener("submit", event => {
    event.preventDefault();
    if (!cart.size) return;
    const form = new FormData(event.currentTarget);
    const lines = [...cart.values()].map(item => `• ${item.name} × ${item.qty} — ${money(item.price * item.qty)}`);
    const message = [
      "Здравствуйте! Хочу оформить заказ в кофейне «Кофемолка».",
      "", "ЗАКАЗ:", ...lines, "", `Итого: ${money(total())}`,
      `Имя: ${form.get("name")}`,
      `Телефон: ${form.get("phone")}`,
      `Получение: ${form.get("delivery")}`,
      form.get("delivery") === "Доставка" ? `Адрес: ${form.get("address")}` : "",
      form.get("note") ? `Комментарий: ${form.get("note")}` : "",
      "", "Пожалуйста, подтвердите заказ и время приготовления."
    ].filter(Boolean).join("\n");
    openWhatsApp(message);
  });
  const dateInput = document.getElementById("bookingDate");
  if (dateInput) { const today = new Date(); dateInput.min = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`; }
  document.getElementById("bookingForm").addEventListener("submit", event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message = [
      "Здравствуйте! Хочу забронировать столик в кофейне «Кофемолка».",
      `Имя: ${form.get("name")}`,
      `Телефон: ${form.get("phone")}`,
      `Дата: ${form.get("date")}`,
      `Время: ${form.get("time")}`,
      `Количество гостей: ${form.get("guests")}`,
      form.get("note") ? `Пожелания: ${form.get("note")}` : "",
      "Пожалуйста, подтвердите бронирование."
    ].filter(Boolean).join("\n");
    openWhatsApp(message);
  });
  renderCart();

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;
  const revealTargets = document.querySelectorAll(".intro-grid > *, .section-heading, .filters, .menu-card, .quote-band > *, .gallery-grid > *, .visit-copy > *, .visit-photo, .booking-form > *");
  revealTargets.forEach((el,i) => {
    el.classList.add("reveal");
    if (el.matches(".intro-grid > *:first-child,.visit-photo")) el.classList.add("reveal-left");
    if (el.matches(".intro-grid > *:last-child,.visit-copy")) el.classList.add("reveal-right");
    if (el.classList.contains("menu-card") || el.closest(".gallery-grid") || el.closest(".booking-form")) el.style.transitionDelay = `${(i%3)*75}ms`;
  });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}
    }),{threshold:.12,rootMargin:"0px 0px -35px 0px"});
    revealTargets.forEach(el=>observer.observe(el));
  } else revealTargets.forEach(el=>el.classList.add("is-visible"));

  const progress = document.querySelector(".scroll-progress"), heroImage = document.querySelector(".hero-visual img");
  let ticking = false;
  const updateScroll = () => {
    const max=document.documentElement.scrollHeight-window.innerHeight;
    if(progress) progress.style.width=`${max>0?(window.scrollY/max)*100:0}%`;
    if(heroImage&&window.innerWidth>800) heroImage.style.translate=`0 ${Math.min(window.scrollY*.055,36)}px`;
    else if(heroImage) heroImage.style.translate="0 0"; ticking=false;
  };
  window.addEventListener("scroll",()=>{if(!ticking){requestAnimationFrame(updateScroll);ticking=true;}},{passive:true}); updateScroll();
  if(window.matchMedia("(pointer:fine)").matches){
    const glow=document.createElement("div");glow.className="cursor-glow";glow.setAttribute("aria-hidden","true");document.body.appendChild(glow);
    let mx=0,my=0,raf=0;
    window.addEventListener("pointermove",e=>{mx=e.clientX;my=e.clientY;if(!raf)raf=requestAnimationFrame(()=>{glow.style.left=`${mx}px`;glow.style.top=`${my}px`;glow.classList.add("active");raf=0;});},{passive:true});
    document.addEventListener("pointerleave",()=>glow.classList.remove("active"));
    document.querySelectorAll(".btn,.header-cta").forEach(button=>{
      button.addEventListener("pointermove",e=>{const r=button.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;button.style.transform=`translate(${x*.07}px,${y*.1-2}px)`;});
      button.addEventListener("pointerleave",()=>button.style.transform="");
    });
    document.querySelectorAll(".hero-visual,.food-photo,.gallery-grid img").forEach(item=>{
      item.addEventListener("pointermove",e=>{if(!item.classList.contains("hero-visual"))return;const r=item.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;item.style.transform=`perspective(1000px) rotateY(${x*2.4}deg) rotateX(${-y*2.2}deg)`;});
      item.addEventListener("pointerleave",()=>item.style.transform="");
    });
  }
})();
