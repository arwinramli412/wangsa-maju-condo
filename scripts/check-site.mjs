import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const htmlFiles = ["index.html", "privacy-policy.html", "terms-and-conditions.html"];
const failures = [];
const warnings = [];

function localPathExists(fromFile, reference) {
  const clean = reference
    .replaceAll("&#39;", "")
    .replaceAll("&quot;", "")
    .split(/[?#]/, 1)[0];
  if (!clean || /^(?:https?:|mailto:|tel:|data:|javascript:|#)/i.test(clean)) return true;
  const target = path.resolve(path.dirname(path.join(root, fromFile)), decodeURIComponent(clean));
  return target.startsWith(root + path.sep) && fs.existsSync(target);
}

for (const htmlFile of htmlFiles) {
  const absolute = path.join(root, htmlFile);
  if (!fs.existsSync(absolute)) {
    failures.push(`${htmlFile}: file is missing`);
    continue;
  }

  const html = fs.readFileSync(absolute, "utf8");
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map((match) => match[1]);
  const idSet = new Set(ids);
  for (const id of idSet) {
    if (ids.filter((candidate) => candidate === id).length > 1) {
      failures.push(`${htmlFile}: duplicate id ${id}`);
    }
  }

  for (const match of html.matchAll(/\bhref=["']#([^"']+)["']/gi)) {
    if (!idSet.has(match[1])) failures.push(`${htmlFile}: missing anchor target #${match[1]}`);
  }

  for (const match of html.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["']/gi)) {
    if (!idSet.has(match[1])) failures.push(`${htmlFile}: label points to missing id ${match[1]}`);
  }

  const attrPattern = /\b(?:src|href)=["']([^"']+)["']/gi;
  for (const match of html.matchAll(attrPattern)) {
    if (!localPathExists(htmlFile, match[1])) {
      failures.push(`${htmlFile}: missing local reference ${match[1]}`);
    }
  }

  const srcsetPattern = /\bsrcset=["']([^"']+)["']/gi;
  for (const match of html.matchAll(srcsetPattern)) {
    for (const candidate of match[1].split(",")) {
      const reference = candidate.trim().split(/\s+/, 1)[0];
      if (!localPathExists(htmlFile, reference)) {
        failures.push(`${htmlFile}: missing srcset reference ${reference}`);
      }
    }
  }

  const cssUrlPattern = /url\(["']?([^"')]+)["']?\)/g;
  for (const match of html.matchAll(cssUrlPattern)) {
    if (!localPathExists(htmlFile, match[1])) {
      failures.push(`${htmlFile}: missing CSS reference ${match[1]}`);
    }
  }

  const inlineScriptPattern = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let scriptNumber = 0;
  for (const match of html.matchAll(inlineScriptPattern)) {
    scriptNumber += 1;
    try {
      new Function(match[1]);
    } catch (error) {
      failures.push(`${htmlFile}: inline script ${scriptNumber} has invalid syntax: ${error.message}`);
    }
  }
}

const configPath = path.join(root, "assets/js/site-config.js");
if (!fs.existsSync(configPath)) {
  failures.push("assets/js/site-config.js: file is missing");
} else if (/formEndpoint:\s*["']\s*["']/.test(fs.readFileSync(configPath, "utf8"))) {
  warnings.push("Registration form endpoint is empty. Deployment will work, but registrations will not be transmitted.");
}

if (failures.length) {
  console.error("Site check failed:\n" + failures.map((item) => `  - ${item}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Site check passed for ${htmlFiles.length} HTML files.`);
}

if (warnings.length) {
  console.warn("Warnings:\n" + warnings.map((item) => `  - ${item}`).join("\n"));
}
