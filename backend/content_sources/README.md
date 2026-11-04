# Eduvanta Content Sources Directory

Place all Ethiopian curriculum textbook PDFs, national entrance examination papers, and experiment resources here.

---

## 📁 Directory Structure & File Naming Conventions

### 1. Textbooks (`textbooks/`)
Put the official Ethiopian Ministry of Education (MoE) student textbook PDFs here according to grade and stream:

- `textbooks/Grade_09/`
  - Examples: `Physics_Grade_09.pdf`, `Maths_Grade_09.pdf`, `Biology_Grade_09.pdf`, `Chemistry_Grade_09.pdf`, `English_Grade_09.pdf`
- `textbooks/Grade_10/`
  - Examples: `Physics_Grade_10.pdf`, `Maths_Grade_10.pdf`, `Biology_Grade_10.pdf`, etc.
- `textbooks/Grade_11/Natural_Science/`
  - Examples: `Physics_Grade_11.pdf`, `Maths_Natural_Grade_11.pdf`, `Chemistry_Grade_11.pdf`, `Biology_Grade_11.pdf`
- `textbooks/Grade_11/Social_Science/`
  - Examples: `History_Grade_11.pdf`, `Geography_Grade_11.pdf`, `Economics_Grade_11.pdf`, `Maths_Social_Grade_11.pdf`
- `textbooks/Grade_12/Natural_Science/`
  - Examples: `Physics_Grade_12.pdf`, `Maths_Natural_Grade_12.pdf`, `Chemistry_Grade_12.pdf`, `Biology_Grade_12.pdf`
- `textbooks/Grade_12/Social_Science/`
  - Examples: `History_Grade_12.pdf`, `Geography_Grade_12.pdf`, `Economics_Grade_12.pdf`, `Maths_Social_Grade_12.pdf`

---

### 2. Entrance Examination Papers (`entrance_exams/`)
Put Ethiopian University Entrance Examination (EUEE / ESLCE) past papers, answer keys, and booklets here:

- `entrance_exams/Natural_Science/`
  - Examples: 
    - `2015_EUEE_Physics.pdf`
    - `2016_EUEE_Maths_Natural.pdf`
    - `2016_EUEE_Chemistry.pdf`
    - `2016_EUEE_Biology.pdf`
    - `2016_EUEE_Aptitude.pdf`
    - `2016_EUEE_English.pdf`
- `entrance_exams/Social_Science/`
  - Examples:
    - `2015_EUEE_History.pdf`
    - `2016_EUEE_Geography.pdf`
    - `2016_EUEE_Economics.pdf`
    - `2016_EUEE_Maths_Social.pdf`

---

### 3. Virtual Labs & Experiment Guides (`virtual_labs_experiments/`)
Put any laboratory manuals, practical activity guides, or experiment task sheets from textbooks here:
- Examples: `Physics_Experiments_Grades_9_12.pdf`, `Chemistry_Lab_Practical_Guide.pdf`

---

## ⚡ How the System Uses These Files

1. **Backend Ingestion**: The backend parser extracts table of contents, chapters, sections, definitions, and review questions.
2. **Database Population**: Processed chapters and questions populate PostgreSQL via Prisma (`CurriculumSubject`, `CurriculumChapter`, `CurriculumTopic`, `Question`).
3. **AI Tutor Grounding**: The Gemini AI Tutor refers to textbook definitions and curriculum context so all answers match Ethiopian MoE standards.
4. **Offline Mobile Delivery**: The mobile app downloads lightweight parsed Markdown and questions on demand—keeping the mobile app download size small and fast!
