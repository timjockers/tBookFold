"use strict";

const form = document.querySelector("#guide-form");
const imageInput = document.querySelector("#image");
const preview = document.querySelector("#preview");
const status = document.querySelector("#status");
const createButton = document.querySelector("#create");
const result = document.querySelector("#result");
const downloadLink = document.querySelector("#download");
const openLink = document.querySelector("#open");
const adjustButton = document.querySelector("#adjust-image");
const cropDialog = document.querySelector("#crop-dialog");
const cropCanvas = document.querySelector("#crop-canvas");
const cropClose = document.querySelector("#crop-close");
const cropCancel = document.querySelector("#crop-cancel");
const cropApply = document.querySelector("#crop-apply");
const cropContext = cropCanvas.getContext("2d");
const selectExampleButton = document.querySelector("#select-example");
const exampleDialog = document.querySelector("#example-dialog");
const exampleClose = document.querySelector("#example-close");
const exampleList = document.querySelector("#example-list");
const languageToggle = document.querySelector("#language-toggle");

const translations = {
    en: {
        metaDescription: "Create book-folding guides in your browser.",
        ogLocale: "en_US",
        ogDescription: "A web-based tool to create book-fold patterns.",
        standButton: "3d print a matching stand",
        tagline: "Create a landscape book-folding guide from an image.",
        image: "Image",
        selectExample: "Select example",
        previewAlt: "Selected image preview",
        adjust: "Adjust",
        firstPage: "First page",
        lastPage: "Last page",
        bookHeight: "Book height (mm)",
        hint: "The image is mapped across odd-numbered pages. A 5 mm bar represents each page, with 2 mm between bars.",
        createPdf: "Create PDF",
        downloadPdf: "Download PDF",
        openPdf: "Open PDF",
        githubLabel: "View the tBookFold codebase on GitHub",
        codebase: "Codebase",
        homepageLabel: "Visit timjockers.github.io project homepage and documentation",
        homepage: "Homepage",
        adjustImage: "Adjust image",
        close: "Close",
        cropInstructions: "Drag the crop area or use a corner handle to resize it.",
        cancel: "Cancel",
        applyCrop: "Apply crop",
        loading: "Loading...",
        examplesUnavailable: "No examples are available.",
        exampleLoadError: "Examples could not be loaded.",
        selectExampleLabel: "Select example",
        exampleRangeLabel: "Pages {from}-{to}",
        exampleCouldNotLoad: "The example could not be loaded.",
        imageReadError: "The selected file could not be read as an image.",
        selectImageError: "Please select an image.",
        pageRangeError: "Page start and stop must be positive, ordered integers.",
        heightError: "Book height must be greater than zero.",
        oddPageError: "The page range must include at least one odd page.",
        libraryLoading: "PDF library is still loading. Please try again.",
        creating: "Creating...",
        pdfCreated: "PDF created.",
        createPdfError: "Unable to create the PDF.",
        languageLabel: "Switch language to German",
        pdfFilenameSuffix: "folding_pattern"
    },
    de: {
        metaDescription: "Erstelle Buchfalten-Anleitungen direkt im Browser.",
        ogLocale: "de_DE",
        ogDescription: "Ein webbasiertes Werkzeug zum Erstellen von Buchfaltmustern.",
        standButton: "Buchständer 3D-drucken",
        tagline: "Erstelle eine Buchfalten-Anleitung im Querformat aus einem Bild.",
        image: "Bild",
        selectExample: "Beispiel auswählen",
        previewAlt: "Vorschau des ausgewählten Bildes",
        adjust: "Zuschneiden",
        firstPage: "Erste Seite",
        lastPage: "Letzte Seite",
        bookHeight: "Buchhöhe (mm)",
        hint: "Das Bild wird auf ungerade Seiten verteilt. Ein 5-mm-Balken stellt jeweils eine Seite dar; zwischen den Balken liegen 2 mm.",
        createPdf: "PDF erstellen",
        downloadPdf: "PDF herunterladen",
        openPdf: "PDF öffnen",
        githubLabel: "tBookFold-Quellcode auf GitHub ansehen",
        codebase: "Quellcode",
        homepageLabel: "Projekt-Startseite und Dokumentation auf timjockers.github.io besuchen",
        homepage: "Startseite",
        adjustImage: "Bild zuschneiden",
        close: "Schließen",
        cropInstructions: "Ziehe den Zuschneidebereich oder passe ihn an einer Ecke an.",
        cancel: "Abbrechen",
        applyCrop: "Zuschnitt übernehmen",
        loading: "Wird geladen...",
        examplesUnavailable: "Es sind keine Beispiele verfügbar.",
        exampleLoadError: "Die Beispiele konnten nicht geladen werden.",
        selectExampleLabel: "Beispiel auswählen",
        exampleRangeLabel: "Seiten {from}-{to}",
        exampleCouldNotLoad: "Das Beispiel konnte nicht geladen werden.",
        imageReadError: "Die ausgewählte Datei konnte nicht als Bild gelesen werden.",
        selectImageError: "Bitte wähle ein Bild aus.",
        pageRangeError: "Start- und Endseite müssen positive ganze Zahlen sein, und die Startseite darf nicht nach der Endseite liegen.",
        heightError: "Die Buchhöhe muss größer als null sein.",
        oddPageError: "Der Seitenbereich muss mindestens eine ungerade Seite enthalten.",
        libraryLoading: "Die PDF-Bibliothek wird noch geladen. Bitte versuche es erneut.",
        creating: "PDF wird erstellt...",
        pdfCreated: "PDF erstellt.",
        createPdfError: "Das PDF konnte nicht erstellt werden.",
        languageLabel: "Sprache auf Englisch umstellen",
        pdfFilenameSuffix: "Faltmuster"
    }
};

let language = localStorage.getItem("preferredLanguage") === "de" ? "de" : "en";
let currentStatusKey = null;
let isCreating = false;

function translate(key) {
    return translations[language][key];
}

function applyLanguage() {
    document.documentElement.lang = language;
    document.querySelectorAll("[data-i18n]").forEach((element) => {
        element.textContent = translate(element.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
        element.setAttribute("aria-label", translate(element.dataset.i18nAriaLabel));
    });
    document.querySelectorAll("[data-i18n-alt]").forEach((element) => {
        element.alt = translate(element.dataset.i18nAlt);
    });
    document.querySelectorAll("[data-i18n-content]").forEach((element) => {
        element.content = translate(element.dataset.i18nContent);
    });
    if (currentStatusKey) status.textContent = translate(currentStatusKey);
    createButton.textContent = translate(isCreating ? "creating" : "createPdf");
    languageToggle.textContent = language === "en" ? "DE" : "EN";
    languageToggle.setAttribute("aria-label", translate("languageLabel"));
}

languageToggle.addEventListener("click", () => {
    language = language === "en" ? "de" : "en";
    localStorage.setItem("preferredLanguage", language);
    applyLanguage();
});

applyLanguage();

let previewUrl = null;
let pdfUrl = null;
let croppedBlob = null;
let cropImage = null;
let cropBounds = null;
let cropSelection = null;
let cropInteraction = null;
let selectedExampleFile = null;

function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("error", isError);
    currentStatusKey = null;
}

function setTranslatedStatus(key, isError = false) {
    setStatus(translate(key), isError);
    currentStatusKey = key;
}

const MM = 72 / 25.4;
const A4_LANDSCAPE = [841.89, 595.28];

function updateImageSelection() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    croppedBlob = null;
    const file = selectedExampleFile || imageInput.files[0];
    previewUrl = file ? URL.createObjectURL(file) : null;
    preview.src = previewUrl || "";
    preview.hidden = !previewUrl;
    adjustButton.hidden = !previewUrl;
}

imageInput.addEventListener("change", () => {
    selectedExampleFile = null;
    updateImageSelection();
});

selectExampleButton.addEventListener("click", async () => {
    exampleList.textContent = translate("loading");
    exampleDialog.showModal();
    try {
        const response = await fetch("assets/examples/examples.json", { cache: "no-cache" });
        if (!response.ok) throw new Error(translate("exampleLoadError"));
        const examples = await response.json();
        exampleList.textContent = "";
        if (!Array.isArray(examples) || examples.length === 0) {
            exampleList.textContent = translate("examplesUnavailable");
            return;
        }
        for (const example of examples) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "example-option";
            const rangeLabel = translate("exampleRangeLabel")
                .replace("{from}", example.from)
                .replace("{to}", example.to);
            button.setAttribute("aria-label", `${translate("selectExampleLabel")}: ${rangeLabel}`);
            const image = document.createElement("img");
            image.src = `assets/examples/${encodeURIComponent(example.filename)}`;
            image.alt = "";
            const badge = document.createElement("span");
            badge.className = "example-range-badge";
            badge.setAttribute("aria-hidden", "true");
            const pagesIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            pagesIcon.setAttribute("viewBox", "0 0 16 16");
            pagesIcon.setAttribute("fill", "none");
            pagesIcon.setAttribute("stroke", "currentColor");
            pagesIcon.setAttribute("stroke-width", "1.5");
            pagesIcon.setAttribute("stroke-linecap", "round");
            pagesIcon.setAttribute("stroke-linejoin", "round");
            pagesIcon.innerHTML = '<path d="M5 2.75h7.25v9.5H5z"/><path d="M3.75 4.5H3v9h7v-.75"/>';
            const range = document.createElement("span");
            range.textContent = `${example.from}-${example.to}`;
            badge.append(pagesIcon, range);
            button.append(image, badge);
            button.addEventListener("click", () => selectExample(example));
            exampleList.append(button);
        }
    } catch (error) {
        exampleList.textContent = error instanceof Error ? error.message : translate("exampleLoadError");
    }
});

exampleClose.addEventListener("click", () => exampleDialog.close());

async function selectExample(example) {
    try {
        const response = await fetch(`assets/examples/${encodeURIComponent(example.filename)}`);
        if (!response.ok) throw new Error(translate("exampleCouldNotLoad"));
        const blob = await response.blob();
        const file = new File([blob], example.filename, { type: blob.type || "image/jpeg" });
        selectedExampleFile = file;
        if (typeof DataTransfer === "function") {
            try {
                const transfer = new DataTransfer();
                transfer.items.add(file);
                imageInput.files = transfer.files;
            } catch {
                // selectedExampleFile keeps the example available where file assignment is unsupported.
            }
        }
        const pageStart = 5;
        const recommendedPages = Math.round((example.from + example.to) / 2);
        document.querySelector("#page-start").value = pageStart;
        document.querySelector("#page-stop").value = pageStart + recommendedPages;
        updateImageSelection();
        exampleDialog.close();
    } catch (error) {
        setStatus(error instanceof Error ? error.message : translate("exampleCouldNotLoad"), true);
        exampleDialog.close();
    }
}

function loadImage(file) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const url = URL.createObjectURL(file);
        image.onload = () => {
            URL.revokeObjectURL(url);
            resolve(image);
        };
        image.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error(translate("imageReadError")));
        };
        image.src = url;
    });
}

function oddPageNumbers(start, stop) {
    const first = start % 2 ? start : start + 1;
    const pages = [];
    for (let page = first; page <= stop; page += 2) pages.push(page);
    return pages;
}

function grayscalePixels(image, width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });

    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, width, height);

    const data = context.getImageData(0, 0, width, height).data;
    const pixels = Array.from({ length: width }, () => new Array(height));
    for (let x = 0; x < width; x++) {
        for (let y = 0; y < height; y++) {
            const index = (y * width + x) * 4;
            pixels[x][y] = Math.round(
                (299 * data[index] + 587 * data[index + 1] + 114 * data[index + 2]) / 1000
            );
        }
    }
    return pixels;
}

function darkRuns(pixels, column, height) {
    const runs = [];
    let start = null;
    for (let row = 0; row <= height; row++) {
        const dark = row < height && pixels[column][row] < 128;
        if (dark && start === null) start = row;
        if (!dark && start !== null) {
            runs.push([start, row]);
            start = null;
        }
    }
    return runs;
}

function createPdf(image, pageNumbers, heightMm) {
    const barWidth = 5 * MM;
    const barGap = 2 * MM;
    const columnPitch = barWidth + barGap;
    const marginX = 12 * MM;
    const marginBottom = 10 * MM;
    const height = heightMm * MM;

    const pageHeight = Math.max(A4_LANDSCAPE[1], height + 24 * MM);
    const pageWidth = Math.max(A4_LANDSCAPE[0], pageHeight + 1 * MM);
    const columnsPerSheet = Math.max(
        1,
        Math.floor((pageWidth - 2 * marginX + barGap) / columnPitch)
    );
    const pixelHeight = Math.max(1, Math.round(heightMm * 4));
    const pixels = grayscalePixels(image, pageNumbers.length, pixelHeight);

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
        orientation: "landscape",
        unit: "pt",
        format: [pageHeight, pageWidth],
        compress: true
    });

    pdf.setFillColor(0, 0, 0);
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.35);

    for (let first = 0; first < pageNumbers.length; first += columnsPerSheet) {
        if (first > 0) pdf.addPage([pageHeight, pageWidth], "landscape");

        const last = Math.min(first + columnsPerSheet, pageNumbers.length);
        const count = last - first;
        const xEnd = marginX + count * barWidth + (count - 1) * barGap;
        const bottomY = pageHeight - marginBottom;
        const topY = bottomY - height;

        pdf.line(marginX, bottomY, xEnd, bottomY);
        pdf.line(marginX, topY, xEnd, topY);

        for (let column = 0; column < count; column++) {
            const pageIndex = first + column;
            const x = marginX + column * columnPitch;
            const label = String(pageNumbers[pageIndex]);
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(7);
            const labelWidth = pdf.getTextWidth(label);
            let fontSize = Math.min(7, 0.85 * columnPitch * 7 / labelWidth);
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(fontSize);
            pdf.text(label, x + barWidth / 2, topY - 3 * MM, { align: "center" });

            const runs = darkRuns(pixels, pageIndex, pixelHeight);
            if (runs.length) {
                const [runStart, runEnd] = runs[pageIndex % runs.length];
                const runHeight = (runEnd - runStart) * height / pixelHeight;
                const y = topY + runStart * height / pixelHeight;
                pdf.rect(x, y, barWidth, runHeight, "F");
            }
        }
    }

    return pdf;
}

function containedImageBounds(image) {
    const scale = Math.min(cropCanvas.width / image.naturalWidth, cropCanvas.height / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    return { x: (cropCanvas.width - width) / 2, y: (cropCanvas.height - height) / 2, width, height, scale };
}

function clamp(value, minimum, maximum) {
    return Math.min(Math.max(value, minimum), maximum);
}

function drawCropCanvas() {
    if (!cropImage || !cropBounds || !cropSelection) return;
    cropContext.clearRect(0, 0, cropCanvas.width, cropCanvas.height);
    cropContext.fillStyle = "#111827";
    cropContext.fillRect(0, 0, cropCanvas.width, cropCanvas.height);
    cropContext.drawImage(cropImage, cropBounds.x, cropBounds.y, cropBounds.width, cropBounds.height);

    const { x, y, width, height } = cropBounds;
    const selection = cropSelection;
    cropContext.fillStyle = "rgba(17, 24, 39, 0.58)";
    cropContext.fillRect(x, y, width, selection.y - y);
    cropContext.fillRect(x, selection.y, selection.x - x, selection.height);
    cropContext.fillRect(selection.x + selection.width, selection.y, x + width - selection.x - selection.width, selection.height);
    cropContext.fillRect(x, selection.y + selection.height, width, y + height - selection.y - selection.height);

    cropContext.strokeStyle = "#fff";
    cropContext.lineWidth = 2;
    cropContext.strokeRect(selection.x, selection.y, selection.width, selection.height);
    cropContext.fillStyle = "#fff";
    for (const [handleX, handleY] of [
        [selection.x, selection.y],
        [selection.x + selection.width, selection.y],
        [selection.x, selection.y + selection.height],
        [selection.x + selection.width, selection.y + selection.height]
    ]) {
        cropContext.beginPath();
        cropContext.arc(handleX, handleY, 7, 0, Math.PI * 2);
        cropContext.fill();
    }
}

function canvasPoint(event) {
    const rect = cropCanvas.getBoundingClientRect();
    return {
        x: (event.clientX - rect.left) * cropCanvas.width / rect.width,
        y: (event.clientY - rect.top) * cropCanvas.height / rect.height
    };
}

function cornerAt(point) {
    const corners = {
        nw: [cropSelection.x, cropSelection.y],
        ne: [cropSelection.x + cropSelection.width, cropSelection.y],
        sw: [cropSelection.x, cropSelection.y + cropSelection.height],
        se: [cropSelection.x + cropSelection.width, cropSelection.y + cropSelection.height]
    };
    return Object.keys(corners).find((name) => {
        const [x, y] = corners[name];
        return Math.hypot(point.x - x, point.y - y) <= 16;
    });
}

cropCanvas.addEventListener("pointerdown", (event) => {
    const point = canvasPoint(event);
    const corner = cornerAt(point);
    if (corner) {
        cropInteraction = { type: "resize", corner, point };
    } else if (
        point.x >= cropSelection.x &&
        point.x <= cropSelection.x + cropSelection.width &&
        point.y >= cropSelection.y &&
        point.y <= cropSelection.y + cropSelection.height
    ) {
        cropInteraction = { type: "move", point };
    }
    if (cropInteraction) cropCanvas.setPointerCapture(event.pointerId);
});

cropCanvas.addEventListener("pointermove", (event) => {
    if (!cropInteraction) return;
    const point = canvasPoint(event);
    const bounds = cropBounds;
    if (cropInteraction.type === "move") {
        const dx = point.x - cropInteraction.point.x;
        const dy = point.y - cropInteraction.point.y;
        cropSelection.x = clamp(cropSelection.x + dx, bounds.x, bounds.x + bounds.width - cropSelection.width);
        cropSelection.y = clamp(cropSelection.y + dy, bounds.y, bounds.y + bounds.height - cropSelection.height);
        cropInteraction.point = point;
    } else {
        const right = cropSelection.x + cropSelection.width;
        const bottom = cropSelection.y + cropSelection.height;
        const corner = cropInteraction.corner;
        if (corner.includes("w")) {
            cropSelection.x = clamp(point.x, bounds.x, right - 30);
            cropSelection.width = right - cropSelection.x;
        }
        if (corner.includes("e")) {
            cropSelection.width = clamp(point.x - cropSelection.x, 30, bounds.x + bounds.width - cropSelection.x);
        }
        if (corner.includes("n")) {
            cropSelection.y = clamp(point.y, bounds.y, bottom - 30);
            cropSelection.height = bottom - cropSelection.y;
        }
        if (corner.includes("s")) {
            cropSelection.height = clamp(point.y - cropSelection.y, 30, bounds.y + bounds.height - cropSelection.y);
        }
    }
    drawCropCanvas();
});

cropCanvas.addEventListener("pointerup", () => { cropInteraction = null; });

async function openCropDialog() {
    const source = croppedBlob || selectedExampleFile || imageInput.files[0];
    if (!source) return;
    cropImage = await loadImage(source);
    cropBounds = containedImageBounds(cropImage);
    const insetX = cropBounds.width * 0.05;
    const insetY = cropBounds.height * 0.05;
    cropSelection = {
        x: cropBounds.x + insetX,
        y: cropBounds.y + insetY,
        width: cropBounds.width - insetX * 2,
        height: cropBounds.height - insetY * 2
    };
    drawCropCanvas();
    cropDialog.showModal();
}

adjustButton.addEventListener("click", openCropDialog);
cropClose.addEventListener("click", () => cropDialog.close());
cropCancel.addEventListener("click", () => cropDialog.close());

cropApply.addEventListener("click", () => {
    const sourceX = (cropSelection.x - cropBounds.x) / cropBounds.scale;
    const sourceY = (cropSelection.y - cropBounds.y) / cropBounds.scale;
    const sourceWidth = cropSelection.width / cropBounds.scale;
    const sourceHeight = cropSelection.height / cropBounds.scale;
    const outputCanvas = document.createElement("canvas");
    outputCanvas.width = Math.max(1, Math.round(sourceWidth));
    outputCanvas.height = Math.max(1, Math.round(sourceHeight));
    outputCanvas.getContext("2d").drawImage(
        cropImage, sourceX, sourceY, sourceWidth, sourceHeight,
        0, 0, outputCanvas.width, outputCanvas.height
    );
    outputCanvas.toBlob((blob) => {
        if (!blob) return;
        croppedBlob = blob;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = URL.createObjectURL(blob);
        preview.src = previewUrl;
        cropDialog.close();
    }, "image/png");
});

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("");
    result.hidden = true;

    const file = croppedBlob || selectedExampleFile || imageInput.files[0];
    const pageStart = Number(document.querySelector("#page-start").value);
    const pageStop = Number(document.querySelector("#page-stop").value);
    const heightMm = Number(document.querySelector("#height").value);

    if (!file) {
        setTranslatedStatus("selectImageError", true);
        return;
    }
    if (!Number.isInteger(pageStart) || pageStart < 1 || !Number.isInteger(pageStop) || pageStop < pageStart) {
        setTranslatedStatus("pageRangeError", true);
        return;
    }
    if (!(heightMm > 0)) {
        setTranslatedStatus("heightError", true);
        return;
    }

    const pageNumbers = oddPageNumbers(pageStart, pageStop);
    if (!pageNumbers.length) {
        setTranslatedStatus("oddPageError", true);
        return;
    }

    if (!window.jspdf) {
        setTranslatedStatus("libraryLoading", true);
        return;
    }

    createButton.disabled = true;
    isCreating = true;
    createButton.textContent = translate("creating");

    try {
        const image = await loadImage(file);
        const pdf = createPdf(image, pageNumbers, heightMm);
        const blob = pdf.output("blob");
        if (pdfUrl) URL.revokeObjectURL(pdfUrl);
        pdfUrl = URL.createObjectURL(blob);
        downloadLink.href = pdfUrl;
        const sourceName = (selectedExampleFile || imageInput.files[0])?.name || file.name || "image";
        downloadLink.download = `${sourceName.replace(/\.[^.]+$/, "")}_${translate("pdfFilenameSuffix")}.pdf`;
        openLink.href = pdfUrl;
        result.hidden = false;
        setTranslatedStatus("pdfCreated");
    } catch (error) {
        setStatus(error instanceof Error ? error.message : translate("createPdfError"), true);
    } finally {
        isCreating = false;
        createButton.disabled = false;
        createButton.textContent = translate("createPdf");
    }
});
