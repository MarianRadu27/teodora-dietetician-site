// Rulează înainte de React: dacă intro-ul a fost deja văzut în sesiune, îl ascunde din prima.
export const LOGO_INTRO_STORAGE_KEY = "logo-intro-vazut";

export const LOGO_INTRO_PRE_SCRIPT = `try{var q=location.search.indexOf("intro")>-1;if(!q&&sessionStorage.getItem("${LOGO_INTRO_STORAGE_KEY}"))document.documentElement.classList.add("logo-intro-off")}catch(e){}`;
