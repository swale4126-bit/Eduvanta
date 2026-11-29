import os
import fitz # PyMuPDF

mappings = [
  # Grade 9
  { "grade": 9, "code": "BIO", "path": "content_sources/textbooks/Grade_09/biology_nc9_Compressed.pdf" },
  { "grade": 9, "code": "CHEM", "path": "content_sources/textbooks/Grade_09/chemistry_nc9_Compressed.pdf" },
  { "grade": 9, "code": "PHY", "path": "content_sources/textbooks/Grade_09/physics_nc9_Compressed.pdf" },
  { "grade": 9, "code": "MATH", "path": "content_sources/textbooks/Grade_09/maths_nc9_Compressed.pdf" },
  { "grade": 9, "code": "ENG", "path": "content_sources/textbooks/Grade_09/english_nc9_Compressed.pdf" },
  { "grade": 9, "code": "GEO", "path": "content_sources/textbooks/Grade_09/geography_nc9_Compressed.pdf" },
  { "grade": 9, "code": "HIST", "path": "content_sources/textbooks/Grade_09/history_nc9_Compressed.pdf" },
  { "grade": 9, "code": "ECON", "path": "content_sources/textbooks/Grade_09/economics_nc9_Compressed.pdf" },
  { "grade": 9, "code": "CIT", "path": "content_sources/textbooks/Grade_09/citizenship_nc9_Compressed.pdf" },
  { "grade": 9, "code": "IT", "path": "content_sources/textbooks/Grade_09/it_nc9_Compressed.pdf" },

  # Grade 10
  { "grade": 10, "code": "BIO", "path": "content_sources/textbooks/Grade_10/10_biology_nc_Compressed.pdf" },
  { "grade": 10, "code": "CHEM", "path": "content_sources/textbooks/Grade_10/chemistry_nc10_Compressed.pdf" },
  { "grade": 10, "code": "PHY", "path": "content_sources/textbooks/Grade_10/physics_nc10_Compressed.pdf" },
  { "grade": 10, "code": "MATH", "path": "content_sources/textbooks/Grade_10/maths_nc10_Compressed.pdf" },
  { "grade": 10, "code": "ENG", "path": "content_sources/textbooks/Grade_10/english_nc10_Compressed.pdf" },
  { "grade": 10, "code": "GEO", "path": "content_sources/textbooks/Grade_10/geography_nc10_Compressed.pdf" },
  { "grade": 10, "code": "HIST", "path": "content_sources/textbooks/Grade_10/history_nc10_Compressed.pdf" },
  { "grade": 10, "code": "ECON", "path": "content_sources/textbooks/Grade_10/economics_nc10_Compressed.pdf" },
  { "grade": 10, "code": "CIT", "path": "content_sources/textbooks/Grade_10/citizenship_nc10_Compressed.pdf" },
  { "grade": 10, "code": "IT", "path": "content_sources/textbooks/Grade_10/ict_nc10_Compressed.pdf" },

  # Grade 11 Natural
  { "grade": 11, "code": "BIO-NAT", "path": "content_sources/textbooks/Grade_11/Natural_Science/G11-Biology-STB-2023-web.pdf" },
  { "grade": 11, "code": "CHEM-NAT", "path": "content_sources/textbooks/Grade_11/Natural_Science/G11-Chemistry-STB-2023-web.pdf" },
  { "grade": 11, "code": "PHY-NAT", "path": "content_sources/textbooks/Grade_11/Natural_Science/G11-Physics-STB-2023-web.pdf" },
  { "grade": 11, "code": "MATH-NAT", "path": "content_sources/textbooks/Grade_11/Natural_Science/G11-Mathematics-STB-2023-web.pdf" },
  { "grade": 11, "code": "ENG-NAT", "path": "content_sources/textbooks/Grade_11/Natural_Science/G11-English-STB-2023-web.pdf" },

  # Grade 11 Social
  { "grade": 11, "code": "ECON-SOC", "path": "content_sources/textbooks/Grade_11/Social_Science/G11-Economics-STB-2023-web.pdf" },
  { "grade": 11, "code": "GEO-SOC", "path": "content_sources/textbooks/Grade_11/Social_Science/G11-Geography-STB-2023-web.pdf" },
  { "grade": 11, "code": "HIST-SOC", "path": "content_sources/textbooks/Grade_11/Social_Science/G11-History-STB-2023-web.pdf" },
  { "grade": 11, "code": "MATH-SOC", "path": "content_sources/textbooks/Grade_11/Social_Science/G11-Mathematics-STB-2023-web.pdf" },
  { "grade": 11, "code": "ENG-SOC", "path": "content_sources/textbooks/Grade_11/Social_Science/G11-English-STB-2023-web.pdf" },

  # Grade 12 Natural
  { "grade": 12, "code": "BIO-NAT", "path": "content_sources/textbooks/Grade_12/Natural_Science/Biology Grade 12 new textbook.pdf" },
  { "grade": 12, "code": "CHEM-NAT", "path": "content_sources/textbooks/Grade_12/Natural_Science/Chemistry Grade 12 new textbook.pdf" },
  { "grade": 12, "code": "PHY-NAT", "path": "content_sources/textbooks/Grade_12/Natural_Science/Physics Grade 12 new textbook.pdf" },
  { "grade": 12, "code": "MATH-NAT", "path": "content_sources/textbooks/Grade_12/Natural_Science/G12-Mathematics-STB-2023-web.pdf" },
  { "grade": 12, "code": "ENG-NAT", "path": "content_sources/textbooks/Grade_12/Natural_Science/G12-English-STB-2023-web.pdf" },

  # Grade 12 Social
  { "grade": 12, "code": "GEO-SOC", "path": "content_sources/textbooks/Grade_12/Social_Science/G12-Geography-STB-2023-web.pdf" },
  { "grade": 12, "code": "HIST-SOC", "path": "content_sources/textbooks/Grade_12/Social_Science/G12-History-STB-2023-web.pdf" },
  { "grade": 12, "code": "MATH-SOC", "path": "content_sources/textbooks/Grade_12/Social_Science/G12-Mathematics-STB-2023-web.pdf" },
  { "grade": 12, "code": "ENG-SOC", "path": "content_sources/textbooks/Grade_12/Social_Science/G12-English-STB-2023-web.pdf" },
  { "grade": 12, "code": "ECON-SOC", "path": "content_sources/textbooks/Grade_12/Social_Science/grade 12-economics_fetena_net_7ff1.pdf" },
]

backend_out = os.path.abspath("backend/public/covers")
mobile_out = os.path.abspath("mobile/assets/covers")

os.makedirs(backend_out, exist_ok=True)
os.makedirs(mobile_out, exist_ok=True)

print("Starting cover extraction from page 1 of all textbooks...")

for m in mappings:
    src = os.path.abspath(os.path.join("backend", m["path"]))
    if not os.path.exists(src):
        src = os.path.abspath(m["path"])
    if not os.path.exists(src):
        print(f"[MISSING] {src}")
        continue
    
    fname = f"{m['code']}_G{m['grade']}.jpg"
    dest1 = os.path.join(backend_out, fname)
    dest2 = os.path.join(mobile_out, fname)
    
    try:
        doc = fitz.open(src)
        page = doc[0] # first page is cover
        
        rect = page.rect
        
        # Check if the page is a wide wrap-around cover spread (back + front)
        if rect.width > rect.height * 1.1:
            left_rect = fitz.Rect(0, 0, rect.width / 2, rect.height)
            right_rect = fitz.Rect(rect.width / 2, 0, rect.width, rect.height)
            
            drawings_left = len([d for d in page.get_drawings() if d['rect'].x0 < rect.width / 2])
            drawings_right = len([d for d in page.get_drawings() if d['rect'].x0 >= rect.width / 2])
            text_left = len(page.get_text('text', clip=left_rect).strip())
            text_right = len(page.get_text('text', clip=right_rect).strip())
            
            # Determine which half is the actual front cover
            if drawings_right == 0 and drawings_left > 0:
                crop_rect = left_rect
            elif drawings_left == 0 and drawings_right > 0:
                crop_rect = right_rect
            elif text_right == 0 and text_left > 0:
                crop_rect = left_rect
            elif text_left == 0 and text_right > 0:
                crop_rect = right_rect
            else:
                crop_rect = right_rect # Standard book spread has front cover on the right
            
            # Render at 65 DPI for crisp, lightweight ~380x520 thumbnail (~30-50KB)
            pix = page.get_pixmap(dpi=65, clip=crop_rect)
        else:
            # Standard single page portrait cover
            pix = page.get_pixmap(dpi=65)
            
        pix.save(dest1)
        pix.save(dest2)
        print(f"[OK] {fname} ({pix.width}x{pix.height}, {os.path.getsize(dest2)} bytes)")
    except Exception as e:
        print(f"[ERROR] {fname}: {e}")

print("Cover extraction completed successfully!")
