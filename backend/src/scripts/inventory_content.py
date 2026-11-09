import os
from collections import defaultdict

def scan():
    base = 'backend/content_sources'
    print("=== SCANNING CONTENT SOURCES ===")
    for root_dir in ['textbooks', 'entrance_exams', 'virtual_labs_experiments']:
        target = os.path.join(base, root_dir)
        if not os.path.exists(target):
            continue
        print(f"\n[DIR]: {root_dir}")
        by_sub = defaultdict(list)
        for r, d, files in os.walk(target):
            rel = os.path.relpath(r, target)
            for f in files:
                if f.endswith('.pdf'):
                    by_sub[rel].append(f)
        for sub, flist in sorted(by_sub.items()):
            print(f"  * {sub}: {len(flist)} PDFs")
            for f in flist[:3]:
                print(f"      - {f}")
            if len(flist) > 3:
                print(f"      ... and {len(flist)-3} more")

scan()
