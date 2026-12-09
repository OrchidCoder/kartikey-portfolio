const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

const closeMenu = () => {
  navMenu.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
};

menuToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navMenu.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && navMenu.classList.contains("open")) {
    closeMenu();
    menuToggle.focus();
  }
});

const projectDialog = document.getElementById("projectDetailsDialog");
const projectDialogTitle = document.getElementById("projectDialogTitle");
const projectDialogDescription = document.getElementById("projectDialogDescription");
const projectDialogTechnologies = document.getElementById("projectDialogTechnologies");

document.querySelectorAll(".project-details").forEach(button => {
  button.addEventListener("click", () => {
    const card = button.closest(".project-card");
    projectDialogTitle.textContent = card.querySelector("h3").textContent;
    projectDialogDescription.textContent = card.querySelector(".project-description").textContent;
    projectDialogTechnologies.replaceChildren();

    card.querySelectorAll(".project-tech-tags span").forEach(tag => {
      const technology = document.createElement("span");
      technology.textContent = tag.textContent;
      projectDialogTechnologies.append(technology);
    });

    projectDialog.showModal();
  });
});

document.querySelectorAll("[data-close-dialog]").forEach(button => {
  button.addEventListener("click", () => projectDialog.close());
});

projectDialog.addEventListener("click", event => {
  if (event.target === projectDialog) {
    projectDialog.close();
  }
});

const certificateRecords = window.portfolioCertificates;
const certificateGrid = document.getElementById("certificateGrid");
const certificateCount = document.getElementById("certificateCount");
const unmappedCertificateList = document.getElementById("unmappedCertificateList");
const certificateDialog = document.getElementById("certificateDialog");
const certificateDialogTitle = document.getElementById("certificateDialogTitle");
const certificatePreview = document.getElementById("certificatePreview");
const certificateFilters = document.querySelectorAll(".certificate-filter");

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  element.textContent = text;
  return element;
}

function makeDownloadFilename(title, filePath) {
  const extension = filePath.split(".").pop().split("?")[0].toLowerCase();
  const safeTitle = title.normalize("NFKD").replace(/[^\w]+/g, "_").replace(/^_|_$/g, "");
  return `${safeTitle}.${extension}`;
}

async function checkAsset(filePath, allowedPrefix) {
  if (!filePath) {
    return "unmapped";
  }
  const filePathWithoutQuery = filePath.split(/[?#]/)[0];
  const lowerCasePath = filePathWithoutQuery.toLowerCase();
  const hasExpectedExtension = allowedPrefix === "assets/certificates/pdfs/"
    ? lowerCasePath.endsWith(".pdf")
    : allowedPrefix === "assets/certificates/images/"
      ? /\.(png|jpe?g|webp|gif)$/.test(lowerCasePath)
      : lowerCasePath.endsWith(".pdf");
  if (!filePath.startsWith(allowedPrefix) || filePath.includes("..") || filePath.includes("\\") || !hasExpectedExtension) {
    return "invalid";
  }

  try {
    const response = await fetch(filePath, { method: "HEAD" });
    return response.ok ? "available" : response.status === 404 ? "missing" : "unavailable";
  } catch (error) {
    console.error(`Unable to check asset "${filePath}". Serve the portfolio over HTTP to check local assets.`, error);
    return "unreachable";
  }
}

function addCertificateFileActions(card, record, imageStatus, pdfStatus) {
  const actions = document.createElement("div");
  actions.className = "certificate-actions";

  if (pdfStatus === "available") {
    const viewPdf = document.createElement("a");
    viewPdf.className = "certificate-action";
    viewPdf.href = record.pdfPath;
    viewPdf.target = "_blank";
    viewPdf.rel = "noopener noreferrer";
    viewPdf.textContent = "View PDF ↗";
    actions.append(viewPdf);

    const downloadPdf = document.createElement("a");
    downloadPdf.className = "certificate-action";
    downloadPdf.href = record.pdfPath;
    downloadPdf.download = makeDownloadFilename(record.title, record.pdfPath);
    downloadPdf.textContent = "Download PDF";
    actions.append(downloadPdf);
  }

  if (imageStatus === "available") {
    const previewImage = document.createElement("button");
    previewImage.className = "certificate-action";
    previewImage.type = "button";
    previewImage.dataset.previewPath = record.imagePath;
    previewImage.dataset.certificateTitle = record.title;
    previewImage.textContent = "View image";
    actions.append(previewImage);

    const downloadImage = document.createElement("a");
    downloadImage.className = "certificate-action";
    downloadImage.href = record.imagePath;
    downloadImage.download = makeDownloadFilename(record.title, record.imagePath);
    downloadImage.textContent = "Download image";
    actions.append(downloadImage);
  }

  if (actions.childElementCount) {
    card.append(actions);
  } else {
    let message = "Certificate file not mapped yet.";
    if ([imageStatus, pdfStatus].includes("missing")) {
      message = "Mapped certificate file not found. Check the path in js/certificate-data.js.";
    } else if ([imageStatus, pdfStatus].includes("invalid")) {
      message = "Certificate file path must be relative to the project and placed in its matching assets folder.";
    } else if ([imageStatus, pdfStatus].includes("unreachable")) {
      message = "Could not check this file. Run the site through a local HTTP server.";
    }
    card.append(createTextElement("p", "certificate-file-status", message));
  }
}

function createCertificateCard(record, imageStatus, pdfStatus) {
  const card = document.createElement("article");
  card.className = "cert-card";
  card.dataset.category = record.category;

  const symbol = createTextElement("span", "cert-symbol", record.category === "AI & Machine Learning" ? "AI" : record.category.slice(0, 1));
  symbol.setAttribute("aria-hidden", "true");
  const content = document.createElement("div");
  content.className = "certificate-content";
  content.append(createTextElement("span", "certificate-category", record.category));
  content.append(createTextElement("h3", "", record.title));
  content.append(createTextElement("p", "certificate-provider", record.provider));
  if (record.date) {
    content.append(createTextElement("p", "certificate-date", record.date));
  }
  if (record.details) {
    content.append(createTextElement("p", "certificate-detail", record.details));
  }
  card.append(symbol, content);
  addCertificateFileActions(card, record, imageStatus, pdfStatus);
  return card;
}

function applyCertificateFilter(filter) {
  let visibleCount = 0;
  certificateGrid.querySelectorAll(".cert-card").forEach(card => {
    const visible = filter === "All" || card.dataset.category === filter;
    card.hidden = !visible;
    if (visible) {
      visibleCount += 1;
    }
  });
  certificateCount.textContent = `Showing ${visibleCount} of ${certificateRecords.length} certificates.`;
  certificateFilters.forEach(button => {
    const selected = button.dataset.filter === filter;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

async function initialiseCertificates() {
  const certificateFiles = await Promise.all(certificateRecords.map(async record => {
    const [imageStatus, pdfStatus] = await Promise.all([
      checkAsset(record.imagePath, "assets/certificates/images/"),
      checkAsset(record.pdfPath, "assets/certificates/pdfs/")
    ]);
    return { record, imageStatus, pdfStatus };
  }));

  certificateGrid.replaceChildren();
  unmappedCertificateList.replaceChildren();
  certificateFiles.forEach(({ record, imageStatus, pdfStatus }) => {
    certificateGrid.append(createCertificateCard(record, imageStatus, pdfStatus));
    if (imageStatus !== "available" && pdfStatus !== "available") {
      unmappedCertificateList.append(createTextElement("li", "", record.title));
    }
  });
  applyCertificateFilter("All");
}

certificateFilters.forEach(button => {
  button.addEventListener("click", () => applyCertificateFilter(button.dataset.filter));
});

certificateGrid.addEventListener("click", event => {
  if (!(event.target instanceof Element)) {
    return;
  }
  const previewButton = event.target.closest("[data-preview-path]");
  if (!previewButton) {
    return;
  }
  certificateDialogTitle.textContent = previewButton.dataset.certificateTitle;
  certificatePreview.src = previewButton.dataset.previewPath;
  certificatePreview.alt = `${previewButton.dataset.certificateTitle} certificate`;
  certificateDialog.showModal();
});

document.querySelector("[data-close-certificate]").addEventListener("click", () => certificateDialog.close());

certificateDialog.addEventListener("click", event => {
  if (event.target === certificateDialog) {
    certificateDialog.close();
  }
});

certificateDialog.addEventListener("close", () => {
  certificatePreview.removeAttribute("src");
});

document.addEventListener("keydown", event => {
  if (event.key !== "Escape") {
    return;
  }
  if (certificateDialog.open) {
    event.preventDefault();
    certificateDialog.close();
  } else if (projectDialog.open) {
    event.preventDefault();
    projectDialog.close();
  }
});

const resumePath = "assets/resume/Kartikey_Kashyap_Resume.pdf";
const resumeActions = document.getElementById("resumeActions");
const resumeStatus = document.getElementById("resumeStatus");

async function initialiseResume() {
  const status = await checkAsset(resumePath, "assets/resume/");
  if (status === "available") {
    const viewResume = document.createElement("a");
    viewResume.className = "button button-secondary";
    viewResume.href = resumePath;
    viewResume.target = "_blank";
    viewResume.rel = "noopener noreferrer";
    viewResume.textContent = "View Resume ↗";

    const downloadResume = document.createElement("a");
    downloadResume.className = "button button-primary";
    downloadResume.href = resumePath;
    downloadResume.download = "Kartikey_Kashyap_Resume.pdf";
    downloadResume.textContent = "Download Resume";

    resumeActions.replaceChildren(viewResume, downloadResume);
    resumeActions.hidden = false;
    resumeStatus.hidden = true;
  } else if (status === "unreachable") {
    resumeStatus.textContent = "Could not check the resume file. Run the portfolio through a local HTTP server.";
  } else {
    resumeStatus.textContent = "Resume PDF not found. Copy it to assets/resume/Kartikey_Kashyap_Resume.pdf to enable viewing and download.";
  }
}

initialiseCertificates();
initialiseResume();
