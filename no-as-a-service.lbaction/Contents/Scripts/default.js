/*
No-as-a-Service Action for LaunchBar
by Basil Shubin (@bashu)
2026-09-21

Copyright see: https://github.com/bashu/no-as-a-service-launchbar/blob/main/LICENSE

Reasons: https://github.com/hotheadhacker/no-as-a-service
*/

var REASONS_PATH = Action.path + "/Contents/Resources/reasons.json";

// Returns unique, non-empty reasons from the bundled catalog, or null if it can't be read.
function loadReasons() {
  var catalog;

  try {
    catalog = File.readJSON(REASONS_PATH);
  } catch (error) {
    LaunchBar.log("Can't read " + REASONS_PATH + ": " + error);
    return null;
  }

  if (!Array.isArray(catalog)) {
    LaunchBar.log("Unexpected format in " + REASONS_PATH + ": a list of strings is expected");
    return null;
  }

  var seen = {};

  return catalog.filter(function (reason) {
    if (typeof reason !== "string" || !reason.trim() || seen.hasOwnProperty(reason)) {
      return false;
    }

    seen[reason] = true;
    return true;
  });
}

function pickRandomReason(reasons) {
  return reasons[Math.floor(Math.random() * reasons.length)];
}

function createReasonItem(reason) {
  return {
    title: reason,
    subtitle: "Enter to copy",
    icon: "no-sign",
    action: "copyReason",
    actionArgument: reason,
    actionRunsInBackground: true,
    actionReturnsItems: false
  };
}

function createUnavailableItem() {
  return {
    title: "Reasons are unavailable",
    subtitle: "The bundled catalog can't be read, reinstall the action"
  };
}

function run() {
  var reasons = loadReasons();

  if (!reasons || !reasons.length) {
    return [createUnavailableItem()];
  }

  return [createReasonItem(pickRandomReason(reasons))];
}

// Called on every keystroke (LBLiveFeedbackEnabled); searches the whole catalog.
function runWithString(query) {
  var reasons = loadReasons();

  if (!reasons || !reasons.length) {
    return [createUnavailableItem()];
  }

  var needle = (query || "").toLowerCase().trim();

  if (!needle) {
    return [createReasonItem(pickRandomReason(reasons))];
  }

  var matches = reasons.filter(function (reason) {
    return reason.toLowerCase().indexOf(needle) !== -1;
  });

  if (!matches.length) {
    return [{ title: "No reason matches \"" + query + "\"", subtitle: "Try other words" }];
  }

  return matches.map(createReasonItem);
}

function copyReason(reason) {
  LaunchBar.setClipboardString(reason);
  LaunchBar.hide();
}
