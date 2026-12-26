# RestyleCV

Give your CV a new look. Upload it or paste its text, see it in 28 formats, and download the one you like as a Word file or PDF.

**No login, no account, no installation. Open one file and start.**

**Developed by Suyog Kadam 779**

![The first page: your CV shown in different formats](docs/images/first-page.png)

## Why RestyleCV?

- **Very simple.** Add your CV, pick a format, download it. That's all.
- **No login.** You don't sign up anywhere and you don't give your email address to anyone.
- **You don't need Claude or ChatGPT every time.** For a new layout, you don't have to open an AI and explain what you want.
- **Your data stays with you.** If you are not sure about uploading your CV to an AI service, use this app instead. It runs on your own computer.
- **Always at hand.** It is a single file. Save it on your computer and it works without internet.
- **No more copying between templates.** See your own CV in every format and switch with one click. Your text and your changes stay.
- **Easy to edit.** Click any line and type. Then take the Word file with you and change it wherever you like.

## What it is not

- It does not shorten a CV or fit it to a number of pages. All your text stays in.
- It does not write or rewrite text.

To change the content more deeply, download the Word file and edit it in Word, Google Docs or an AI assistant such as Claude.

### Why it doesn't adapt your CV to a job description

It would be possible to paste a job description and have the CV rewritten for that job. RestyleCV leaves this out on purpose:

- Doing it well needs AI, and then your CV has to go to an AI service. That raises the question of where your data is stored and who can see it.
- Most people already have a finished CV. What they are missing is a personal look for it.

So the app stays simple: your text, a new look, and nothing leaves your computer.

## Quick start

1. Download `RestyleCV.html` and open it in your browser.
2. **Add your CV:** upload a Word or PDF file, or click **Paste text**.
3. **Pick a format.** Every preview shows your own CV. Click **Use this format**.
4. **Download it** as a Word file or PDF.

## How it works

![Process flow: from opening the app to the finished CV](docs/images/process-flow.png)

1. You add your CV as a Word file, a PDF or pasted text. The app finds the name, contact details, sections, jobs and bullet points.
2. You see your own CV in the formats and pick one. If something was read wrongly, you correct the text first.
3. You edit it if you like, and download it. The app opens the finished Word file again and checks that all your text is there.
4. Then you keep editing, try another format or start with a new CV.

## Architecture

![Architecture: one HTML file in the browser, without a server and without AI](docs/images/architecture.png)

Everything is in one HTML file that runs in your browser. There is no server and no AI. The only place where a CV can be stored is your own browser, and only if you switch on "Remember my CV".

## CV formats you can make

| Group | Format | What it looks like |
|---|---|---|
| **Simple** | Classic | Centered name, blue titles with a line |
| | Harvard | Black serif text, centered titles |
| | Engineering Resumes | Black serif text, compact, titles with a line |
| | Sb2nov | Black, company on its own line in italics |
| | ModernCV | Left-aligned, thick blue line above each title |
| | Engineering Classic | Light blue titles with a thin line |
| | Ink | Large dark violet name, small capitals |
| | Opal | Green, centered titles without lines |
| | Ember | Warm red, diamond bullet points |
| **Modern** | Color header | Name and contact details on a colored header |
| | Side column | Contact, skills and languages in a tinted column |
| | Timeline | A line with dots along the sections |
| | Two halves | Two columns side by side |
| **With photo** | German style | Photo at the top right, plain layout |
| | Photo column | Photo in a colored column |
| | Photo on top | Round photo in the center |
| | Round and light | Round photo next to the name, light column |
| | Bright column | Yellow column with the photo, dark band behind the name |
| | Angles | Slanted shapes at the top, name below the photo in a light column |
| | Night column | Dark column, colored band across the page, photo on the right |
| | Milestones | Photo over the edge of a dark band, a line with dots along the sections |
| **Creative** | Big name | Very large name |
| | Color bars | Titles on colored bars |
| | Dark split | Dark header with photo, two columns |
| | Soft pastel | Soft colored circles in the background |
| **India** | India Fresher | Education first, with objective, personal details and declaration |
| | India Professional | Work experience first, titles in capitals |
| | India Campus | Compact serif layout for campus placements |

You can download every format as **Word (.docx)** or **PDF**, on A4 or US Letter paper.

## How to

**Paste a CV from Word, Google Docs or a chat.** Click **Paste text**, paste and click **Use this text**. Keep titles such as Experience, Education and Skills on their own line. Bullet points and bold titles are recognized.

**Correct something that was read wrongly.** Click **Check what was read**, fix the text and click **Save**.

**Add and crop a photo.** Choose a format with a photo, then open the **Photo** tab. You can zoom, move the photo, and change its size and shape (round, square or upright). You can also drag the photo on the page.

**Change the color of the column, header or bars.** Open the **Look** tab. **Column color**, **Header color**, **Bar color** or **Background color** appears when the format has such an area. The text on it turns light or dark by itself, so it stays readable.

**Change text.** Open the **Text** tab for bold, italic, underline, size, color, links, alignment and line style (normal text, bullet point, numbered line or section title). **Clear** removes the formatting.

**Make a list with bullet points or numbers.** Click into a line or select several lines, then click **Bullet points** or **Numbers** in the **Text** tab. Press Enter for the next point. Click the button again to turn it off. Each numbered list starts at 1.

**Align a whole section.** Click into the section, choose **whole section** next to **Align**, then Left, Center, Right or Justify.

**Change margins, spacing or paper, or add page numbers.** Open the **Page** tab.

**Find and replace a word.** Open the **Find** tab.

**Move, hide or add a section.** Use the list on the left. **+** adds a new job, project or degree.

**Save as PDF.** Click **Save as PDF** and choose "Save as PDF" in the print window. If colors are missing, switch on "Background graphics" there.

**Change the colors of the app.** Pick one of seven combinations under **App colors**.

## Privacy

The app has no login, no server and no AI. Your CV is read inside your browser and never leaves your computer. A security rule in the page (`connect-src 'none'`) blocks connections to other computers. "Remember my CV" stores it only in your own browser, so leave it off on a shared computer.

## Build it yourself

    npm install
    python build.py

This puts everything from `src/` into the single file `RestyleCV.html`.

The tests need Python with Playwright, python-docx and Pillow, plus Google Chrome, LibreOffice and Poppler:

    cd tests
    python test_reading.py

## Repository layout

| Path | What is in it |
|---|---|
| `RestyleCV.html` | The finished app |
| `src/` | The code: reading, formats, pages, Word file, screens |
| `build.py` | Makes the single file |
| `tests/` | Tests with made-up CVs |
| `docs/images/` | Pictures and the scripts that draw the diagrams |

## Limitations

- Half-finished CVs cannot be saved as a project. Download the Word file before you close the page.
- The Word files were tested with LibreOffice.
- In some programs, the dots of Timeline and Milestones are missing from page 2 of the Word file. The PDF shows them.
- Scanned PDFs cannot be read. Paste the text instead.
- Unusual CV layouts may be read wrongly. Use "Check what was read" to correct them.
- The PDF looks exactly like the preview. Word files can differ slightly, because Word places text a little differently.

## License

Copyright (C) 2026 Suyog Kadam 779. RestyleCV is licensed under the GNU Affero General Public License, version 3. You may use, share and change it, but changed versions that you share must stay open source, and the credit "Developed by Suyog Kadam 779" must stay visible (see `LICENSE`). The CVs you make belong to you.

The nine Simple formats are based on the designs of [RenderCV](https://github.com/rendercv/rendercv) (MIT License). All licenses of the parts used are in `THIRD_PARTY_LICENSES.txt`.
