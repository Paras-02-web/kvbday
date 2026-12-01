
/* ==========================================
   KAVYA BIRTHDAY WEBSITE
   COMPLETE JAVASCRIPT
========================================== */


/* ==========================================
   1. PAGE NAVIGATION
========================================== */

function showPage(pageId) {

    const pages = document.querySelectorAll(".screen");

    pages.forEach(page => {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {

        selectedPage.classList.add("active");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        if (pageId === "page10") {
            launchConfetti();
        }

    }

}


/* ==========================================
   2. YES / NO BUTTONS
========================================== */

function acceptGift() {

    showPage("page3");

}


function rejectGift() {

    showPage("page2");

}


function tryAgain() {

    showPage("page1");

}


/* ==========================================
   3. PHOTO STORAGE USING INDEXEDDB
========================================== */

let birthdayDB;

const photoPages = [5, 6, 7];

const photoData = {
    5: [],
    6: [],
    7: []
};

const photoObjectURLs = [];


function openBirthdayDatabase() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open("KavyaBirthdayMemories", 1);

        request.onupgradeneeded = function(event) {

            const db = event.target.result;

            if (!db.objectStoreNames.contains("pages")) {

                db.createObjectStore("pages", {
                    keyPath: "pageId"
                });

            }

        };

        request.onsuccess = function(event) {

            birthdayDB = event.target.result;

            resolve(birthdayDB);

        };

        request.onerror = function() {

            reject(request.error);

        };

    });

}


/* ==========================================
   4. SAVE ONE PHOTO PAGE
========================================== */

function savePageToDatabase(pageNumber) {

    return new Promise((resolve, reject) => {

        const transaction = birthdayDB.transaction(
            ["pages"],
            "readwrite"
        );

        const store = transaction.objectStore("pages");

        const heading = document.getElementById(
            "heading" + pageNumber
        );

        const message = document.getElementById(
            "message" + pageNumber
        );

        const page = {

            pageId: pageNumber,

            heading: heading.textContent,

            message: message.value,

            photos: photoData[pageNumber]

        };

        store.put(page);

        transaction.oncomplete = function() {
            resolve();
        };

        transaction.onerror = function() {
            reject(transaction.error);
        };

    });

}


async function saveMemoryPage(pageNumber) {

    try {

        await savePageToDatabase(pageNumber);

        alert(
            "Page " + pageNumber +
            " saved successfully! ❤️"
        );

    }

    catch (error) {

        console.error(error);

        alert(
            "Unable to save this page. " +
            "Please check your browser storage."
        );

    }

}


/* ==========================================
   5. UPLOAD MULTIPLE PHOTOGRAPHS
========================================== */

function setupPhotoUploads() {

    photoPages.forEach(pageNumber => {

        const uploadInput = document.getElementById(
            "photos" + pageNumber
        );

        if (!uploadInput) return;

        uploadInput.addEventListener("change", function(event) {

            const files = Array.from(event.target.files);

            const validFiles = files.filter(file =>
                file.type.startsWith("image/")
            );

            validFiles.forEach(file => {

                photoData[pageNumber].push({

                    id: Date.now() + Math.random(),

                    blob: file,

                    caption: ""

                });

            });

            displayPhotos(pageNumber);

            uploadInput.value = "";

        });

    });

}


/* ==========================================
   6. DISPLAY PHOTOGRAPHS
========================================== */

function displayPhotos(pageNumber) {

    const gallery = document.getElementById(
        "gallery" + pageNumber
    );

    if (!gallery) return;

    gallery.innerHTML = "";

    photoData[pageNumber].forEach((photo, index) => {

        const card = document.createElement("div");

        card.className = "uploaded-photo-card";

        const image = document.createElement("img");

        const imageURL = URL.createObjectURL(photo.blob);

        photoObjectURLs.push(imageURL);

        image.src = imageURL;

        image.alt = "Kavya memory " + (index + 1);

        const caption = document.createElement("input");

        caption.type = "text";

        caption.placeholder = "Write a photo caption...";

        caption.value = photo.caption || "";

        caption.className = "photo-caption";

        caption.addEventListener("input", function() {

            photo.caption = caption.value;

        });

        const removeButton = document.createElement("button");

        removeButton.type = "button";

        removeButton.textContent = "REMOVE PHOTO ×";

        removeButton.className = "remove-photo";

        removeButton.addEventListener("click", function() {

            photoData[pageNumber].splice(index, 1);

            displayPhotos(pageNumber);

        });

        card.appendChild(image);

        card.appendChild(caption);

        card.appendChild(removeButton);

        gallery.appendChild(card);

    });

}


/* ==========================================
   7. RESTORE SAVED PHOTO PAGES
========================================== */

async function loadMemoryPages() {

    if (!birthdayDB) return;

    const transaction = birthdayDB.transaction(
        ["pages"],
        "readonly"
    );

    const store = transaction.objectStore("pages");

    photoPages.forEach(pageNumber => {

        const request = store.get(pageNumber);

        request.onsuccess = function() {

            const savedPage = request.result;

            if (!savedPage) return;

            photoData[pageNumber] = savedPage.photos || [];

            const heading = document.getElementById(
                "heading" + pageNumber
            );

            const message = document.getElementById(
                "message" + pageNumber
            );

            if (heading && savedPage.heading) {

                heading.textContent = savedPage.heading;

            }

            if (message && savedPage.message !== undefined) {

                message.value = savedPage.message;

            }

            displayPhotos(pageNumber);

        };

    });

}


/* ==========================================
   8. MAKE HEADINGS EDITABLE
========================================== */

function enableEditableHeadings() {

    photoPages.forEach(pageNumber => {

        const heading = document.getElementById(
            "heading" + pageNumber
        );

        if (!heading) return;

        heading.contentEditable = "true";

        heading.title = "Click here to edit this heading";

        heading.style.cursor = "text";

    });

}


/* ==========================================
   9. FINAL BIRTHDAY CONFETTI
========================================== */

function launchConfetti() {

    const container = document.getElementById("confetti");

    if (!container) return;

    container.innerHTML = "";

    const colors = [
        "#ff719a",
        "#ffd166",
        "#ff9f68",
        "#c8a2e8",
        "#8bd3dd",
        "#ffffff"
    ];

    for (let i = 0; i < 70; i++) {

        const piece = document.createElement("span");

        piece.style.position = "absolute";

        piece.style.left = Math.random() * 100 + "%";

        piece.style.top = "-15px";

        piece.style.width = "9px";

        piece.style.height = "12px";

        piece.style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];

        piece.style.borderRadius = "3px";

        piece.style.animation =
            "birthdayFall " +
            (2 + Math.random() * 3) +
            "s linear " +
            Math.random() * 2 +
            "s infinite";

        container.appendChild(piece);

    }

}


/* ==========================================
   10. RESTART WEBSITE
========================================== */

function restartWebsite() {

    showPage("page1");

}


/* ==========================================
   11. INITIALISE WEBSITE
========================================== */

document.addEventListener("DOMContentLoaded", async function() {

    enableEditableHeadings();

    setupPhotoUploads();

    try {

        await openBirthdayDatabase();

        await loadMemoryPages();

        console.log("Kavya's memories loaded successfully!");

    }

    catch (error) {

        console.error(
            "Memory storage could not be initialised:",
            error
        );

        alert(
            "Your browser could not initialise photo storage. " +
            "Please try Chrome or Safari."
        );

    }

});
