// ==UserScript==
// @name         Perplexity Usage
// @namespace    Browser Scripts
// @version      3.1
// @description  Perplexity Usage
// @author       You
// @match        https://*.perplexity.ai/*
// @noframes
// @grant        GM_openInTab
// @grant        window.close
// ==/UserScript==

(function () {
    "use strict";

    // Hide the "Login or sign up" popup
    const style = document.createElement('style');
    style.textContent = `
        .fixed:has([data-testid="login-modal"]) { display: none !important; }
        /* Hide the blurred layer behind the full-page sign-up window, and unlock clicks */
        .fixed:has(+ * [data-testid="login-modal"]) { display: none !important; }
        body { pointer-events: auto !important; }
        /* Hide the advert cards under the chat box */
        div:has(> [style*="--education-card"]) { display: none !important; }
        /* Hide the "Download desktop app" button at the top */
        .justify-end > button:has(use[*|href="#pplx-icon-download"]) { display: none !important; }
    `;
    document.head.appendChild(style);

    // Re-enable scrolling while the sign-up window is open
    window.addEventListener('wheel', e => document.body.hasAttribute('data-scroll-locked') && e.stopImmediatePropagation(), true);

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function Chat(message) {
        // Get the Lexical editor element
        let chatBox = document.querySelector("[data-lexical-editor]");
        chatBox.focus();    // Focus the editor first
        // Lexical editor prevents direct text modification
        // Working with Lexical (bypasses Lexical protection)
        document.execCommand('selectAll');  // Select all text
        await sleep(100);   // Let the editor notice the selection, or old text stays
        document.execCommand('insertText', false, message);  // Replace it with the message
        // Click the submit button
        await sleep(500);   // wait for the Send button to show up
        let submitButton = document.querySelector('[aria-label="Submit"]');
        if (submitButton) {
            submitButton.click();
        } else {
            console.log("Submit button not found");
        }
    }

    function GetLastAnswer() {
        const messages = document.querySelectorAll('[data-workflow-final-text]');
        const answer = messages.length ? messages[messages.length - 1].innerText.trim() : '';
        return answer.slice(0, 30000);
    }

    async function AutoReload() {
        await sleep(300000); // 5 minutes
        console.log("5 minutes elapsed - reloading page...");
        window.location.replace('https://perplexity.ai');
    }

    // Messages
        const INITIAL_MESSAGE = `write 100,000 words novel about time travel. you can build this iteratively. 
    dont ask me question, just do it. Search the internet for latest info before you answer each time. (write 3000 more words now)`;
    const FOLLOWUP_MESSAGE = `How does 4G compare to 3G?`;

    function Start() {
        let count = 0;
        setInterval(() => {
            // const answer = GetLastAnswer();
            const message = (count < 5) ? (INITIAL_MESSAGE) : (FOLLOWUP_MESSAGE);
            // Click a random suggested prompt under the answer, or send the message if there is none
            const suggestions = document.querySelectorAll('div:has(> span > svg > use[*|href="#pplx-icon-corner-down-right"]) button');
            const suggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
            if (suggestion) { suggestion.click(); }
            else { Chat(message); }
            console.log(`Execution Count: ${count}`); count++;
        }, 10000); // 10 seconds between messages
    }

    AutoReload();
    Start();
})();
