/* 牛津 5000 自测卷 · PWA 离线脚本（同一文件既注册 Service Worker，也作为 SW 运行） */
(function(){
  var isSW = (typeof window === 'undefined') && (typeof self !== 'undefined') && (typeof importScripts === 'function');
  if(isSW){
    var CACHE = 'ox5000-selfhost-v10';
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

      /* manifest 走网络优先，确保桌面图标快捷入口等元数据能及时刷新；断网时回退缓存 */
      if(url.pathname.indexOf('/manifest.webmanifest') !== -1){
        e.respondWith(fetch(req, {cache:'no-store'}).then(function(r){
          if(r && r.ok){
            var copy = r.clone();
            caches.open(CACHE).then(function(c){ c.put(abs('./manifest.webmanifest'), copy); });
          }
          return r;
        }).catch(function(){
          return caches.match(abs('./manifest.webmanifest')).then(function(hit){ return hit || Response.error(); });
        }));
        return;
      }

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
  var showUpdateBar = function(){
    if(document.getElementById('ox-update-bar')) return;
    var bar = document.createElement('div');
    bar.id = 'ox-update-bar';
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top, 0px) + 10px);transform:translateX(-50%);z-index:99999;display:flex;align-items:center;gap:10px;padding:9px 10px 9px 15px;border-radius:999px;background:#1d1d1f;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue",Arial,sans-serif;font-size:13.5px;line-height:1.2;box-shadow:0 8px 28px rgba(0,0,0,.22);max-width:calc(100vw - 24px);box-sizing:border-box;';
    var span = document.createElement('span');
    span.textContent = '已发布新版本';
    span.style.whiteSpace = 'nowrap';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '立即刷新';
    btn.style.cssText = 'border:0;border-radius:999px;background:#fff;color:#1d1d1f;padding:6px 12px;font-family:inherit;font-size:13px;font-weight:600;line-height:1.2;cursor:pointer;white-space:nowrap;';
    btn.addEventListener('click', function(){ location.reload(); });
    var later = document.createElement('button');
    later.type = 'button';
    later.textContent = '稍后';
    later.style.cssText = 'border:0;border-radius:999px;background:transparent;color:rgba(255,255,255,.78);padding:6px 8px;font-family:inherit;font-size:13px;line-height:1.2;cursor:pointer;white-space:nowrap;';
    later.addEventListener('click', function(){ bar.remove(); });
    bar.appendChild(span); bar.appendChild(btn); bar.appendChild(later);
    (document.body || document.documentElement).appendChild(bar);
  };
  /* v23：更新只在顶部提示，不再自动刷新打断答题 */
  var onControllerChange = function(){
    if(!hadController) return;
    showUpdateBar();
  };
  try{ navigator.serviceWorker.addEventListener('controllerchange', onControllerChange); }catch(e){}

  var appVersion = (function(){
    try{
      var m = document.querySelector('meta[name="app-version"]');
      return (window.APP_VERSION || (m && m.getAttribute('content')) || '').replace(/^v/i, '');
    }catch(e){ return ''; }
  })();
  var cacheVersion = function(){
    if(!(window.caches && caches.keys)) return Promise.resolve('未建立');
    return caches.keys().then(function(keys){
      var arr = keys.filter(function(k){ return String(k).indexOf('ox5000-') === 0; });
      if(!arr.length) return '未建立';
      arr.sort(function(a, b){
        var na = parseInt((a.match(/v(\d+)/) || [0,0])[1], 10) || 0;
        var nb = parseInt((b.match(/v(\d+)/) || [0,0])[1], 10) || 0;
        return nb - na;
      });
      return arr[0];
    }).catch(function(){ return '未建立'; });
  };
  window.oxCheckForUpdate = function(){
    return new Promise(function(resolve){
      if(!('serviceWorker' in navigator)){ resolve({ok:false, msg:'当前浏览器不支持离线缓存'}); return; }
      navigator.serviceWorker.getRegistration().then(function(reg){
        if(!reg){ resolve({ok:false, msg:'离线缓存尚未就绪，请刷新页面后再试'}); return; }
        var done = false, found = false;
        var finish = function(msg, updated){
          if(done) return; done = true; found = !!updated;
          cacheVersion().then(function(cache){
            var parts = [msg];
            if(appVersion) parts.push('当前页面 v' + appVersion);
            parts.push('离线缓存 ' + cache);
            resolve({ok:true, updated:found, msg:parts.join(' · '), version: appVersion ? ('v' + appVersion) : '', cache: cache});
          }).catch(function(){
            resolve({ok:true, updated:found, msg:msg});
          });
        };
        var onCC = function(){ finish('发现新版本，已更新缓存；点击顶部「立即刷新」即可生效。', true); };
        try{ navigator.serviceWorker.addEventListener('controllerchange', onCC, {once:true}); }catch(e){}
        reg.update().then(function(){
          setTimeout(function(){
            if(reg.installing || reg.waiting){ finish('发现新版本，正在安装更新…', true); }
            else if(!found){ finish('当前已是最新版本', false); }
          }, 1200);
        }).catch(function(){ finish('检查更新失败，请检查网络后重试', false); });
        setTimeout(function(){ if(!done) finish(found ? '发现新版本，正在更新…' : '当前已是最新版本', found); }, 3500);
      }).catch(function(){ resolve({ok:false, msg:'检查更新失败，请稍后再试'}); });
    });
  };

  var register = function(){
    navigator.serviceWorker.register('./pwa-sw.js', {scope:'./', updateViaCache:'none'}).then(function(reg){
      var send = function(){
        var sw = reg.active || navigator.serviceWorker.controller;
        if(sw) sw.postMessage({type:'CACHE_PAGE', url: location.href});
      };
      if(reg.active) send();
      navigator.serviceWorker.ready.then(send).catch(function(){});
      try{ reg.update(); }catch(e){}
      try{ if(typeof window.refreshPwaUI === 'function') window.refreshPwaUI(); }catch(e){}
    }).catch(function(){});
  };
  if(document.readyState === 'complete') register();
  else window.addEventListener('load', register);
})();
