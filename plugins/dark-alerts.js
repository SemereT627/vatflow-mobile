const { AndroidConfig, withAndroidStyles } = require("expo/config-plugins");

// Android draws Alert pop-ups from the native theme. The default one follows the
// phone and picks its colours before any night-mode setting reaches it, so the
// base is fixed to dark. Pop-up colours are the dark palette in constants/theme.ts.
const DIALOG = { name: "AppAlertDialog", parent: "Theme.AppCompat.Dialog.Alert" };
const COLORS = { colorBackgroundFloating: "#252628", colorAccent: "#feffff" };

module.exports = (config) =>
  withAndroidStyles(config, (c) => {
    const { assignStylesValue, getAppThemeGroup } = AndroidConfig.Styles;
    const set = (parent, name, value) => {
      c.modResults = assignStylesValue(c.modResults, { add: true, parent, name, value });
    };
    for (const [name, value] of Object.entries(COLORS)) set(DIALOG, name, value);
    set(getAppThemeGroup(), "alertDialogTheme", `@style/${DIALOG.name}`);
    c.modResults.resources.style.find((s) => s.$.name === "AppTheme").$.parent = "Theme.AppCompat.NoActionBar";
    return c;
  });
