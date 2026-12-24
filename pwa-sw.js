/* 牛津 5000 自测卷 · PWA 离线脚本（同一文件既注册 Service Worker，也作为 SW 运行） */
(function(){
  var isSW = (typeof window === 'undefined') && (typeof self !== 'undefined') && (typeof importScripts === 'function');
  if(isSW){
    var CACHE = 'ox5000-selfhost-v1';
    var CORE = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
    var abs = function(u){ try{ return new URL(u, self.registration.scope).href; }catch(e){ return u; } };

    self.addEventListener('install', function(e){
      e.waitUntil(
        caches.open(CACHE).then(function(c){
          return Promise.all(CORE.map(function(u){
            return fetch(new Request(abs(u), {cache:'reload'})).then(function(r){
              if(r && r.ok) return c.put(abs(u), r.clone());
            }).catch(function(){});
          }));
        }).then(function(){ return self.skipWaiting(); })
      );
    });

    self.addEventListener('activate', function(e){
      e.waitUntil(caches.keys().then(function(keys){
        return Promise.all(keys.filter(function(k){ return k !== CACHE && k.indexOf('ox5000-') === 0; }).map(function(k){ return caches.delete(k); }));
      }).then(function(){ return self.clients.claim(); }));
    });

    self.addEventListener('message', function(e){
      var d = e.data || {};
      if(d.type === 'CACHE_PAGE' && d.url){
        e.waitUntil(caches.open(CACHE).then(function(c){
          return fetch(d.url, {cache:'reload'}).then(function(r){ if(r && r.ok) return c.put(d.url, r.clone()); });
        }).catch(function(){}));
      }
    });

    self.addEventListener('fetch', function(e){
      var req = e.request;
      if(req.method !== 'GET') return;
      var url = new URL(req.url);
      if(url.origin !== self.location.origin) return;

      if(req.mode === 'navigate'){
        var reqUrl = req.url;
        /* 命中缓存后立即返回（秒开）；同时在后台刷新缓存，下次打开拿到最新页面 */
        e.waitUntil(caches.open(CACHE).then(function(c){
          return c.match(reqUrl, {ignoreSearch:true}).then(function(hit){
            if(!hit) return;
            return fetch(req).then(function(r){
              if(r && r.ok) return c.put(reqUrl, r.clone());
            });
          });
        }).catch(function(){}));

        e.respondWith(caches.open(CACHE).then(function(c){
          return c.match(reqUrl, {ignoreSearch:true}).then(function(hit){
            return hit || c.match(abs('./'));
          }).then(function(hit){
            return hit || c.match(abs('./index.html'));
          }).then(function(hit){
            if(hit) return hit;
            return fetch(req).then(function(r){
              if(r && r.ok) c.put(reqUrl, r.clone()).catch(function(){});
              return r;
            }).catch(function(){ return Response.error(); });
          });
        }).catch(function(){ return fetch(req); }));
        return;
      }

      e.respondWith(caches.match(req, {ignoreSearch:true}).then(function(hit){
        if(hit) return hit;
        return fetch(req).then(function(r){
          if(r && r.ok && r.type === 'basic'){ var copy = r.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); }
          return r;
        });
      }));
    });
    return;
  }

  if(!('serviceWorker' in navigator)) return;
  var hadController = !!navigator.serviceWorker.controller;
  var reloaded = false;
  var showUpdateBar = function(){
    if(document.getElementById('ox-update-bar')) return;
    var bar = document.createElement('div');
    bar.id = 'ox-update-bar';
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:99999;display:flex;align-items:center;gap:12px;padding:10px 12px 10px 16px;border-radius:999px;background:#1d1d1f;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue",Arial,sans-serif;font-size:14px;line-height:1.2;box-shadow:0 8px 28px rgba(0,0,0,.22);max-width:calc(100vw - 32px);box-sizing:border-box;';
    var span = document.createElement('span');
    span.textContent = '已发布新版本';
    span.style.whiteSpace = 'nowrap';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '立即刷新';
    btn.style.cssText = 'border:0;border-radius:999px;background:#fff;color:#1d1d1f;padding:6px 12px;font-family:inherit;font-size:13px;font-weight:600;line-height:1.2;cursor:pointer;white-space:nowrap;';
    btn.addEventListener('click', function(){ location.reload(); });
    bar.appendChild(span); bar.appendChild(btn);
    (document.body || document.documentElement).appendChild(bar);
  };
  var onControllerChange = function(){
    if(!hadController || reloaded) return;
    reloaded = true;
    var busy = false;
    try{
      busy = !!document.body && document.body.classList.contains('quiz-mode');
      ['quiz','result','active','listen','cloze'].forEach(function(id){
        var el = document.getElementById(id);
        if(el && !el.hidden) busy = true;
      });
    }catch(e){}
    if(!busy){ location.reload(); return; }
    showUpdateBar();
  };
  try{ navigator.serviceWorker.addEventListener('controllerchange', onControllerChange); }catch(e){}
  var register = function(){
    navigator.serviceWorker.register('./pwa-sw.js', {scope:'./', updateViaCache:'none'}).then(function(reg){
      var send = function(){
        var sw = reg.active || navigator.serviceWorker.controller;
        if(sw) sw.postMessage({type:'CACHE_PAGE', url: location.href});
      };
      if(reg.active) send();
      navigator.serviceWorker.ready.then(send).catch(function(){});
      try{ reg.update(); }catch(e){}
    }).catch(function(){});
  };
  if(document.readyState === 'complete') register();
  else window.addEventListener('load', register);
})();