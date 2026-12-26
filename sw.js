// Yükleme koşulu için boş servis çalışanı: önbellek tutmaz, her şey ağdan gelir.
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  if (e.request.method === "POST" && new URL(e.request.url).pathname.endsWith("/paylas")) e.respondWith(paylasim(e.request));
});

// Paylaş menüsü: PDF/resim Param Nerede'ye, metin ve link Sonra Bak'a gider.
// Dosya cihazda kalır; Param Nerede açılışta aynı önbellekten alıp siler (param-nerede/app.js → gelenAl).
async function paylasim(istek) {
  const form = await istek.formData();
  const dosya = form.get("dosya");
  if (dosya && dosya.size) {
    const kutu = await caches.open("param-nerede-gelen");
    const tip = dosya.type || (/\.pdf$/i.test(dosya.name) ? "application/pdf" : "");
    await kutu.put("/param-nerede/gelen", new Response(dosya, { headers: { "Content-Type": tip, "X-Ad": encodeURIComponent(dosya.name) } }));
    return Response.redirect("/param-nerede/", 303);
  }
  const p = new URLSearchParams();
  ["title", "text", "url"].forEach(function (k) { if (form.get(k)) p.set(k, form.get(k)); });
  return Response.redirect("/sonrabak/?" + p, 303);
}
