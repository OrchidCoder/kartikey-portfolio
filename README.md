# Kartikey Kashyap — Portfolio

A responsive, single-page portfolio built with HTML, CSS and vanilla JavaScript.

## Run locally

From the project root, start a local HTTP server:

```powershell
py -m http.server 8000
```

Open `http://localhost:8000/`. Certificate and resume availability checks require HTTP; opening `index.html` through `file://` is not supported.

## Certificates and resume

The supplied L&T EduTech certificate image and eight certificate PDFs are included under `assets/certificates/` and mapped in `js/certificate-data.js`. Your resume is included at `assets/resume/Kartikey_Kashyap_Resume.pdf`; its view and download buttons appear when the file is available.

The following certificate files were not supplied, so their cards intentionally have no view or download buttons:

- Foundation of Quantum Computation Science (QCS2026)
- Deloitte Australia Technology, Data Analytics and Cyber job simulations
- NSW Government Digital job simulation
- Tata Cybersecurity Analyst job simulation

Copy missing actual files into `assets/certificates/images/` or `assets/certificates/pdfs/` and set the matching `imagePath` or `pdfPath` in `js/certificate-data.js`. Use relative paths. Do not add files that are not the matching credential.

Smart India Hackathon 2024 is listed as participation in the achievements section; no certificate file for it was supplied.

## Deployment

The site uses relative asset paths and static HTML/CSS/JavaScript, so it remains compatible with the existing Netlify deployment. Push the updated files to the branch connected to Netlify to trigger a redeploy. Confirm the production deploy includes the `assets/` directory, then test certificate and resume view/download actions on the deployed site.

Optional project screenshots can be placed in `assets/projects/`; no screenshot links are shown until actual images are added.

## Contact

kartikeykashyap4399@gmail.com

LinkedIn: https://www.linkedin.com/in/kartikey-kashyap-624786321/

GitHub: https://github.com/OrchidCoder
