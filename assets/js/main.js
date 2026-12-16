(function(){
  "use strict";
  var SCHOOL_WA = "919054777888"; // 090547 77888

  /* ---------- header ---------- */
  var header = document.querySelector(".site-header");
  function onScrollHeader(){ if(header) header.classList.toggle("scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", onScrollHeader, {passive:true}); onScrollHeader();
  var mb = document.querySelector(".menu-btn"), nav = document.querySelector(".nav");
  if(mb && nav){ mb.addEventListener("click", function(){ var o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o); }); }
  var path = location.pathname.replace(/\.html$/,"").replace(/\/$/,"") || "/";
  document.querySelectorAll(".nav .dd-toggle").forEach(function(t){
    t.addEventListener("click", function(){ var dd = t.parentElement; var o = dd.classList.toggle("open"); t.setAttribute("aria-expanded", o); });
  });
  document.querySelectorAll(".nav .dd-menu a, .sn-btn").forEach(function(a){
    a.addEventListener("click", function(){ if(nav) nav.classList.remove("open"); });
  });
  /* sub-page buttons: highlight the section in view */
  var snBtns = [].slice.call(document.querySelectorAll(".sn-btn"));
  if(snBtns.length){
    var targets = snBtns.map(function(b){ return document.querySelector(b.getAttribute("href")); });
    var spy = function(){
      var cur = 0, line = window.innerHeight * 0.35;
      targets.forEach(function(t,i){ if(t && t.getBoundingClientRect().top < line) cur = i; });
      snBtns.forEach(function(b,i){ b.classList.toggle("on", i===cur); });
      var on = snBtns[cur], box = on.parentElement;
      if(on.offsetLeft < box.scrollLeft || on.offsetLeft + on.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollTo({left: on.offsetLeft - 20, behavior:"smooth"});
    };
    window.addEventListener("scroll", function(){ requestAnimationFrame(spy); }, {passive:true}); spy();
  }
  document.querySelectorAll(".nav a.top").forEach(function(a){
    var h = a.getAttribute("href").replace(/\.html$/,"");
    if(h === path || (h === "/" && path === "/index")) a.classList.add("active");
  });

  /* ---------- reveal ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target);} });
  },{rootMargin:"0px 0px -8% 0px"}) : null;
  document.querySelectorAll(".reveal").forEach(function(el){ io ? io.observe(el) : el.classList.add("in"); });

  /* ---------- frame-sequence player ---------- */
  function FramePlayer(canvas, list){
    this.c = canvas; this.ctx = canvas.getContext("2d"); this.list = list;
    this.imgs = new Array(list.length); this.cur = -1; this.want = 0;
    var self = this;
    this.resize = function(){ var d = Math.min(window.devicePixelRatio||1, 2); self.c.width = self.c.clientWidth*d; self.c.height = self.c.clientHeight*d; self.cur=-1; self.draw(self.want); };
    window.addEventListener("resize", this.resize);
    this.load(0); // first frame asap
    var order = []; for (var s=8; s>=1; s=Math.floor(s/2)){ for (var i=0;i<list.length;i+=s) if(order.indexOf(i)<0) order.push(i); if(s===1)break; }
    var k = 0; function next(){ var n = 0; while(k<order.length && n<6){ self.load(order[k++]); n++; } if(k<order.length) setTimeout(next, 60); }
    next();
    this.resize();
  }
  FramePlayer.prototype.load = function(i){
    if(this.imgs[i]) return; var im = new Image(); var self=this; im.decoding="async";
    im.onload = function(){ im._ok = true; if(Math.abs(i-self.want)<2) { self.cur=-1; self.draw(self.want);} };
    im.src = this.list[i]; this.imgs[i] = im;
  };
  FramePlayer.prototype.nearest = function(i){
    for (var d=0; d<this.list.length; d++){ if(this.imgs[i-d] && this.imgs[i-d]._ok) return i-d; if(this.imgs[i+d] && this.imgs[i+d]._ok) return i+d; }
    return -1;
  };
  FramePlayer.prototype.draw = function(i){
    this.want = i; var n = this.nearest(i); if(n<0 || n===this.cur) return; this.cur = n;
    var im = this.imgs[n], c = this.c, cw = c.width, ch = c.height, iw = im.naturalWidth, ih = im.naturalHeight;
    var s = Math.max(cw/iw, ch/ih), w = iw*s, h = ih*s;
    this.ctx.drawImage(im, (cw-w)/2, (ch-h)/2, w, h);
  };
  function frameList(dir, count, ext){ var a=[]; for(var i=1;i<=count;i++) a.push(dir+"/frame_"+String(i).padStart(4,"0")+"."+(ext||"webp")); return a; }
  function progressOf(el){ var r = el.getBoundingClientRect(); var total = el.offsetHeight - window.innerHeight; return Math.min(1, Math.max(0, -r.top/total)); }

  /* hero story */
  var story = document.querySelector(".story");
  if(story){
    var sp = new FramePlayer(story.querySelector("canvas"), frameList(story.dataset.dir, +story.dataset.count, story.dataset.ext));
    var caps = story.querySelectorAll(".cap"), bar = story.querySelector(".bar"), hint = story.querySelector(".scroll-hint");
    var tick = function(){
      var p = progressOf(story);
      sp.draw(Math.round(p*(sp.list.length-1)));
      caps.forEach(function(c){ var a=+c.dataset.from, b=+c.dataset.to; c.classList.toggle("on", p>=a && p<=b); });
      if(bar) bar.style.width = (p*100)+"%";
      if(hint) hint.style.opacity = p>0.03 ? 0 : 0.9;
    };
    window.addEventListener("scroll", function(){ requestAnimationFrame(tick); }, {passive:true}); tick();
  }

  /* learning journey */
  var jr = document.querySelector(".journey");
  if(jr){
    var jp = new FramePlayer(jr.querySelector("canvas"), frameList(jr.dataset.dir, +jr.dataset.count, jr.dataset.ext));
    var data = JSON.parse(jr.querySelector("script[type='application/json']").textContent);
    var card = jr.querySelector(".jcard"), sts = jr.querySelectorAll(".jtrack .st"), lastStage = -1;
    function setStage(k){
      if(k===lastStage) return; lastStage = k; var d = data[k];
      card.querySelector(".jname").innerHTML = d.name;
      card.querySelector(".jgrades").textContent = d.grades;
      card.querySelector(".jtitle").textContent = d.title;
      card.querySelector("p").textContent = d.text;
      card.querySelector(".tags").innerHTML = d.tags.map(function(t){return '<span class="tag">'+t+'</span>';}).join("");
      sts.forEach(function(s,i){ s.classList.toggle("on", i===k); });
    }
    var jt = function(){ var p = progressOf(jr); jp.draw(Math.round(p*(jp.list.length-1))); setStage(Math.min(3, Math.floor(p*4))); };
    sts.forEach(function(s,i){ s.addEventListener("click", function(){ var total = jr.offsetHeight - innerHeight; scrollTo({top: jr.offsetTop + total*(i/4+0.02), behavior:"smooth"}); }); });
    window.addEventListener("scroll", function(){ requestAnimationFrame(jt); }, {passive:true}); jt();
  }

  /* ---------- five I's ---------- */
  document.querySelectorAll("[data-ies]").forEach(function(box){
    var data = JSON.parse(box.querySelector("script[type='application/json']").textContent);
    var btns = box.querySelectorAll(".ie-btn"), panel = box.querySelector(".ie-panel");
    function show(i){
      var d = data[i];
      btns.forEach(function(b,j){ b.classList.toggle("on", i===j); b.setAttribute("aria-selected", i===j); });
      panel.querySelector(".kicker").textContent = "Core pillar · " + d.sub;
      panel.querySelector(".big").innerHTML = '<span class="acc">'+d.name[0]+'</span>'+d.name.slice(1);
      panel.querySelector("p").textContent = d.text;
      panel.querySelector(".prac").textContent = "In practice: " + d.prac;
    }
    btns.forEach(function(b,i){ b.addEventListener("click", function(){ show(i); }); });
    show(0);
  });

  /* ---------- forms → WhatsApp message to the school ---------- */
  document.querySelectorAll("form[data-wa]").forEach(function(f){
    f.addEventListener("submit", function(e){
      e.preventDefault();
      if(!f.reportValidity()) return;
      var lines = ["*" + f.dataset.wa + "* – Kognitics website"];
      f.querySelectorAll("input,select,textarea").forEach(function(el){
        if(!el.name || !el.value.trim()) return;
        lines.push(el.dataset.label + ": " + el.value.trim());
      });
      var url = "https://wa.me/" + SCHOOL_WA + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
      var ok = f.querySelector(".form-ok"); if(ok){ ok.style.display = "block"; }
    });
  });

  /* tour-mode switch on connect page */
  document.querySelectorAll("[data-mode]").forEach(function(b){
    b.addEventListener("click", function(){
      var f = document.querySelector("#tour-form"); if(!f) return;
      f.dataset.wa = b.dataset.mode;
      document.querySelectorAll("[data-mode]").forEach(function(x){ x.classList.toggle("btn-ink", x===b); x.classList.toggle("btn-line", x!==b); });
      var s = f.querySelector("button[type=submit] .lbl"); if(s) s.textContent = "Send – " + b.dataset.mode;
    });
  });

  var y = document.querySelector("[data-year]"); if(y) y.textContent = new Date().getFullYear();
})();
