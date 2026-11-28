function cleanAnalyticsUrl(raw) {
  try {
    const url = new URL(raw);
    const params = new URLSearchParams(url.search);
    const utmParams = new URLSearchParams();
    for (const [key, value] of params.entries()) {
      if (key.startsWith("utm_")) {
        utmParams.append(key, value);
      }
    }
    const search = utmParams.toString();
    return url.origin + url.pathname + (search ? "?" + search : "");
  } catch (e) {
    return "";
  }
}

(function() {
  if (location.hostname !== "stagetimepnw.com" && location.hostname !== "www.stagetimepnw.com") {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };

  window.gtag('js', new Date());
  window.gtag('config', 'G-BWTCW6JT6Y', {
    page_location: cleanAnalyticsUrl(location.href),
    page_referrer: cleanAnalyticsUrl(document.referrer)
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=G-BWTCW6JT6Y";
  document.head.appendChild(script);
})();
