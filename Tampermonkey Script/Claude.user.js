// ==UserScript==
// @name         Claude Usage
// @namespace    Browser Scripts
// @version      1.0
// @description  Claude Usage
// @author       You
// @match        https://claude.ai/*
// @noframes
// @grant        GM_openInTab
// @grant        window.close
// ==/UserScript==

(function () {
    "use strict";

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function Chat(message) {
        let chatBox = document.querySelector('[data-testid="chat-input"]');
        chatBox.focus();
        document.execCommand('selectAll');  // Select old text, if any
        document.execCommand('insertText', false, message);  // Replace it with the message
        await sleep(500); // wait for the Send button to show up
        // Click the submit button
        let submitButton = document.querySelector('[data-testid="chat-input-send"]');
        if (submitButton) {
            submitButton.click();
        } else {
            console.log("Submit button not found");
        }
    }

    function GetLastAnswer() {
        const messages = document.querySelectorAll('[data-testid="assistant-message"] .standard-markdown');
        const answer = messages.length ? messages[messages.length - 1].innerText.trim() : '';
        return answer;
    }

    async function AutoReload() {
        await sleep(5 * 60 * 60 * 1000); // 5 hours
        console.log("5 hours elapsed - reloading page...");
        window.location.replace('https://claude.ai/new');
    }

    // Messages
    const INITIAL_MESSAGE = "write 1,000,000 words novel about time travel. you can build this iteratively. dont ask me question, just do it now.";
    // const FOLLOWUP_MESSAGE = "just Help me start/continue to finish the 100,000 words time travel novel";

    async function Start() {
        while (!document.querySelector('[data-testid="chat-input"]')) await sleep(500); // wait for the chat box to show up

        Chat(INITIAL_MESSAGE);

        // let count = 0;
        // setInterval(() => {
        //     const answer = GetLastAnswer();
        //     const message = (count < 5) ? (INITIAL_MESSAGE + answer) : (FOLLOWUP_MESSAGE + answer);
        //     Chat(message);
        //     console.log(`Execution Count: ${count}`); count++;
        // }, 10000); // 10 seconds between messages
    }

    AutoReload();
    Start();
})();
