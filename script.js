const fromText = document.querySelector("#from-text");
const toText = document.querySelector("#to-text");
const fromLang = document.querySelector("#from-lang");
const toLang = document.querySelector("#to-lang");
const translateBtn = document.querySelector("#translate-btn");
const exchangeBtn = document.querySelector("#exchange-btn");
const loader = document.querySelector("#loader");
const errorMsg = document.querySelector("#error-msg");

// --- Initialization ---
window.onload = () => translate(); 

// --- Translation Logic 
async function translate() {
    let text = fromText.value.trim();
    if (!text) return;

    loader.classList.remove("hidden");
    errorMsg.classList.add("hidden");
    
    // langpair format: "en|fr"
    let lPair = `${fromLang.value.split('-')[0]}|${toLang.value.split('-')[0]}`;
    let apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${lPair}`;

    try {
        const res = await fetch(apiUrl);
        const data = await res.json();
        if(data.responseData) {
            toText.value = data.responseData.translatedText;
        } else {
            throw new Error("API Limit reached or error");
        }
    } catch (error) {
        errorMsg.classList.remove("hidden"); 
    } finally {
        loader.classList.add("hidden"); 
    }
}

// --- Debounce Function 
function debounce(func, delay = 800) {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
}

const processChange = debounce(() => translate());

fromText.addEventListener("input", (e) => {
    document.querySelector("#current-chars").innerText = e.target.value.length; 
    processChange(); 
});

translateBtn.addEventListener("click", translate); 

// --- Features ---

// Exchange Languages 
exchangeBtn.addEventListener("click", () => {
    let tempText = fromText.value;
    fromText.value = toText.value;
    toText.value = tempText;

    let tempLang = fromLang.value;
    fromLang.value = toLang.value;
    toLang.value = tempLang;
    translate();
});

// Text to Speech 
document.querySelector("#from-listen").addEventListener("click", () => {
    speak(fromText.value, fromLang.value);
});
document.querySelector("#to-listen").addEventListener("click", () => {
    speak(toText.value, toLang.value);
});

function speak(text, lang) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    speechSynthesis.speak(utterance);
}

// Copy to Clipboard 
document.querySelector("#from-copy").addEventListener("click", () => {
    navigator.clipboard.writeText(fromText.value);
});
document.querySelector("#to-copy").addEventListener("click", () => {
    navigator.clipboard.writeText(toText.value);
});

// Dark Mode
document.querySelector("#dark-mode-toggle").addEventListener("click", () => {
    const body = document.body;
    const isDark = body.getAttribute("data-theme") === "dark";
    body.setAttribute("data-theme", isDark ? "" : "dark");
});