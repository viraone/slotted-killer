const assert = require('node:assert/strict');
const fs = require('fs');
const vm = require('vm');

const analyticsCode = fs.readFileSync('./analytics.js', 'utf8');

function runAnalytics(hostname, href, referrer) {
  const appendedScripts = [];
  const gtagCalls = [];
  
  const fakeWindow = {
    dataLayer: [],
    gtag: null
  };
  
  const fakeDocument = {
    referrer: referrer || "",
    head: {
      appendChild: (el) => {
        appendedScripts.push(el);
      }
    },
    createElement: (tag) => {
      return {
        tagName: tag,
        async: false,
        src: ""
      };
    }
  };
  
  const fakeLocation = {
    hostname: hostname,
    href: href
  };
  
  const context = {
    window: fakeWindow,
    location: fakeLocation,
    document: fakeDocument,
    URL: URL,
    Date: Date,
    URLSearchParams: URLSearchParams,
    console: console
  };
  
  // We need to intercept gtag calls. 
  // The script defines window.gtag. We can't easily intercept it before it's defined 
  // unless we wrap the execution or check after.
  // However, the spec says window.gtag pushes to window.dataLayer.
  // So we can inspect fakeWindow.dataLayer after execution.
  
  vm.createContext(context);
  vm.runInContext(analyticsCode, context);
  
  return {
    appendedScripts,
    dataLayer: fakeWindow.dataLayer,
    gtagDefined: !!fakeWindow.gtag
  };
}

// Edge Case 1: cleanAnalyticsUrl("") or an invalid URL -> ""
// We need to test cleanAnalyticsUrl directly. 
// Since it's a top-level function declaration, it should be available in the context if we run it.
// But the IIFE might fail if location is not set up correctly for the test of the function itself?
// No, cleanAnalyticsUrl is defined before the IIFE.
// Let's create a minimal context to test cleanAnalyticsUrl.

function testCleanAnalyticsUrl() {
  const fakeWindow = {};
  const fakeDocument = { referrer: "", head: { appendChild: () => {} }, createElement: () => ({}) };
  const fakeLocation = { hostname: "localhost", href: "http://localhost" };
  
  const ctx = {
    window: fakeWindow,
    location: fakeLocation,
    document: fakeDocument,
    URL: URL,
    Date: Date,
    URLSearchParams: URLSearchParams
  };
  vm.createContext(ctx);
  vm.runInContext(analyticsCode, ctx);
  
  const cleanAnalyticsUrl = ctx.cleanAnalyticsUrl;
  
  assert.equal(cleanAnalyticsUrl(""), "", "Empty string should return empty string");
  assert.equal(cleanAnalyticsUrl("not-a-url"), "", "Invalid URL should return empty string");
  
  // Edge Case 2: "https://stagetimepnw.com/#access_token=abc&refresh_token=def" -> "https://stagetimepnw.com/"
  assert.equal(
    cleanAnalyticsUrl("https://stagetimepnw.com/#access_token=abc&refresh_token=def"),
    "https://stagetimepnw.com/",
    "Fragment should be dropped"
  );
  
  // Edge Case 3: "https://stagetimepnw.com/?code=abc&email=a%40b.com&utm_source=ig#x" -> "https://stagetimepnw.com/?utm_source=ig"
  assert.equal(
    cleanAnalyticsUrl("https://stagetimepnw.com/?code=abc&email=a%40b.com&utm_source=ig#x"),
    "https://stagetimepnw.com/?utm_source=ig",
    "Only utm_ params kept, fragment dropped"
  );
  
  // Edge Case 4: "https://stagetimepnw.com/?addmic=1" -> "https://stagetimepnw.com/"
  assert.equal(
    cleanAnalyticsUrl("https://stagetimepnw.com/?addmic=1"),
    "https://stagetimepnw.com/",
    "Non-utm params dropped"
  );
}

testCleanAnalyticsUrl();

// Edge Case 5: hostname "localhost" -> nothing is added
{
  const result = runAnalytics("localhost", "http://localhost/", "");
  assert.equal(result.appendedScripts.length, 0, "No script appended on localhost");
  assert.equal(result.gtagDefined, false, "gtag not defined on localhost");
  assert.equal(result.dataLayer.length, 0, "DataLayer empty on localhost");
}

// Test on stagetimepnw.com
{
  const href = "https://stagetimepnw.com/?code=abc&utm_source=ig#fragment";
  const referrer = "https://example.com/?utm_medium=cpc&other=1";
  const result = runAnalytics("stagetimepnw.com", href, referrer);
  
  // Exactly one script element is appended
  assert.equal(result.appendedScripts.length, 1, "Exactly one script appended");
  const script = result.appendedScripts[0];
  assert.equal(script.src, "https://www.googletagmanager.com/gtag/js?id=G-BWTCW6JT6Y", "Script src is correct");
  assert.equal(script.async, true, "Script is async");
  
  // gtag is defined
  assert.ok(result.gtagDefined, "gtag is defined");
  
  // Check dataLayer calls
  // First call: gtag('js', new Date())
  assert.equal(result.dataLayer.length, 2, "Two gtag calls in dataLayer");
  
  const firstCall = result.dataLayer[0];
  assert.equal(firstCall[0], 'js', "First call is 'js'");
  assert.ok(firstCall[1] instanceof Date, "First call second arg is Date");
  
  const secondCall = result.dataLayer[1];
  assert.equal(secondCall[0], 'config', "Second call is 'config'");
  assert.equal(secondCall[1], 'G-BWTCW6JT6Y', "Second call ID is correct");
  
  const configOptions = secondCall[2];
  assert.equal(configOptions.page_location, "https://stagetimepnw.com/?utm_source=ig", "page_location is cleaned");
  assert.equal(configOptions.page_referrer, "https://example.com/?utm_medium=cpc", "page_referrer is cleaned");
}

// Test on www.stagetimepnw.com
{
  const href = "https://www.stagetimepnw.com/";
  const referrer = "";
  const result = runAnalytics("www.stagetimepnw.com", href, referrer);
  
  assert.equal(result.appendedScripts.length, 1, "Exactly one script appended on www");
  assert.ok(result.gtagDefined, "gtag is defined on www");
}

console.log("All tests passed");
