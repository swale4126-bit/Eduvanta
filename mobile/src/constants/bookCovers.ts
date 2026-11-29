// Static Mapping of Official Ethiopian Ministry of Education Textbook Front Covers
// Pre-bundled for 0ms offline display on book and subject cards

export const BOOK_COVERS: Record<string, any> = {
  // Grade 9
  'BIO_G9': require('../../assets/covers/BIO_G9.jpg'),
  'CHEM_G9': require('../../assets/covers/CHEM_G9.jpg'),
  'PHY_G9': require('../../assets/covers/PHY_G9.jpg'),
  'MATH_G9': require('../../assets/covers/MATH_G9.jpg'),
  'ENG_G9': require('../../assets/covers/ENG_G9.jpg'),
  'GEO_G9': require('../../assets/covers/GEO_G9.jpg'),
  'HIST_G9': require('../../assets/covers/HIST_G9.jpg'),
  'ECON_G9': require('../../assets/covers/ECON_G9.jpg'),
  'CIT_G9': require('../../assets/covers/CIT_G9.jpg'),
  'IT_G9': require('../../assets/covers/IT_G9.jpg'),

  // Grade 10
  'BIO_G10': require('../../assets/covers/BIO_G10.jpg'),
  'CHEM_G10': require('../../assets/covers/CHEM_G10.jpg'),
  'PHY_G10': require('../../assets/covers/PHY_G10.jpg'),
  'MATH_G10': require('../../assets/covers/MATH_G10.jpg'),
  'ENG_G10': require('../../assets/covers/ENG_G10.jpg'),
  'GEO_G10': require('../../assets/covers/GEO_G10.jpg'),
  'HIST_G10': require('../../assets/covers/HIST_G10.jpg'),
  'ECON_G10': require('../../assets/covers/ECON_G10.jpg'),
  'CIT_G10': require('../../assets/covers/CIT_G10.jpg'),
  'IT_G10': require('../../assets/covers/IT_G10.jpg'),

  // Grade 11 Natural Science
  'BIO-NAT_G11': require('../../assets/covers/BIO-NAT_G11.jpg'),
  'CHEM-NAT_G11': require('../../assets/covers/CHEM-NAT_G11.jpg'),
  'PHY-NAT_G11': require('../../assets/covers/PHY-NAT_G11.jpg'),
  'MATH-NAT_G11': require('../../assets/covers/MATH-NAT_G11.jpg'),
  'ENG-NAT_G11': require('../../assets/covers/ENG-NAT_G11.jpg'),

  // Grade 11 Social Science
  'ECON-SOC_G11': require('../../assets/covers/ECON-SOC_G11.jpg'),
  'GEO-SOC_G11': require('../../assets/covers/GEO-SOC_G11.jpg'),
  'HIST-SOC_G11': require('../../assets/covers/HIST-SOC_G11.jpg'),
  'MATH-SOC_G11': require('../../assets/covers/MATH-SOC_G11.jpg'),
  'ENG-SOC_G11': require('../../assets/covers/ENG-SOC_G11.jpg'),

  // Grade 12 Natural Science
  'BIO-NAT_G12': require('../../assets/covers/BIO-NAT_G12.jpg'),
  'CHEM-NAT_G12': require('../../assets/covers/CHEM-NAT_G12.jpg'),
  'PHY-NAT_G12': require('../../assets/covers/PHY-NAT_G12.jpg'),
  'MATH-NAT_G12': require('../../assets/covers/MATH-NAT_G12.jpg'),
  'ENG-NAT_G12': require('../../assets/covers/ENG-NAT_G12.jpg'),

  // Grade 12 Social Science
  'GEO-SOC_G12': require('../../assets/covers/GEO-SOC_G12.jpg'),
  'HIST-SOC_G12': require('../../assets/covers/HIST-SOC_G12.jpg'),
  'MATH-SOC_G12': require('../../assets/covers/MATH-SOC_G12.jpg'),
  'ENG-SOC_G12': require('../../assets/covers/ENG-SOC_G12.jpg'),
  'ECON-SOC_G12': require('../../assets/covers/ECON-SOC_G12.jpg'),
};

export function getBookCover(code?: string | null, gradeLevel?: number | null) {
  if (!code) return null;
  const cleanCode = code.toUpperCase().trim();
  const grade = gradeLevel || 10;

  // Direct match: CODE_G10
  const exactKey = `${cleanCode}_G${grade}`;
  if (BOOK_COVERS[exactKey]) return BOOK_COVERS[exactKey];

  // Grade 11/12 mappings without stream suffix or with -ADV suffix
  const baseCode = cleanCode.replace(/-ADV$/, '').replace(/-(NAT|SOC)$/, '');
  const baseKey = `${baseCode}_G${grade}`;
  if (BOOK_COVERS[baseKey]) return BOOK_COVERS[baseKey];

  const natKey = `${baseCode}-NAT_G${grade}`;
  if (BOOK_COVERS[natKey]) return BOOK_COVERS[natKey];

  const socKey = `${baseCode}-SOC_G${grade}`;
  if (BOOK_COVERS[socKey]) return BOOK_COVERS[socKey];

  return null;
}
