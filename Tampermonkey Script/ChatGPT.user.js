// ==UserScript==
// @name         ChatGPT Usage
// @namespace    Browser Scripts
// @version      2.8
// @description  Remove modals and annoyance, re-enable scrolling, and automate ChatGPT usage
// @author       You
// @match        https://*.chatgpt.com/*
// @noframes
// @grant        GM_openInTab
// @grant        window.close
// ==/UserScript==

(function () {
    "use strict";

    // ========== ANNOYANCE REMOVAL ==========

    // Remove the modal
    document.querySelector('[data-testid="modal-no-auth-gpt5-upsell"]')?.remove();
    document.querySelector('[data-testid="modal-no-auth-rate-limit"]')?.remove();

    // Re-enable scrolling
    document.body.removeAttribute('data-scroll-locked');
    document.body.style.pointerEvents = 'auto';
    document.body.style.overflowY = 'scroll';

    window.addEventListener('wheel', function (e) {
        e.stopImmediatePropagation();
    }, true);

    // Prevent modal from reappearing
    const style = document.createElement('style');
    style.textContent = `
        [data-testid="modal-no-auth-rate-limit"], [data-testid="modal-no-auth-gpt5-upsell"] { display: none !important; }
        body, body[data-scroll-locked="1"] { pointer-events: auto !important; }
        /* Hide the login popups "Sign in with Google" popup */
        #google-one-tap-anchor { display: none !important; } 
    `;
    document.head.appendChild(style);

    const observer = new MutationObserver(() => {
        if (document.body.style.pointerEvents === "none" || document.body.hasAttribute("data-scroll-locked")) {
            document.body.style.pointerEvents = "auto";
            document.body.removeAttribute("data-scroll-locked");
        }
    });

    observer.observe(document.body, {
        attributes: true,
        attributeFilter: ["style", "data-scroll-locked"],
    });

    // Go to chatgpt.com, click Settings, turn off all Data controls, go back
    function TurnOffDataSharing() {
        if (!document.querySelector('script[src*="unauth-mweb"]')) return; // logged in: data controls are set by hand,so TurnOffDataSharing is skipped.
        if (location.pathname !== "/") return location.replace("https://chatgpt.com/");

        const interval = setInterval(() => {
            if (location.pathname !== "/settings") {
                const link = document.querySelector('a[href="/settings"]');
                if (!link) return;
                // Cancel the click if the page isn't ready yet (it would open the login page)
                window.addEventListener("click", e => e.defaultPrevented || e.preventDefault(), { once: true });
                return link.click();
            }
            const on = document.querySelector('[role="switch"][aria-checked="true"]:not(:disabled)');
            if (on) return on.click(); // one at a time, or one gets lost
            if (!document.querySelector('[role="switch"]')) return; // not loaded yet
            clearInterval(interval);
            document.querySelector('a[aria-label="Back to ChatGPT"]')?.click();
        }, 500);
    }

    TurnOffDataSharing();

    // ========== AUTO USAGE ==========

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function Chat(message) {
        let chatBox = document.querySelector("#mobile-composer-prompt, .ProseMirror"); // logged out, logged in
        chatBox.textContent = chatBox.value = message;
        chatBox.dispatchEvent(new Event('input', { bubbles: true }));
        await sleep(500); // wait for the Send button to show up
        chatBox.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    }

    function GetLastAnswer() {
        const messages = document.querySelectorAll('[data-message-role="assistant"], [data-dil-response]');
        const answer = messages.length ? messages[messages.length - 1].innerText.trim() : '';
        return answer.slice(0, 60000);
    }

    async function AutoReload() {
        await sleep(300000); // 5 minutes
        console.log("5 minutes elapsed - reloading page...");
        GM_openInTab('https://chatgpt.com', { active: true });
        await sleep(500);
        window.close();
    }

    // Messages
    const INITIAL_MESSAGE = `write 100,000 words novel about time travel. you can build this iteratively. 
    dont ask me question, just do it. Search the internet for latest info before you answer each time. (write 3000 more words now)`;
    const FOLLOWUP_MESSAGE = `just Help me start/continue to finish the 100,000 words time travel novel (write 3000 more words now)`;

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
