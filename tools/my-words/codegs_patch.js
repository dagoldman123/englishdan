/* Code.gs changes: open Let's Learn straight on My Words, and tell the page who the student is. */
function patchCode(src) {
  function sub(a, b) { if (src.split(a).length !== 2) throw new Error("not found once: " + a); src = src.split(a).join(b); }
  sub("  return HtmlService.createHtmlOutput(LEARN_LOADER.split('__S__').join(s).split('__K__').join(k))",
      "  var m = p && (p.mw === 'games' || p.mw === 'list') ? p.mw : '';\n  return HtmlService.createHtmlOutput(LEARN_LOADER.split('__S__').join(s).split('__K__').join(k).split('__M__').join(m))");
  sub("if (ready) tab.click();", "if (ready) { if (\"__M__\" && window.MW) window.go(\"mywords\", \"__M__\"); else tab.click(); }");
  sub("  return DriveApp.getFileById(LEARN_FILE_ID).getBlob().getDataAsString('UTF-8');",
      "  var link = '<script>window.LL_LINK={s:\"' + s.replace(/[^A-Za-z0-9]/g, '') + '\",k:\"' + k.replace(/[^A-Za-z0-9]/g, '') + '\"};</' + 'script>';\n  return DriveApp.getFileById(LEARN_FILE_ID).getBlob().getDataAsString('UTF-8').replace('<head>', '<head>' + link);");
  return src;
}
