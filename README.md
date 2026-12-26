# RestyleCV

Give your CV a new look. Upload it or paste its text, see it in 28 formats, and download the one you like as a Word file or PDF.

### ▶ [Try RestyleCV in your browser](https://suyogkadam1996.github.io/restylecv/)

No login, no installation, no AI. Your CV stays on your computer.

![The first page: your CV shown in different formats](docs/images/first-page.png)

## How to use it

1. **Add your CV:** upload a Word or PDF file, or paste the text. To look around first, click **Try it with a made-up example**.
2. **Pick a format:** every preview shows your own CV.
3. **Edit it if you like:** text, bullet points, numbers, colors, photo, order of the sections.
4. **Download it** as a Word file or PDF.

You can also download `RestyleCV.html` and open it on your computer. It works without internet.

## Why RestyleCV?

- **Very simple:** you don't have to explain to an AI what you want every time you need a new layout.
- **Private:** your CV is read in your browser and is not sent anywhere.
- **Only the look changes:** the app does not rewrite your text, fit it to a number of pages or adapt it to a job description. That would need AI, and then your CV would have to go to an AI service. To change the content, edit the Word file afterwards in Word, Google Docs or an AI assistant.

## Formats

| Group | Formats |
|---|---|
| **Simple** | Classic, Harvard, Engineering Resumes, Sb2nov, ModernCV, Engineering Classic, Ink, Opal, Ember |
| **Modern** | Color header, Side column, Timeline, Two halves |
| **With photo** | German style, Photo column, Photo on top, Round and light, Bright column, Angles, Night column, Milestones |
| **Creative** | Big name, Color bars, Dark split, Soft pastel |
| **India** | India Fresher, India Professional, India Campus |

## How it works

![Process flow: from opening the app to the finished CV](docs/images/process-flow.png)

## Architecture

![Architecture: one HTML file in the browser, without a server and without AI](docs/images/architecture.svg)

Everything is in one HTML file. A security rule in the page blocks connections to other computers, so your CV cannot be sent anywhere. The online version is hosted by GitHub, which can see that someone opened the page, but not your CV.

To build the file yourself, run `npm install` and `python build.py`.

## Limitations

- Scanned PDFs cannot be read. Paste the text instead.
- Unusual layouts may be read wrongly. Click **Check what was read** to correct the text.
- Unfinished CVs are not saved as a project. Download the Word file before you close the page.
- Word files can look slightly different from the preview.

## License

Copyright (C) 2026 Suyog Kadam 779. Licensed under the [GNU AGPL, version 3](LICENSE). You may use, share and change RestyleCV, but changed versions that you share must stay open source, and the credit "Developed by Suyog Kadam 779" must stay visible. The CVs you make belong to you.

The nine Simple formats are based on the designs of [RenderCV](https://github.com/rendercv/rendercv) (MIT License). See [third-party licenses](THIRD_PARTY_LICENSES.txt).
