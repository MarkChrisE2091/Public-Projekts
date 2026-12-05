// ==UserScript==
// @name         Claude Usage
// @namespace    Browser Scripts
// @version      1.1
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

    async function AutoReload() {
        await sleep(5 * 60 * 60 * 1000 + 10 * 1000); // 5 hours
        console.log("5 hours elapsed - reloading page...");
        window.location.replace('https://claude.ai/new');
    }

    // Messages
    const INITIAL_MESSAGE = `write 1,000,000 words novel about time travel. you can build this iteratively. 
    dont ask me question, just do it. Search the internet for latest info before you answer each time. (dont require my input until done)`;

    async function Start() {
        // wait for the chat box to show up
        while (!document.querySelector('[data-testid="chat-input"]')) await sleep(500);
        Chat(INITIAL_MESSAGE);
    }

    AutoReload();
    Start();
})();
