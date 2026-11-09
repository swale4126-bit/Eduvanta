for pkg in ['pypdf', 'PyPDF2', 'fitz', 'pdfplumber']:
    try:
        __import__(pkg)
        print(f"AVAILABLE: {pkg}")
    except ImportError:
        print(f"NOT available: {pkg}")
