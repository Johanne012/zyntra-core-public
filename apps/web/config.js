/* Public Supabase configuration shared by browser and same-origin serverless functions.
   Publishable keys are public by design; never add service-role or secret keys here. */
"use strict";
const ZYNTRA_CONFIG = Object.freeze({
  supabaseUrl: "https://vsyoxjdjojmyopiwpovf.supabase.co",
  supabasePublishableKey: "sb_publishable_B9-u2zdu9wClCrwMryL__g_8vJD2eWt"
});
if (typeof window !== "undefined") window.ZYNTRA_CONFIG = ZYNTRA_CONFIG;
if (typeof module !== "undefined" && module.exports) module.exports = ZYNTRA_CONFIG;
