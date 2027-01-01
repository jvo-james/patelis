(() => {
'use strict';
const A=window.THE_SET, UI=window.THE_SET_UI;
const image=(src,alt)=>`<img src="${src}" alt="${alt}" loading="lazy" decoding="async">`;
const render=()=>{
 const main=document.querySelector('#main');
 const joggers=A.productsFor('joggers'), tees=A.productsFor('graphic-tees'), polos=A.productsFor('polo-shirts');
 const feature=tees[0], setImage='https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1800&q=88';
 main.innerHTML=`
 <section class="patelis-hero">
   ${image('https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=2200&q=90','PATELIS campaign')}
   <div class="patelis-hero__shade"></div>
   <div class="patelis-hero__content"><p>THE NEW COLLECTION</p><h1>Wear your<br>own thing.</h1><a href="shop.html" class="hero-shop-link">DISCOVER PATELIS <span>↗</span></a></div>
   <div class="patelis-hero__index">PATELIS CLOTHING <span>ACCRA / GHANA</span></div>
 </section>
 <section class="home-intro">
   <p>MADE FOR EVERY DAY</p><h2>Good pieces. Strong point of view.</h2>
   <a href="shop.html">SHOP THE COLLECTION <span>↗</span></a>
 </section>
 <section class="editorial-block editorial-block--split">
   <a class="editorial-block__image" href="shop.html?category=graphic-tees">${image(feature.image,'PATELIS graphic t-shirt collection')}</a>
   <div class="editorial-block__copy"><p>THE GRAPHIC SERIES</p><h2>Say it without<br>saying much.</h2><a href="shop.html?category=graphic-tees">SHOP GRAPHIC TEES <span>↗</span></a></div>
 </section>
 <section class="home-products">
   <div class="home-products__heading"><div><p>THE LATEST DROP</p><h2>Graphic T-shirts</h2></div><a href="shop.html?category=graphic-tees">VIEW ALL <span>↗</span></a></div>
   <div class="home-product-grid">${tees.slice(0,4).map(p=>UI.productCard(p)).join('')}</div>
 </section>
 <section class="editorial-full editorial-full--sets">
   <a href="shop.html?category=matching-sets">${image(setImage,'Matching set campaign')}</a>
   <div class="editorial-full__copy"><p>MADE TO GO TOGETHER</p><h2>The set<br>makes the look.</h2><a href="shop.html?category=matching-sets">EXPLORE MATCHING SETS <span>↗</span></a></div>
 </section>
 <section class="home-products home-products--light">
   <div class="home-products__heading"><div><p>EVERYDAY ROTATION</p><h2>Joggers</h2></div><a href="shop.html?category=joggers">VIEW ALL <span>↗</span></a></div>
   <div class="home-product-grid">${joggers.map(p=>UI.productCard(p)).join('')}</div>
 </section>
 <section class="editorial-block editorial-block--reverse">
   <a class="editorial-block__image" href="shop.html?category=polo-shirts">${image(polos[0].image,'PATELIS polo shirt collection')}</a>
   <div class="editorial-block__copy"><p>THE POLO COLLECTION</p><h2>A classic,<br>with character.</h2><a href="shop.html?category=polo-shirts">SHOP POLO SHIRTS <span>↗</span></a></div>
 </section>
 <section class="home-category-strip">
   <div class="home-category-strip__head"><p>FIND YOUR FIT</p><h2>Shop by category</h2></div>
   ${['joggers','graphic-tees','polo-shirts','shorts','matching-sets','two-piece-sets'].map(k=>`<a href="shop.html?category=${k}"><span>${A.categories[k].label}</span><b>↗</b></a>`).join('')}
 </section>
 <section class="brand-signoff"><p>PATELIS CLOTHING</p><h2>Original by nature.</h2><a href="shop.html">SHOP ALL COLLECTIONS <span>↗</span></a></section>`;
};
document.addEventListener('DOMContentLoaded',render);
})();