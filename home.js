(() => {
'use strict';
const A=window.THE_SET, UI=window.THE_SET_UI, M=window.PATELIS_MEDIA;
const img=(src,alt)=>`<img src="${src}" alt="${alt}" loading="lazy" decoding="async">`;
const render=()=>{
 const main=document.querySelector('#main');
 const joggers=A.productsFor('joggers'), polos=A.productsFor('polo-shirts'), tees=A.productsFor('graphic-tees');
 const heroVideo=M.video('homeHero'), dropVideo=M.video('latestDrop');
 const joggerImage=joggers[0]?.image || M.image('images/joggers.jpeg');
 main.innerHTML=`
 <section class="patelis-hero">
   <video class="patelis-hero__video" autoplay muted loop playsinline preload="metadata" aria-label="PATELIS CLOTHING campaign video">
     <source src="${heroVideo}" type="video/mp4">
   </video>
   <div class="patelis-hero__shade"></div>
   <div class="patelis-hero__content"><p>PATELIS CLOTHING</p><h1>Everyday wear.<br>Distinctly yours.</h1><a href="shop.html" class="hero-shop-link">SHOP THE COLLECTION</a></div>
 </section>
 <section class="home-model-group"><img src="images/patelis.jpeg" alt="PATELIS models wearing the collection together" loading="lazy"><div><p>THE PATELIS COMMUNITY</p><h2>Made to be<br>worn your way.</h2></div></section>
 <section class="editorial-block editorial-block--polo">
   <a class="editorial-block__image" href="shop.html?category=polo-shirts">${img(polos[0]?.image || M.image('images/logo.jpeg'),'PATELIS polo shirt')}</a>
   <div class="editorial-block__copy"><p>THE POLO COLLECTION</p><h2>A classic,<br>with character.</h2><a href="shop.html?category=polo-shirts">SHOP POLO SHIRTS</a></div>
 </section>
 <section class="editorial-full editorial-full--joggers">
   <a class="editorial-full__media" href="shop.html?category=joggers">${img(joggerImage,'PATELIS joggers collection')}</a>
   <div class="editorial-full__copy"><p>THE JOGGERS COLLECTION</p><h2>Comfort, with<br>a point of view.</h2><a href="shop.html?category=joggers">SHOP JOGGERS</a></div>
 </section>
 <section class="latest-drop-video">
   <a class="latest-drop-video__link" href="shop.html?sort=new" aria-label="Explore the latest PATELIS drop">
     <video autoplay muted loop playsinline preload="metadata" aria-label="Latest PATELIS collection video"><source src="${dropVideo}" type="video/mp4"></video>
     <span class="latest-drop-video__shade"></span>
     <span class="latest-drop-video__copy"><small>JUST DROPPED</small><strong>The latest<br>from PATELIS.</strong><span class="latest-drop-video__cta">EXPLORE THE LATEST DROP</span></span>
   </a>
 </section>
 <section class="editorial-block editorial-block--graphic">
   <a class="editorial-block__image" href="shop.html?category=graphic-tees">${img(tees[0]?.image || M.image('images/graphic-t-shirts.jpeg'),'PATELIS graphic series')}</a>
   <div class="editorial-block__copy"><p>THE GRAPHIC SERIES</p><h2>Say it without<br>saying much.</h2><a href="shop.html?category=graphic-tees">SHOP GRAPHIC TEES</a></div>
 </section>`;
 document.body.classList.add('home-page');
};
document.addEventListener('DOMContentLoaded',render);
})();