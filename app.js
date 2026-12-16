/* Lenis 1.1.13 smooth scroll */
!function(t,i){"object"==typeof exports&&"undefined"!=typeof module?module.exports=i():"function"==typeof define&&define.amd?define(i):(t="undefined"!=typeof globalThis?globalThis:t||self).Lenis=i()}(this,(function(){"use strict";function clamp(t,i,e){return Math.max(t,Math.min(i,e))}class Animate{constructor(){this.isRunning=!1,this.value=0,this.from=0,this.to=0,this.currentTime=0}advance(t){var i;if(!this.isRunning)return;let e=!1;if(this.duration&&this.easing){this.currentTime+=t;const i=clamp(0,this.currentTime/this.duration,1);e=i>=1;const s=e?1:this.easing(i);this.value=this.from+(this.to-this.from)*s}else this.lerp?(this.value=function damp(t,i,e,s){return function lerp(t,i,e){return(1-e)*t+e*i}(t,i,1-Math.exp(-e*s))}(this.value,this.to,60*this.lerp,t),Math.round(this.value)===this.to&&(this.value=this.to,e=!0)):(this.value=this.to,e=!0);e&&this.stop(),null===(i=this.onUpdate)||void 0===i||i.call(this,this.value,e)}stop(){this.isRunning=!1}fromTo(t,i,{lerp:e,duration:s,easing:o,onStart:n,onUpdate:l}){this.from=this.value=t,this.to=i,this.lerp=e,this.duration=s,this.easing=o,this.currentTime=0,this.isRunning=!0,null==n||n(),this.onUpdate=l}}class Dimensions{constructor(t,i,{autoResize:e=!0,debounce:s=250}={}){this.wrapper=t,this.content=i,this.width=0,this.height=0,this.scrollHeight=0,this.scrollWidth=0,this.resize=()=>{this.onWrapperResize(),this.onContentResize()},this.onWrapperResize=()=>{this.wrapper instanceof Window?(this.width=window.innerWidth,this.height=window.innerHeight):(this.width=this.wrapper.clientWidth,this.height=this.wrapper.clientHeight)},this.onContentResize=()=>{this.wrapper instanceof Window?(this.scrollHeight=this.content.scrollHeight,this.scrollWidth=this.content.scrollWidth):(this.scrollHeight=this.wrapper.scrollHeight,this.scrollWidth=this.wrapper.scrollWidth)},e&&(this.debouncedResize=function debounce(t,i){let e;return function(...s){let o=this;clearTimeout(e),e=setTimeout((()=>{e=void 0,t.apply(o,s)}),i)}}(this.resize,s),this.wrapper instanceof Window?window.addEventListener("resize",this.debouncedResize,!1):(this.wrapperResizeObserver=new ResizeObserver(this.debouncedResize),this.wrapperResizeObserver.observe(this.wrapper)),this.contentResizeObserver=new ResizeObserver(this.debouncedResize),this.contentResizeObserver.observe(this.content)),this.resize()}destroy(){var t,i;null===(t=this.wrapperResizeObserver)||void 0===t||t.disconnect(),null===(i=this.contentResizeObserver)||void 0===i||i.disconnect(),this.wrapper===window&&this.debouncedResize&&window.removeEventListener("resize",this.debouncedResize,!1)}get limit(){return{x:this.scrollWidth-this.width,y:this.scrollHeight-this.height}}}class Emitter{constructor(){this.events={}}emit(t,...i){var e;let s=this.events[t]||[];for(let t=0,o=s.length;t<o;t++)null===(e=s[t])||void 0===e||e.call(s,...i)}on(t,i){var e;return(null===(e=this.events[t])||void 0===e?void 0:e.push(i))||(this.events[t]=[i]),()=>{var e;this.events[t]=null===(e=this.events[t])||void 0===e?void 0:e.filter((t=>i!==t))}}off(t,i){var e;this.events[t]=null===(e=this.events[t])||void 0===e?void 0:e.filter((t=>i!==t))}destroy(){this.events={}}}const t=100/6,i={passive:!1};class VirtualScroll{constructor(e,s={wheelMultiplier:1,touchMultiplier:1}){this.element=e,this.options=s,this.touchStart={x:0,y:0},this.lastDelta={x:0,y:0},this.window={width:0,height:0},this.emitter=new Emitter,this.onTouchStart=t=>{const{clientX:i,clientY:e}=t.targetTouches?t.targetTouches[0]:t;this.touchStart.x=i,this.touchStart.y=e,this.lastDelta={x:0,y:0},this.emitter.emit("scroll",{deltaX:0,deltaY:0,event:t})},this.onTouchMove=t=>{const{clientX:i,clientY:e}=t.targetTouches?t.targetTouches[0]:t,s=-(i-this.touchStart.x)*this.options.touchMultiplier,o=-(e-this.touchStart.y)*this.options.touchMultiplier;this.touchStart.x=i,this.touchStart.y=e,this.lastDelta={x:s,y:o},this.emitter.emit("scroll",{deltaX:s,deltaY:o,event:t})},this.onTouchEnd=t=>{this.emitter.emit("scroll",{deltaX:this.lastDelta.x,deltaY:this.lastDelta.y,event:t})},this.onWheel=i=>{let{deltaX:e,deltaY:s,deltaMode:o}=i;e*=1===o?t:2===o?this.window.width:1,s*=1===o?t:2===o?this.window.height:1,e*=this.options.wheelMultiplier,s*=this.options.wheelMultiplier,this.emitter.emit("scroll",{deltaX:e,deltaY:s,event:i})},this.onWindowResize=()=>{this.window={width:window.innerWidth,height:window.innerHeight}},window.addEventListener("resize",this.onWindowResize,!1),this.onWindowResize(),this.element.addEventListener("wheel",this.onWheel,i),this.element.addEventListener("touchstart",this.onTouchStart,i),this.element.addEventListener("touchmove",this.onTouchMove,i),this.element.addEventListener("touchend",this.onTouchEnd,i)}on(t,i){return this.emitter.on(t,i)}destroy(){this.emitter.destroy(),window.removeEventListener("resize",this.onWindowResize,!1),this.element.removeEventListener("wheel",this.onWheel,i),this.element.removeEventListener("touchstart",this.onTouchStart,i),this.element.removeEventListener("touchmove",this.onTouchMove,i),this.element.removeEventListener("touchend",this.onTouchEnd,i)}}return class Lenis{constructor({wrapper:t=window,content:i=document.documentElement,eventsTarget:e=t,smoothWheel:s=!0,syncTouch:o=!1,syncTouchLerp:n=.075,touchInertiaMultiplier:l=35,duration:r,easing:h=(t=>Math.min(1,1.001-Math.pow(2,-10*t))),lerp:a=.1,infinite:c=!1,orientation:u="vertical",gestureOrientation:d="vertical",touchMultiplier:p=1,wheelMultiplier:m=1,autoResize:v=!0,prevent:g,virtualScroll:S,__experimental__naiveDimensions:w=!1}={}){this._isScrolling=!1,this._isStopped=!1,this._isLocked=!1,this._preventNextNativeScrollEvent=!1,this._resetVelocityTimeout=null,this.time=0,this.userData={},this.lastVelocity=0,this.velocity=0,this.direction=0,this.animate=new Animate,this.emitter=new Emitter,this.onPointerDown=t=>{1===t.button&&this.reset()},this.onVirtualScroll=t=>{if("function"==typeof this.options.virtualScroll&&!1===this.options.virtualScroll(t))return;const{deltaX:i,deltaY:e,event:s}=t;if(this.emitter.emit("virtual-scroll",{deltaX:i,deltaY:e,event:s}),s.ctrlKey)return;const o=s.type.includes("touch"),n=s.type.includes("wheel");this.isTouching="touchstart"===s.type||"touchmove"===s.type;if(this.options.syncTouch&&o&&"touchstart"===s.type&&!this.isStopped&&!this.isLocked)return void this.reset();const l=0===i&&0===e,r="vertical"===this.options.gestureOrientation&&0===e||"horizontal"===this.options.gestureOrientation&&0===i;if(l||r)return;let h=s.composedPath();h=h.slice(0,h.indexOf(this.rootElement));const a=this.options.prevent;if(h.find((t=>{var i,e,s,l,r;return t instanceof HTMLElement&&("function"==typeof a&&(null==a?void 0:a(t))||(null===(i=t.hasAttribute)||void 0===i?void 0:i.call(t,"data-lenis-prevent"))||o&&(null===(e=t.hasAttribute)||void 0===e?void 0:e.call(t,"data-lenis-prevent-touch"))||n&&(null===(s=t.hasAttribute)||void 0===s?void 0:s.call(t,"data-lenis-prevent-wheel"))||(null===(l=t.classList)||void 0===l?void 0:l.contains("lenis"))&&!(null===(r=t.classList)||void 0===r?void 0:r.contains("lenis-stopped")))})))return;if(this.isStopped||this.isLocked)return void s.preventDefault();if(!(this.options.syncTouch&&o||this.options.smoothWheel&&n))return this.isScrolling="native",void this.animate.stop();s.preventDefault();let c=e;"both"===this.options.gestureOrientation?c=Math.abs(e)>Math.abs(i)?e:i:"horizontal"===this.options.gestureOrientation&&(c=i);const u=o&&this.options.syncTouch,d=o&&"touchend"===s.type&&Math.abs(c)>5;d&&(c=this.velocity*this.options.touchInertiaMultiplier),this.scrollTo(this.targetScroll+c,Object.assign({programmatic:!1},u?{lerp:d?this.options.syncTouchLerp:1}:{lerp:this.options.lerp,duration:this.options.duration,easing:this.options.easing}))},this.onNativeScroll=()=>{if(null!==this._resetVelocityTimeout&&(clearTimeout(this._resetVelocityTimeout),this._resetVelocityTimeout=null),this._preventNextNativeScrollEvent)this._preventNextNativeScrollEvent=!1;else if(!1===this.isScrolling||"native"===this.isScrolling){const t=this.animatedScroll;this.animatedScroll=this.targetScroll=this.actualScroll,this.lastVelocity=this.velocity,this.velocity=this.animatedScroll-t,this.direction=Math.sign(this.animatedScroll-t),this.isScrolling="native",this.emit(),0!==this.velocity&&(this._resetVelocityTimeout=setTimeout((()=>{this.lastVelocity=this.velocity,this.velocity=0,this.isScrolling=!1,this.emit()}),400))}},window.lenisVersion="1.1.13",t&&t!==document.documentElement&&t!==document.body||(t=window),this.options={wrapper:t,content:i,eventsTarget:e,smoothWheel:s,syncTouch:o,syncTouchLerp:n,touchInertiaMultiplier:l,duration:r,easing:h,lerp:a,infinite:c,gestureOrientation:d,orientation:u,touchMultiplier:p,wheelMultiplier:m,autoResize:v,prevent:g,virtualScroll:S,__experimental__naiveDimensions:w},this.dimensions=new Dimensions(t,i,{autoResize:v}),this.updateClassName(),this.targetScroll=this.animatedScroll=this.actualScroll,this.options.wrapper.addEventListener("scroll",this.onNativeScroll,!1),this.options.wrapper.addEventListener("pointerdown",this.onPointerDown,!1),this.virtualScroll=new VirtualScroll(e,{touchMultiplier:p,wheelMultiplier:m}),this.virtualScroll.on("scroll",this.onVirtualScroll)}destroy(){this.emitter.destroy(),this.options.wrapper.removeEventListener("scroll",this.onNativeScroll,!1),this.options.wrapper.removeEventListener("pointerdown",this.onPointerDown,!1),this.virtualScroll.destroy(),this.dimensions.destroy(),this.cleanUpClassName()}on(t,i){return this.emitter.on(t,i)}off(t,i){return this.emitter.off(t,i)}setScroll(t){this.isHorizontal?this.rootElement.scrollLeft=t:this.rootElement.scrollTop=t}resize(){this.dimensions.resize(),this.animatedScroll=this.targetScroll=this.actualScroll,this.emit()}emit(){this.emitter.emit("scroll",this)}reset(){this.isLocked=!1,this.isScrolling=!1,this.animatedScroll=this.targetScroll=this.actualScroll,this.lastVelocity=this.velocity=0,this.animate.stop()}start(){this.isStopped&&(this.isStopped=!1,this.reset())}stop(){this.isStopped||(this.isStopped=!0,this.animate.stop(),this.reset())}raf(t){const i=t-(this.time||t);this.time=t,this.animate.advance(.001*i)}scrollTo(t,{offset:i=0,immediate:e=!1,lock:s=!1,duration:o=this.options.duration,easing:n=this.options.easing,lerp:l=this.options.lerp,onStart:r,onComplete:h,force:a=!1,programmatic:c=!0,userData:u}={}){if(!this.isStopped&&!this.isLocked||a){if("string"==typeof t&&["top","left","start"].includes(t))t=0;else if("string"==typeof t&&["bottom","right","end"].includes(t))t=this.limit;else{let e;if("string"==typeof t?e=document.querySelector(t):t instanceof HTMLElement&&(null==t?void 0:t.nodeType)&&(e=t),e){if(this.options.wrapper!==window){const t=this.rootElement.getBoundingClientRect();i-=this.isHorizontal?t.left:t.top}const s=e.getBoundingClientRect();t=(this.isHorizontal?s.left:s.top)+this.animatedScroll}}if("number"==typeof t){if(t+=i,t=Math.round(t),this.options.infinite?c&&(this.targetScroll=this.animatedScroll=this.scroll):t=clamp(0,t,this.limit),t===this.targetScroll)return null==r||r(this),void(null==h||h(this));if(this.userData=null!=u?u:{},e)return this.animatedScroll=this.targetScroll=t,this.setScroll(this.scroll),this.reset(),this.preventNextNativeScrollEvent(),this.emit(),null==h||h(this),void(this.userData={});c||(this.targetScroll=t),this.animate.fromTo(this.animatedScroll,t,{duration:o,easing:n,lerp:l,onStart:()=>{s&&(this.isLocked=!0),this.isScrolling="smooth",null==r||r(this)},onUpdate:(t,i)=>{this.isScrolling="smooth",this.lastVelocity=this.velocity,this.velocity=t-this.animatedScroll,this.direction=Math.sign(this.velocity),this.animatedScroll=t,this.setScroll(this.scroll),c&&(this.targetScroll=t),i||this.emit(),i&&(this.reset(),this.emit(),null==h||h(this),this.userData={},this.preventNextNativeScrollEvent())}})}}}preventNextNativeScrollEvent(){this._preventNextNativeScrollEvent=!0,requestAnimationFrame((()=>{this._preventNextNativeScrollEvent=!1}))}get rootElement(){return this.options.wrapper===window?document.documentElement:this.options.wrapper}get limit(){return this.options.__experimental__naiveDimensions?this.isHorizontal?this.rootElement.scrollWidth-this.rootElement.clientWidth:this.rootElement.scrollHeight-this.rootElement.clientHeight:this.dimensions.limit[this.isHorizontal?"x":"y"]}get isHorizontal(){return"horizontal"===this.options.orientation}get actualScroll(){return this.isHorizontal?this.rootElement.scrollLeft:this.rootElement.scrollTop}get scroll(){return this.options.infinite?function modulo(t,i){return(t%i+i)%i}(this.animatedScroll,this.limit):this.animatedScroll}get progress(){return 0===this.limit?1:this.scroll/this.limit}get isScrolling(){return this._isScrolling}set isScrolling(t){this._isScrolling!==t&&(this._isScrolling=t,this.updateClassName())}get isStopped(){return this._isStopped}set isStopped(t){this._isStopped!==t&&(this._isStopped=t,this.updateClassName())}get isLocked(){return this._isLocked}set isLocked(t){this._isLocked!==t&&(this._isLocked=t,this.updateClassName())}get isSmooth(){return"smooth"===this.isScrolling}get className(){let t="lenis";return this.isStopped&&(t+=" lenis-stopped"),this.isLocked&&(t+=" lenis-locked"),this.isScrolling&&(t+=" lenis-scrolling"),"smooth"===this.isScrolling&&(t+=" lenis-smooth"),t}updateClassName(){this.cleanUpClassName(),this.rootElement.className=`${this.rootElement.className} ${this.className}`.trim()}cleanUpClassName(){this.rootElement.className=this.rootElement.className.replace(/lenis(-\w+)?/g,"").trim()}}}));

/* App */
'use strict';

    (() => {
      const products = JSON.parse(document.getElementById('product-data').textContent);
      const $ = id => document.getElementById(id);
      const money = value => 'BDT ' + new Intl.NumberFormat('en-US').format(value);
      const SIZES = [2, 5, 8, 10, 15, 30];
      const REFERENCE_ML = 100;
      const selectedSizes = products.map(() => 2);
      const priceFor = (index, ml) => Math.round(products[index].price * ml / REFERENCE_ML * 100) / 100;
      const unitPrice = index => priceFor(index, selectedSizes[index]);
      const two = value => String(value).padStart(2, '0');
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      const heart = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>';

      // Editorial fallback if an embedded product image ever fails
      const fallbackUrl = p => {
        const label = (p.brand + ' · ' + p.name).replace(/[<>&]/g, '').slice(0, 48);
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="660"><rect width="100%" height="100%" fill="#2A0F0D"/><text x="50%" y="50%" fill="#F6EADB" font-family="Arial,sans-serif" font-size="27" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      };

      function attachImageWithFallback(imgEl, p) {
        imgEl.onerror = () => {
          imgEl.onerror = null;
          imgEl.src = fallbackUrl(p);
        };
        imgEl.src = p.image;
      }

      /* ========================================================================
         1. LENIS 1.1.13 SMOOTH SCROLL + INSTANT NAV & FAB THEME SWITCHING
         ======================================================================== */
      let lenis = null;
      if (typeof Lenis !== 'undefined' && !reducedMotion.matches) {
        lenis = new Lenis({
          duration: 1.25,
          easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 1,
          autoRaf: false
        });
      }

      const header = $('siteHeader');
      const chatFab = $('chatFab');
      const secCategories = $('categories');
      const secCollection = $('collection');
      const secProcess = $('processSection');

      function updateChromeTheme() {
        const navH = header.offsetHeight || 76;
        const catRect = secCategories.getBoundingClientRect();
        const colRect = secCollection.getBoundingClientRect();
        const procRect = secProcess.getBoundingClientRect();

        header.classList.remove('theme-red', 'theme-cream2', 'theme-dark');
        chatFab.classList.remove('theme-red', 'theme-light');

        if (procRect.top <= navH * 0.5) {
          header.classList.add('theme-dark');
          chatFab.classList.add('theme-light');
        } else if (colRect.top <= navH * 0.5) {
          header.classList.add('theme-cream2');
          chatFab.classList.add('theme-red');
        } else if (catRect.top <= navH * 0.5) {
          header.classList.add('theme-red');
          chatFab.classList.add('theme-light');
        }
      }

      function rafLoop(now) {
        if (lenis) lenis.raf(now);
        updateChromeTheme();
        requestAnimationFrame(rafLoop);
      }
      requestAnimationFrame(rafLoop);

      // Smooth anchor links routed through Lenis when active
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', e => {
          const href = anchor.getAttribute('href');
          if (!href || href === '#') {
            e.preventDefault();
            if (lenis) lenis.scrollTo(0, { duration: 1.2 });
            else window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
            return;
          }
          const target = document.querySelector(href);
          if (target) {
            e.preventDefault();
            if (lenis) lenis.scrollTo(target, { offset: -64, duration: 1.2 });
            else target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
          }
        });
      });

      /* ========================================================================
         2. STAGGERED TEXT REVEAL ON LOAD (Morello House 120 + i * 70ms)
         ======================================================================== */
      function triggerHeroReveal() {
        const items = document.querySelectorAll('.reveal-item');
        items.forEach((el, i) => {
          el.style.animationDelay = `${120 + i * 70}ms`;
          el.classList.add('is-revealed');
        });
      }

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(triggerHeroReveal);
      } else {
        triggerHeroReveal();
      }
      setTimeout(triggerHeroReveal, 2500);

      /* ========================================================================
         3. TACTILE 3D TILT PHYSICS ON FEATURED BOTTLE STAGE
         ======================================================================== */
      const bottleStage = $('imageFrame');
      if (bottleStage && !reducedMotion.matches) {
        bottleStage.addEventListener('pointermove', e => {
          if (e.pointerType !== 'mouse') return;
          const r = bottleStage.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          bottleStage.style.transform = `perspective(900px) rotateY(${nx * 7}deg) rotateX(${-ny * 7}deg)`;
        });
        bottleStage.addEventListener('pointerleave', () => {
          bottleStage.style.transform = '';
        });
      }

      /* ========================================================================
         4. STATE, CART, SAVED EDIT & ORDER LOGIC
         ======================================================================== */
      let active = 0;
      let orderIndex = 0;
      let checkoutMode = 'single';
      let cart = [];
      const CART_KEY = 'lamordecants-cart-v1';
      let detailIndex = 0;
      let saved = new Set();
      let filter = 'all';
      let category = 'all';
      const categoryNames = { all: 'All categories', men: 'Men', women: 'Women', unisex: 'Unisex' };
      let lastFocus = null;
      let toastTimer;
      let sending = false;
      const cards = [];
      const tabs = [];

      const orderDialog = $('orderDialog');
      const detailDialog = $('detailDialog');
      const cartDialog = $('cartDialog');
      const form = $('billingForm');
      const quantity = $('quantity');
      const submit = $('placeOrder');

      try {
        const stored = JSON.parse(localStorage.getItem('scent-archive-saved-v1') || '[]');
        if (Array.isArray(stored)) saved = new Set(stored.filter(id => Number.isInteger(id) && id >= 0 && id < products.length));
      } catch { /* Memory fallback */ }

      try {
        const stored = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        if (Array.isArray(stored)) {
          const entries = new Map();
          stored.slice(0, 60).forEach(item => {
            if (!item || !Number.isInteger(item.index) || item.index < 0 || item.index >= products.length || !SIZES.includes(item.ml) || !Number.isInteger(item.qty) || item.qty < 1 || item.qty > 99) return;
            const key = item.index + '-' + item.ml;
            const prev = entries.get(key);
            entries.set(key, { index: item.index, ml: item.ml, qty: Math.min(99, item.qty + (prev?.qty || 0)) });
          });
          cart = [...entries.values()];
        }
      } catch { /* Memory fallback */ }

      const cartTotal = () => cart.reduce((sum, item) => sum + priceFor(item.index, item.ml) * item.qty, 0);
      const cartUnits = () => cart.reduce((sum, item) => sum + item.qty, 0);
      const cartLines = () => cart.map((item, i) => {
        const p = products[item.index];
        return `${i + 1}. ${p.brand} — ${p.name} | ${item.ml} ml | Qty: ${item.qty} | Unit: ${money(priceFor(item.index, item.ml))} | Total: ${money(priceFor(item.index, item.ml) * item.qty)}`;
      });

      function persistCart() {
        try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
        renderCart();
      }

      function animate(element, className) {
        if (reducedMotion.matches) return;
        element.classList.remove(className);
        void element.offsetWidth;
        element.classList.add(className);
      }

      function notify(message) {
        clearTimeout(toastTimer);
        $('toast').textContent = message;
        $('toast').hidden = false;
        toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2600);
      }

      function addToCart(index) {
        const ml = selectedSizes[index];
        const item = cart.find(entry => entry.index === index && entry.ml === ml);
        if (item?.qty >= 99) {
          notify('Maximum 99 units per size in your cart');
          return;
        }
        if (item) item.qty++;
        else cart.push({ index, ml, qty: 1 });
        persistCart();
        animate($('openCart'), 'bump');
        animate($('cartBar'), 'bump');
        if (detailDialog.open) detailDialog.close();
        notify(`${products[index].name} · ${ml} ml added to your cart`);
      }

      function renderCart() {
        const units = cartUnits();
        const bar = $('cartBar');
        bar.hidden = !units;
        bar.textContent = `View cart · ${units} ${units === 1 ? 'item' : 'items'} · ${money(cartTotal())}`;
        $('cartCount').textContent = units;
        $('openCart').setAttribute('aria-label', `Open cart, ${units} ${units === 1 ? 'item' : 'items'}`);
        $('cartEmpty').hidden = cart.length > 0;
        $('cartContents').hidden = cart.length === 0;
        $('cartSubtotal').textContent = money(cartTotal());
        $('cartItems').replaceChildren();

        cart.forEach((item, index) => {
          const p = products[item.index];
          const row = document.createElement('article');
          row.className = 'cart-item';
          row.innerHTML = '<img width="62" height="74" alt=""><div class="cart-item-copy"><h3></h3><p class="cart-item-meta"></p><div class="cart-item-tools"><div class="quantity"><button type="button" data-step="-1">−</button><span class="cart-line-quantity"></span><button type="button" data-step="1">+</button></div><button class="cart-remove" type="button">Remove</button></div></div><strong class="cart-line-total"></strong>';
          attachImageWithFallback(row.querySelector('img'), p);
          row.querySelector('h3').textContent = `${p.brand} — ${p.name}`;
          row.querySelector('.cart-item-meta').textContent = `${item.ml} ml · ${money(priceFor(item.index, item.ml))} each (est.)`;
          row.querySelector('.cart-line-quantity').textContent = item.qty;
          row.querySelector('.cart-line-total').textContent = money(priceFor(item.index, item.ml) * item.qty);

          row.querySelectorAll('[data-step]').forEach(button => {
            const step = Number(button.dataset.step);
            button.setAttribute('aria-label', `${step > 0 ? 'Increase' : 'Decrease'} quantity of ${p.name}`);
            button.disabled = step < 0 ? item.qty <= 1 : item.qty >= 99;
            button.addEventListener('click', () => {
              item.qty = Math.max(1, Math.min(99, item.qty + step));
              persistCart();
              $('cartAnnouncement').textContent = 'Quantity updated. Estimated cart subtotal ' + money(cartTotal());
            });
          });

          const remove = row.querySelector('.cart-remove');
          remove.addEventListener('click', () => {
            cart.splice(index, 1);
            persistCart();
            $('cartAnnouncement').textContent = `${p.name} removed.`;
          });

          $('cartItems').append(row);
        });
      }

      function openDialog(dialog) {
        if (!document.activeElement?.closest('dialog')) lastFocus = document.activeElement;
        if (detailDialog.open) detailDialog.close();
        if (orderDialog.open) orderDialog.close();
        if (cartDialog.open) cartDialog.close();
        $('toast').hidden = true;
        if (lenis) lenis.stop();
        dialog.showModal();
      }

      function openCart() {
        renderCart();
        openDialog(cartDialog);
      }

      function configureCheckout() {
        if (!sending) {
          submit.disabled = false;
          submit.innerHTML = 'PLACE ORDER <span aria-hidden="true">↗</span>';
        }
        const isCart = checkoutMode === 'cart';
        $('singleOrderSummary').hidden = isCart;
        $('orderSizes').closest('.size-selector').hidden = isCart;
        quantity.disabled = isCart;
        $('cartItemsField').disabled = !isCart;
        $('cartUnitsField').disabled = !isCart;
        $('cartCheckoutSummary').hidden = !isCart;

        if (isCart) {
          const heading = document.createElement('strong');
          heading.textContent = `Your cart · ${cartUnits()} units across ${cart.length} selections`;
          const list = document.createElement('ul');
          cartLines().forEach(line => {
            const li = document.createElement('li');
            li.textContent = line;
            list.append(li);
          });
          $('cartCheckoutSummary').replaceChildren(heading, list);
        }
      }

      function openCartCheckout() {
        if (!cart.length) return;
        checkoutMode = 'cart';
        configureCheckout();
        updateOrder();
        $('orderStatus').textContent = '';
        openDialog(orderDialog);
      }

      function updateSavedUI() {
        $('savedCount').textContent = saved.size;
        $('heroSave').setAttribute('aria-pressed', String(saved.has(active)));
        cards.forEach((card, i) => {
          card.querySelector('.card-save').setAttribute('aria-pressed', String(saved.has(i)));
        });
        $('savedFilterCount').textContent = saved.size;
      }

      function toggleSave(index) {
        const wasSaved = saved.has(index);
        if (wasSaved) saved.delete(index);
        else saved.add(index);
        try { localStorage.setItem('scent-archive-saved-v1', JSON.stringify([...saved])); } catch {}
        updateSavedUI();
        applyFilters();
        notify(wasSaved ? 'Removed from your saved edit' : 'Added to your saved edit');
      }

      function renderNotes(target, notes) {
        target.replaceChildren(...notes.split('·').map(note => {
          const li = document.createElement('li');
          li.textContent = note.trim();
          return li;
        }));
      }

      function mountSizes(container, index) {
        container.dataset.productIndex = index;
        if (!container.children.length) {
          SIZES.forEach(ml => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'size-option';
            button.dataset.ml = ml;
            button.textContent = String(ml).padStart(2, '0') + 'ml';
            button.addEventListener('click', () => {
              const selectedIndex = Number(container.dataset.productIndex);
              selectedSizes[selectedIndex] = ml;
              refreshPrices();
              sortProducts();
            });
            container.append(button);
          });
        }
        [...container.children].forEach(btn =>
          btn.setAttribute('aria-pressed', String(Number(btn.dataset.ml) === selectedSizes[index]))
        );
      }

      function refreshPrices() {
        document.querySelectorAll('.size-options[data-product-index]').forEach(container => {
          const index = Number(container.dataset.productIndex);
          [...container.children].forEach(btn =>
            btn.setAttribute('aria-pressed', String(Number(btn.dataset.ml) === selectedSizes[index]))
          );
        });
        cards.forEach((card, i) => {
          card.querySelector('.card-price').textContent = money(unitPrice(i));
        });
        $('heroPrice').textContent = money(unitPrice(active));
        $('heroSizeLabel').textContent = 'Estimated · ' + selectedSizes[active] + ' ml';
        $('detailPrice').textContent = `${money(unitPrice(detailIndex))} · ${selectedSizes[detailIndex]} ml (estimated)`;
        updateOrder();
      }

      function showProduct(index, announce = true) {
        active = (index + products.length) % products.length;
        const p = products[active];
        $('heroBrand').textContent = p.brand;
        $('heroTitle').textContent = p.name;
        $('heroTagline').textContent = p.tagline;
        $('heroDescription').textContent = p.description;
        mountSizes($('heroSizes'), active);
        refreshPrices();
        renderNotes($('heroNotes'), p.notes);
        attachImageWithFallback($('heroImage'), p);
        $('heroImage').alt = `${p.brand} ${p.name} fragrance`;
        $('photoNumber').textContent = two(active + 1);
        $('current').textContent = two(active + 1);
        $('captionName').textContent = `${p.brand} / ${p.name}`;

        tabs.forEach((tab, i) => tab.setAttribute('aria-current', String(i === active)));
        const rail = $('scentTabs');
        const target = tabs[active];
        rail.scrollTo({
          left: target.offsetLeft - rail.offsetLeft - rail.clientWidth / 2 + target.clientWidth / 2,
          behavior: reducedMotion.matches ? 'instant' : 'smooth'
        });

        updateSavedUI();
        animate($('heroCopy'), 'entering');
        animate($('heroImage'), 'entering');
        if (announce) {
          $('carouselAnnouncement').textContent = `${active + 1} of ${products.length}: ${p.brand} ${p.name}, ${selectedSizes[active]} ml, estimated ${money(unitPrice(active))}`;
        }
      }

      function openDetails(index) {
        detailIndex = index;
        const p = products[index];
        $('detailBrand').textContent = p.brand;
        $('detailTitle').textContent = p.name;
        attachImageWithFallback($('detailImage'), p);
        $('detailImage').alt = `${p.brand} ${p.name} fragrance`;
        $('detailDescription').textContent = p.description;
        mountSizes($('detailSizes'), index);
        refreshPrices();
        renderNotes($('detailNotes'), p.notes);
        openDialog(detailDialog);
      }

      function updateOrder() {
        if (checkoutMode === 'cart') {
          $('orderSubtotal').textContent = money(cartTotal());
          $('orderProductField').value = `Cart order — ${cart.length} selections`;
          $('orderUnitField').value = 'See individual cart items (estimated)';
          $('orderSizeField').value = 'See individual cart items';
          $('cartItemsField').value = cartLines().join('\n');
          $('cartUnitsField').value = cartUnits();
          $('orderSubtotalField').value = money(cartTotal());
          $('orderSubject').value = `New cart order — lamordecants — ${cartUnits()} units`;
          return;
        }
        const p = products[orderIndex];
        const count = Number(quantity.value);
        const valid = Number.isInteger(count) && count >= 1 && count <= 99;
        $('orderSubtotal').textContent = valid ? money(unitPrice(orderIndex) * count) : '—';
        $('orderProductField').value = `${p.brand} — ${p.name}`;
        $('orderUnitField').value = `${money(unitPrice(orderIndex))} (estimated)`;
        $('orderSizeField').value = `${selectedSizes[orderIndex]} ml`;
        $('orderUnit').textContent = `${selectedSizes[orderIndex]} ml · ${money(unitPrice(orderIndex))} each (estimated)`;
        $('orderSubtotalField').value = valid ? money(unitPrice(orderIndex) * count) : '';
        $('orderSubject').value = `New fragrance order — ${p.brand} ${p.name} — ${selectedSizes[orderIndex]} ml`;
        $('quantityMinus').disabled = valid && count <= 1;
        $('quantityPlus').disabled = valid && count >= 99;
      }

      function openOrder(index) {
        checkoutMode = 'single';
        configureCheckout();
        orderIndex = index;
        const p = products[index];
        $('orderProduct').textContent = `${p.brand} — ${p.name}`;
        mountSizes($('orderSizes'), index);
        attachImageWithFallback($('orderImage'), p);
        quantity.value = '1';
        $('orderStatus').textContent = '';
        updateOrder();
        openDialog(orderDialog);
      }

      function applyFilters() {
        const term = $('search').value.trim().toLocaleLowerCase();
        let count = 0;
        cards.forEach((card, i) => {
          const p = products[i];
          const matches = `${p.brand} ${p.name} ${p.notes} ${p.description}`.toLocaleLowerCase().includes(term);
          const visible = matches && (filter === 'all' || saved.has(i)) && (category === 'all' || p.category === category);
          card.hidden = !visible;
          if (visible) count++;
        });
        $('resultCount').textContent = `${count} ${count === 1 ? 'fragrance' : 'fragrances'}${category !== 'all' ? ' · ' + categoryNames[category] : ''}${filter === 'saved' ? ' in your saved edit' : ' in the collection'}`;
        $('emptyState').hidden = count > 0;
        $('emptyTitle').textContent = filter === 'saved' && saved.size === 0 ? 'Your edit starts here.' : 'No scents found.';
        $('emptyDescription').textContent = filter === 'saved' && saved.size === 0 ? 'Tap the heart on a fragrance to save it for later.' : 'Try a different name, brand or scent note.';
        document.querySelectorAll('[data-filter]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter)));
        document.querySelectorAll('[data-category-filter]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.categoryFilter === category)));
      }

      function chooseFilter(value) {
        filter = value;
        if (value === 'all') category = 'all';
        applyFilters();
      }

      // Render Product Cards & Selector Thumbnails
      products.forEach((p, i) => {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'scent-tab';
        tab.setAttribute('aria-label', `Show ${p.brand} ${p.name}`);
        tab.setAttribute('aria-current', String(i === active));
        const thumb = document.createElement('img');
        attachImageWithFallback(thumb, p);
        thumb.alt = '';
        thumb.width = 46;
        thumb.height = 52;
        tab.append(thumb);
        tab.addEventListener('click', () => showProduct(i));
        $('scentTabs').append(tab);
        tabs.push(tab);

        const card = document.createElement('article');
        card.className = 'product-card';
        card.innerHTML = `<button class="card-image-button" type="button"><img loading="lazy" width="400" height="432" alt=""></button><button class="card-save" type="button" aria-pressed="false">${heart}</button><p class="card-brand"></p><h3 class="card-title"><button type="button"></button></h3><div class="size-options card-sizes" role="group"></div><div class="card-bottom"><span><span class="card-price-label">EST. PRICE</span><span class="card-price"></span></span><button class="card-order" type="button">ADD +</button></div>`;

        const imgBtn = card.querySelector('.card-image-button');
        imgBtn.setAttribute('aria-label', `Discover ${p.brand} ${p.name}`);
        attachImageWithFallback(card.querySelector('img'), p);
        card.querySelector('img').alt = `${p.brand} ${p.name}`;
        card.querySelector('.card-brand').textContent = p.brand;
        card.querySelector('.card-title button').textContent = p.name;
        card.querySelector('.card-price').textContent = money(unitPrice(i));
        mountSizes(card.querySelector('.card-sizes'), i);

        imgBtn.addEventListener('click', () => openDetails(i));
        card.querySelector('.card-title button').addEventListener('click', () => openDetails(i));
        card.querySelector('.card-save').addEventListener('click', () => toggleSave(i));
        card.querySelector('.card-order').addEventListener('click', () => addToCart(i));

        $('productGrid').append(card);
        cards.push(card);
      });

      // Populate Category Card Images
      [
        { name: 'men', img: 'categoryMenImage', count: 'categoryMenCount', idx: 1 },
        { name: 'women', img: 'categoryWomenImage', count: 'categoryWomenCount', idx: 0 },
        { name: 'unisex', img: 'categoryUnisexImage', count: 'categoryUnisexCount', idx: 6 }
      ].forEach(c => {
        attachImageWithFallback($(c.img), products[c.idx]);
        const n = products.filter(prod => prod.category === c.name).length;
        $(c.count).textContent = `${n} fragrances`;
      });

      // Wire Controls
      $('heroSave').innerHTML = heart;
      $('heroSave').addEventListener('click', () => toggleSave(active));
      $('previous').addEventListener('click', () => showProduct(active - 1));
      $('next').addEventListener('click', () => showProduct(active + 1));
      $('heroDiscover').addEventListener('click', () => openDetails(active));
      $('heroOrder').addEventListener('click', () => addToCart(active));
      $('detailOrder').addEventListener('click', () => addToCart(detailIndex));
      $('detailBuyNow').addEventListener('click', () => openOrder(detailIndex));
      $('openCart').addEventListener('click', openCart);
      $('cartBar').addEventListener('click', openCart);
      $('continueShopping').addEventListener('click', () => cartDialog.close());
      $('checkoutCart').addEventListener('click', openCartCheckout);

      $('detailView').addEventListener('click', () => {
        detailDialog.close();
        showProduct(detailIndex);
        if (lenis) lenis.scrollTo(0, { duration: 1.1 });
        else window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      });

      document.querySelectorAll('[data-shop-category]').forEach(link => {
        link.addEventListener('click', () => {
          category = link.dataset.shopCategory;
          filter = 'all';
          $('search').value = '';
          applyFilters();
        });
      });

      document.querySelectorAll('[data-category-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
          category = btn.dataset.categoryFilter;
          applyFilters();
        });
      });

      $('viewAllCategories').addEventListener('click', () => {
        category = 'all';
        filter = 'all';
        $('search').value = '';
        applyFilters();
      });

      $('search').addEventListener('input', applyFilters);
      $('navSearchBtn').addEventListener('click', () => {
        setTimeout(() => $('search').focus(), 400);
      });

      document.querySelectorAll('[data-filter]').forEach(btn =>
        btn.addEventListener('click', () => chooseFilter(btn.dataset.filter))
      );
      $('savedLink').addEventListener('click', () => {
        category = 'all';
        $('search').value = '';
        chooseFilter('saved');
      });
      $('collectionLink').addEventListener('click', () => {
        $('search').value = '';
        chooseFilter('all');
      });
      $('resetFilters').addEventListener('click', () => {
        $('search').value = '';
        chooseFilter('all');
        $('search').focus();
      });

      quantity.addEventListener('input', updateOrder);
      $('quantityMinus').addEventListener('click', () => {
        if (!quantity.validity.valid) quantity.value = '1'; else quantity.stepDown();
        updateOrder();
      });
      $('quantityPlus').addEventListener('click', () => {
        if (!quantity.validity.valid) quantity.value = '1'; else quantity.stepUp();
        updateOrder();
      });

      // Dialog Close & Lenis Resume
      for (const dialog of [detailDialog, orderDialog, cartDialog]) {
        dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
        dialog.addEventListener('close', () => {
          if (!document.querySelector('dialog[open]')) {
            if (lenis) lenis.start();
            if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
          }
        });
      }

      // Keyboard & Touch Carousel Controls
      $('featuredScent').addEventListener('keydown', e => {
        if (e.target.closest('input,textarea,select') || document.querySelector('dialog[open]')) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          showProduct(active + (e.key === 'ArrowRight' ? 1 : -1));
        }
      });

      let touchStart = null;
      bottleStage.addEventListener('touchstart', e => {
        if (e.touches.length !== 1) { touchStart = null; return; }
        touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }, { passive: true });

      bottleStage.addEventListener('touchend', e => {
        if (!touchStart) return;
        const dx = e.changedTouches[0].clientX - touchStart.x;
        const dy = e.changedTouches[0].clientY - touchStart.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          showProduct(active + (dx < 0 ? 1 : -1));
        }
        touchStart = null;
      }, { passive: true });

      // WhatsApp & Direct FormSubmit Checkout
      $('whatsappOrder').addEventListener('click', e => {
        if (checkoutMode === 'cart' && !cart.length) {
          e.preventDefault();
          $('orderStatus').textContent = 'Your cart is empty.';
          return;
        }
        if (!form.reportValidity()) {
          e.preventDefault();
          return;
        }
        updateOrder();
        const p = products[orderIndex];
        const data = new FormData(form);
        const val = name => String(data.get(name) || '').trim();
        const count = Number(quantity.value);
        const lines = [
          'Hello lamordecants! I would like to request an order.', '',
          ...(checkoutMode === 'cart' ? [
            'CART ORDER', ...cartLines(),
            `Total units: ${cartUnits()}`,
            `Estimated subtotal: ${money(cartTotal())}`, ''
          ] : [
            `Fragrance: ${p.brand} — ${p.name}`,
            `Decant size: ${selectedSizes[orderIndex]} ml`,
            `Quantity: ${count}`,
            `Estimated subtotal: ${money(unitPrice(orderIndex) * count)}`, ''
          ]),
          `Name: ${val('name')}`,
          `Phone: ${val('phone')}`,
          ...(val('email') ? [`Email: ${val('email')}`] : []),
          `Address: ${val('address')}, ${val('city')}, ${val('country')}`,
          ...(val('postal') ? [`Postal code: ${val('postal')}`] : []),
          'Prices are estimates; please confirm the final total and delivery charges.',
          ...(val('notes') ? [`Notes: ${val('notes')}`] : [])
        ];
        e.currentTarget.href = 'https://wa.me/8801743599248?text=' + encodeURIComponent(lines.join('\n'));
        $('orderStatus').textContent = 'WhatsApp draft prepared. Review and tap Send in WhatsApp.';
      });

      form.addEventListener('submit', e => {
        if (sending) { e.preventDefault(); return; }
        if (checkoutMode === 'cart' && !cart.length) {
          e.preventDefault();
          $('orderStatus').textContent = 'Your cart is empty.';
          return;
        }
        if (!form.reportValidity()) { e.preventDefault(); return; }
        if (!/^https?:$/.test(location.protocol)) {
          e.preventDefault();
          $('orderStatus').textContent = 'Direct email submission requires a live HTTPS host. Use the WhatsApp option below or host online.';
          return;
        }
        updateOrder();
        $('orderReference').value = 'LD-' + Date.now().toString(36).toUpperCase();
        sending = true;
        submit.disabled = true;
        submit.textContent = 'CONTINUING…';
      });

      // Browsers may restore this page from their back/forward cache after checkout.
      window.addEventListener('pageshow', () => {
        sending = false;
        submit.disabled = false;
        submit.innerHTML = 'PLACE ORDER <span aria-hidden="true">↗</span>';
      });

      function sortProducts() {
        const compare = {
          0: (a, b) => a - b,
          1: (a, b) => unitPrice(a) - unitPrice(b),
          2: (a, b) => unitPrice(b) - unitPrice(a),
          3: (a, b) => products[a].name.localeCompare(products[b].name)
        }[$('sort').value];
        $('productGrid').append(...products.map((_, i) => i).sort(compare).map(i => cards[i]));
      }
      $('sort').addEventListener('change', sortProducts);

      renderCart();
      updateSavedUI();
      applyFilters();
      showProduct(0, false);
      updateOrder();
    })();
