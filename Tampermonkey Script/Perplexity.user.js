// ==UserScript==
// @name         Perplexity Usage
// @namespace    Browser Scripts
// @version      2.3
// @description  Perplexity Usage
// @author       You
// @match        https://*.perplexity.ai/*
// @noframes
// @grant        GM_openInTab
// @grant        window.close
// ==/UserScript==

(function () {
    "use strict";

    // Hide the "Login or sign up" popup in the corner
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
        await sleep(500);   // The Submit button only shows up after the text is in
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
    const INITIAL_MESSAGE = "write 100,000 words novel about time travel. you can build this iteratively. dont ask me question, just do it. (write 3000 more words now)";
    const FOLLOWUP_MESSAGE = "just Help me start/continue to finish the 100,000 words time travel novel (write 3000 more words now)";

    function Start() {
        let count = 0;
        setInterval(() => {
            const answer = GetLastAnswer();
            const message = (count < 5) ? (INITIAL_MESSAGE + answer) : (FOLLOWUP_MESSAGE + answer);
            Chat(message);
            console.log(`Execution Count: ${count}`); count++;
        }, 10000); // 10 seconds between messages
    }

    AutoReload();
    Start();
})();
