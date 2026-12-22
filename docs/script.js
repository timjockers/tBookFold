"use strict";

const form = document.querySelector("#guide-form");
const imageInput = document.querySelector("#image");
const preview = document.querySelector("#preview");
const status = document.querySelector("#status");
const createButton = document.querySelector("#create");
const result = document.querySelector("#result");
const downloadLink = document.querySelector("#download");
const openLink = document.querySelector("#open");

let previewUrl = null;
let pdfUrl = null;

function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("error", isError);
}

const MM = 72 / 25.4;
const A4_LANDSCAPE = [841.89, 595.28];

imageInput.addEventListener("change", () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = imageInput.files[0] ? URL.createObjectURL(imageInput.files[0]) : null;
    preview.src = previewUrl || "";
    preview.hidden = !previewUrl;
});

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
            reject(new Error("The selected file could not be read as an image."));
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

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("");
    result.hidden = true;

    const file = imageInput.files[0];
    const pageStart = Number(document.querySelector("#page-start").value);
    const pageStop = Number(document.querySelector("#page-stop").value);
    const heightMm = Number(document.querySelector("#height").value);

    if (!file) {
        setStatus("Please select an image.", true);
        return;
    }
    if (!Number.isInteger(pageStart) || pageStart < 1 || !Number.isInteger(pageStop) || pageStop < pageStart) {
        setStatus("Page start and stop must be positive, ordered integers.", true);
        return;
    }
    if (!(heightMm > 0)) {
        setStatus("Book height must be greater than zero.", true);
        return;
    }

    const pageNumbers = oddPageNumbers(pageStart, pageStop);
    if (!pageNumbers.length) {
        setStatus("The page range must include at least one odd page.", true);
        return;
    }

    if (!window.jspdf) {
        setStatus("PDF library is still loading. Please try again.", true);
        return;
    }

    createButton.disabled = true;
    createButton.textContent = "Creating...";

    try {
        const image = await loadImage(file);
        const pdf = createPdf(image, pageNumbers, heightMm);
        const blob = pdf.output("blob");
        if (pdfUrl) URL.revokeObjectURL(pdfUrl);
        pdfUrl = URL.createObjectURL(blob);
        downloadLink.href = pdfUrl;
        downloadLink.download = `${file.name.replace(/\.[^.]+$/, "")}_faltmuster.pdf`;
        openLink.href = pdfUrl;
        result.hidden = false;
        setStatus("PDF created.");
    } catch (error) {
        setStatus(error instanceof Error ? error.message : "Unable to create the PDF.", true);
    } finally {
        createButton.disabled = false;
        createButton.textContent = "Create PDF";
    }
});
