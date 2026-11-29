// Full Ethiopian Secondary Textbook Syllabus Ingestion Script
// Populates all units, chapters, and topics across Grades 9-12 for Natural and Social Sciences
// Preserves all existing questions, examinations, and virtual laboratories

import { prisma } from '../config/prisma.js';
import { StreamType } from '@prisma/client';

interface UnitDefinition {
  number: number;
  title: string;
  description: string;
  topics: {
    number: number;
    title: string;
    description: string;
    learningObjectives?: string[];
  }[];
}

interface SubjectSyllabus {
  subjectCode: string;
  gradeLevel: number;
  stream: StreamType;
  pdfRelativePath?: string;
  units: UnitDefinition[];
}

// Complete Ethiopian Ministry of Education Secondary Curriculum Syllabus
const SYLLABUS_REGISTRY: SubjectSyllabus[] = [
  // =========================================================================
  // PHYSICS: Grades 9, 10, 11, 12
  // =========================================================================
  {
    subjectCode: 'PHY',
    gradeLevel: 9,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_09/physics_nc9_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Physics and Human Society',
        description: 'Role of physics in everyday life, societal development, and interdisciplinary connections.',
        topics: [
          { number: 1, title: 'Physics and Other Sciences', description: 'Interdisciplinary links with chemistry, biology, and technology.' },
          { number: 2, title: 'Physical Quantities and SI Units', description: 'Base and derived units, prefixes, and dimensional analysis.' },
        ],
      },
      {
        number: 2,
        title: 'Physical Quantities and Measurement',
        description: 'Scientific measurements, measurement tools, errors, uncertainties, and vector quantities.',
        topics: [
          { number: 1, title: 'Errors and Uncertainty in Measurement', description: 'Systematic and random measurement errors.' },
          { number: 2, title: 'Vectors and Scalars', description: 'Distinction between scalar and vector quantities with graphical addition.' },
        ],
      },
      {
        number: 3,
        title: 'Motion in a Straight Line',
        description: 'Kinematics: Position, displacement, velocity, uniform acceleration, and equations of motion.',
        topics: [
          { number: 1, title: 'Position, Distance, and Displacement', description: 'Reference frames and 1D vector displacements.' },
          { number: 2, title: 'Speed and Velocity', description: 'Average speed, instantaneous velocity, and motion graphs.' },
          { number: 3, title: 'Uniform Acceleration', description: 'Equations of uniformly accelerated motion and free fall.' },
        ],
      },
      {
        number: 4,
        title: 'Force, Work, Energy, and Power',
        description: 'Newton’s laws of motion, work-energy theorem, and conservation of mechanical energy.',
        topics: [
          { number: 1, title: 'Forces and Newton’s Laws', description: 'Inertia, F = ma, action-reaction pairs, and friction.' },
          { number: 2, title: 'Work, Mechanical Energy, and Power', description: 'Kinetic and potential energy and work-energy equivalence.' },
        ],
      },
      {
        number: 5,
        title: 'Simple Machines',
        description: 'Mechanical advantage, velocity ratio, efficiency of levers, pulleys, and inclined planes.',
        topics: [
          { number: 1, title: 'Principles of Simple Machines', description: 'Mechanical advantage (MA) and velocity ratio (VR).' },
          { number: 2, title: 'Types of Machines and Efficiency', description: 'Levers, pulleys, inclined planes, and energy losses.' },
        ],
      },
      {
        number: 6,
        title: 'Temperature and Heat',
        description: 'Thermal expansion, thermometers, heat transfer mechanisms, and specific heat capacity.',
        topics: [
          { number: 1, title: 'Temperature and Thermal Expansion', description: 'Thermal equilibrium and temperature scales.' },
          { number: 2, title: 'Heat Transfer and Calorimetry', description: 'Conduction, convection, radiation, and calorimetry equations.' },
        ],
      },
      {
        number: 7,
        title: 'Oscillations and Waves',
        description: 'Simple harmonic motion, mechanical waves, wave speed, sound characteristics, and resonance.',
        topics: [
          { number: 1, title: 'Simple Harmonic Motion', description: 'Period, frequency, and amplitude of oscillating systems.' },
          { number: 2, title: 'Wave Properties and Sound', description: 'Transverse and longitudinal waves, speed of sound, and echo.' },
        ],
      },
      {
        number: 8,
        title: 'Magnetism and Static Electricity',
        description: 'Magnetic poles, magnetic fields of Earth, electrostatics, Coulomb’s law, and electric charging.',
        topics: [
          { number: 1, title: 'Magnets and Magnetic Fields', description: 'Permanent magnets, field lines, and Earth’s geomagnetism.' },
          { number: 2, title: 'Electrostatics and Charge Interaction', description: 'Electric charging by friction, induction, and Coulomb’s law.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'PHY',
    gradeLevel: 10,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_10/physics_nc10_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Motion in Two Dimensions',
        description: 'Projectile motion, trajectories, range, and uniform circular motion.',
        topics: [
          { number: 1, title: 'Projectile Motion', description: 'Horizontal and angled projections, peak height, and range calculations.' },
          { number: 2, title: 'Uniform Circular Motion', description: 'Centripetal acceleration, angular speed, and centripetal forces.' },
        ],
      },
      {
        number: 2,
        title: 'Rotational Dynamics and Gravitation',
        description: 'Torque, rotational equilibrium, center of mass, and Newton’s Law of Universal Gravitation.',
        topics: [
          { number: 1, title: 'Torque and Rotational Equilibrium', description: 'Moment of force, center of gravity, and conditions of equilibrium.' },
          { number: 2, title: 'Newton’s Law of Universal Gravitation', description: 'Gravitational attraction, satellite orbits, and Kepler’s laws.' },
        ],
      },
      {
        number: 3,
        title: 'Fluid Statics and Dynamics',
        description: 'Pressure in fluids, Pascal’s principle, Archimedes’ buoyancy, and continuity equation.',
        topics: [
          { number: 1, title: 'Fluid Statics and Buoyancy', description: 'Density, hydrostatic pressure, and Archimedes’ principle.' },
          { number: 2, title: 'Fluid Dynamics and Bernoulli’s Principle', description: 'Streamline flow, continuity equation, and Bernoulli effect.' },
        ],
      },
      {
        number: 4,
        title: 'Thermal Physics and Thermodynamics',
        description: 'Heat capacity, phase changes, latent heat, and introductory thermodynamics.',
        topics: [
          { number: 1, title: 'Latent Heat and Phase Transitions', description: 'Melting, vaporization, and cooling curves.' },
          { number: 2, title: 'First Law of Thermodynamics', description: 'Internal energy, work done by gases, and heat exchange.' },
        ],
      },
      {
        number: 5,
        title: 'Electrostatics and DC Circuits',
        description: 'Electric potential, capacitance, Ohm’s law, series/parallel circuits, and Kirchhoff’s rules.',
        topics: [
          { number: 1, title: 'Electric Field and Potential', description: 'Field intensity, potential difference, and capacitors.' },
          { number: 2, title: 'Electric Circuits and Ohm’s Law', description: 'Current, resistance, EMF, and resistor network analysis.' },
        ],
      },
      {
        number: 6,
        title: 'Electromagnetism and Induction',
        description: 'Magnetic force on moving charges, magnetic fields of currents, and Faraday’s law of induction.',
        topics: [
          { number: 1, title: 'Magnetic Forces and Currents', description: 'Lorentz force and magnetic fields of straight wires and solenoids.' },
          { number: 2, title: 'Electromagnetic Induction', description: 'Faraday’s law, Lenz’s law, and transformers.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'PHY-NAT',
    gradeLevel: 11,
    stream: StreamType.NATURAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_11/Natural_Science/G11-Physics-STB-2023-web.pdf',
    units: [
      {
        number: 1,
        title: 'Measurement and Practical Work',
        description: 'Precision measurement, experimental uncertainty analysis, and error propagation.',
        topics: [
          { number: 1, title: 'Uncertainty and Error Propagation', description: 'Absolute, fractional, and percentage errors in compounding formulas.' },
        ],
      },
      {
        number: 2,
        title: 'Two-Dimensional Kinematics and Vectors',
        description: 'Vector calculus, relative velocity, and complex projectile motion.',
        topics: [
          { number: 1, title: 'Vector Components and Relative Velocity', description: 'Resolving vectors and frames of reference.' },
          { number: 2, title: 'Projectile Trajectories and Ballistics', description: 'Parametric motion equations on inclined planes.' },
        ],
      },
      {
        number: 3,
        title: 'Dynamics, Momentum, and Collisions',
        description: 'Linear momentum, impulse, elastic and inelastic collisions, and rocket propulsion.',
        topics: [
          { number: 1, title: 'Impulse and Momentum Conservation', description: 'Collisions in one and two dimensions and coefficient of restitution.' },
        ],
      },
      {
        number: 4,
        title: 'Rotational Motion and Angular Dynamics',
        description: 'Angular kinematics, moment of inertia, rotational kinetic energy, and angular momentum.',
        topics: [
          { number: 1, title: 'Moment of Inertia and Rotational Work', description: 'Torque, angular acceleration, and conservation of angular momentum.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'PHY-NAT',
    gradeLevel: 12,
    stream: StreamType.NATURAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_12/Natural_Science/Physics Grade 12 new textbook.pdf',
    units: [
      {
        number: 1,
        title: 'Thermodynamics & Heat Engines',
        description: 'First & Second Laws of Thermodynamics, Carnot efficiency, and thermal cycles.',
        topics: [
          { number: 1, title: 'First Law of Thermodynamics & Carnot Cycles', description: 'Internal energy, isobaric, isochoric, adiabatic processes and efficiency.' },
          { number: 2, title: 'Second Law of Thermodynamics & Entropy', description: 'Entropy changes, heat pumps, and thermodynamic irreversibility.' },
        ],
      },
      {
        number: 2,
        title: 'Electromagnetism & Wave Optics',
        description: 'Magnetic fields, induction, Maxwell equations, and wave interference.',
        topics: [
          { number: 1, title: 'Electromagnetic Induction & Faraday’s Law', description: 'Induced EMF, Lenz’s law, magnetic flux, and alternating current generators.' },
          { number: 2, title: 'Wave Optics: Interference and Diffraction', description: 'Young’s double-slit experiment, diffraction gratings, and polarization.' },
        ],
      },
      {
        number: 3,
        title: 'Electrostatics & Electric Potential Fields',
        description: 'Coulomb forces, Gauss’s law, electric potential distributions, and dielectric materials.',
        topics: [
          { number: 1, title: 'Gauss’s Law and Flux', description: 'Electric flux through Gaussian surfaces and symmetric charge distributions.' },
        ],
      },
      {
        number: 4,
        title: 'Modern Physics and Quantum Mechanics',
        description: 'Photoelectric effect, de Broglie wavelength, Bohr atomic model, and nuclear binding energy.',
        topics: [
          { number: 1, title: 'Photoelectric Effect and Photons', description: 'Work function, threshold frequency, and Einstein’s photoelectric equation.' },
          { number: 2, title: 'Nuclear Physics and Radioactivity', description: 'Alpha, beta, gamma decay, half-life, and mass-energy equivalence E = mc².' },
        ],
      },
    ],
  },

  // =========================================================================
  // CHEMISTRY: Grades 9, 10, 11, 12
  // =========================================================================
  {
    subjectCode: 'CHEM',
    gradeLevel: 9,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_09/chemistry_nc9_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Chemistry and Its Importance',
        description: 'Definition, branches of chemistry, laboratory safety, and scientific investigation.',
        topics: [
          { number: 1, title: 'Scope of Chemistry and Laboratory Safety', description: 'Laboratory rules, apparatus, hazard symbols, and scientific method.' },
        ],
      },
      {
        number: 2,
        title: 'Structure of the Atom',
        description: 'Subatomic particles, atomic models (Thomson, Rutherford, Bohr), and electronic configuration.',
        topics: [
          { number: 1, title: 'Atomic Theory and Subatomic Particles', description: 'Protons, neutrons, electrons, atomic number, and mass number.' },
          { number: 2, title: 'Electronic Configuration and Energy Levels', description: 'Bohr energy levels, valence electrons, and octet rule.' },
        ],
      },
      {
        number: 3,
        title: 'Periodic Classification of the Elements',
        description: 'Mendeleev and modern periodic table, periodic trends (atomic radius, electronegativity).',
        topics: [
          { number: 1, title: 'The Modern Periodic Table', description: 'Periods, groups, alkali metals, halogens, noble gases, and transition elements.' },
          { number: 2, title: 'Periodic Trends in Properties', description: 'Ionization energy, electron affinity, electronegativity, and metallic character.' },
        ],
      },
      {
        number: 4,
        title: 'Chemical Bonding & Molecular Structure',
        description: 'Ionic, covalent, and metallic bonds, Lewis structures, and octet rule.',
        topics: [
          { number: 1, title: 'Covalent and Ionic Bonding', description: 'Electron sharing vs electron transfer in molecule formation.' },
          { number: 2, title: 'Metallic Bonding and Intermolecular Forces', description: 'Sea of electrons model and properties of metals.' },
        ],
      },
      {
        number: 5,
        title: 'Physical States of Matter',
        description: 'Kinetic molecular theory, gas laws (Boyle, Charles), liquids, and crystalline solids.',
        topics: [
          { number: 1, title: 'The Gas Laws', description: 'Gas behavior, Boyle’s law, Charles’s law, and ideal gas equation PV = nRT.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'CHEM',
    gradeLevel: 10,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_10/chemistry_nc10_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Chemical Reactions and Stoichiometry',
        description: 'Balancing chemical equations, types of reactions, the mole concept, and percentage yield.',
        topics: [
          { number: 1, title: 'The Mole Concept and Molar Mass', description: 'Avogadro’s constant, molar mass, and empirical/molecular formulas.' },
          { number: 2, title: 'Stoichiometric Calculations', description: 'Limiting reagents, theoretical yield, and percentage yield.' },
        ],
      },
      {
        number: 2,
        title: 'Solutions and Colloidal Dispersions',
        description: 'Solubility, concentration units (molarity, molality, ppm), and properties of colloids.',
        topics: [
          { number: 1, title: 'Solution Concentrations and Solubility', description: 'Molarity, dilution calculations, and factors affecting solubility.' },
        ],
      },
      {
        number: 3,
        title: 'Inorganic Compounds: Acids, Bases, and Salts',
        description: 'Nomenclature, Arrhenius acids/bases, pH scale, neutralization reactions, and salts.',
        topics: [
          { number: 1, title: 'Acids and Bases Properties', description: 'Indicators, pH scale, and acid-base neutralization reactions.' },
          { number: 2, title: 'Salts and Their Preparation', description: 'Normal, acidic, and basic salts and industrial uses.' },
        ],
      },
      {
        number: 4,
        title: 'Introduction to Organic Chemistry: Hydrocarbons',
        description: 'Alkanes, alkenes, alkynes, structural isomerism, nomenclature, and combustion.',
        topics: [
          { number: 1, title: 'Alkanes, Alkenes, and Alkynes', description: 'IUPAC naming, homologous series, and chemical reactions of hydrocarbons.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'CHEM-NAT',
    gradeLevel: 11,
    stream: StreamType.NATURAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_11/Natural_Science/G11-Chemistry-STB-2023-web.pdf',
    units: [
      {
        number: 1,
        title: 'Fundamental Concepts of Chemistry',
        description: 'Uncertainty in measurements, significant figures, and stoichiometry review.',
        topics: [
          { number: 1, title: 'Precision and Stoichiometric Relationships', description: 'Reaction stoichiometry and gas volume relationships at STP.' },
        ],
      },
      {
        number: 2,
        title: 'Atomic Structure and Periodic Table',
        description: 'Quantum numbers, orbital shapes, Aufbau principle, Hund’s rule, and Pauli exclusion.',
        topics: [
          { number: 1, title: 'Quantum Mechanical Model of the Atom', description: 'Quantum numbers (n, l, ml, ms) and electron orbital configurations.' },
        ],
      },
      {
        number: 3,
        title: 'Chemical Bonding and Molecular Geometry',
        description: 'VSEPR theory, hybridization (sp, sp2, sp3), dipole moments, and molecular orbital theory.',
        topics: [
          { number: 1, title: 'VSEPR Theory and Molecular Shapes', description: 'Predicting molecular geometries, bond angles, and polarity.' },
        ],
      },
      {
        number: 4,
        title: 'Chemical Kinetics and Reaction Dynamics',
        description: 'Reaction rates, rate laws, order of reactions, activation energy, and collision theory.',
        topics: [
          { number: 1, title: 'Rate Laws and Reaction Mechanisms', description: 'Differential and integrated rate laws, catalysts, and Arrhenius equation.' },
        ],
      },
      {
        number: 5,
        title: 'Chemical Equilibrium and Le Chatelier’s Principle',
        description: 'Equilibrium constant (Kc, Kp), reaction quotient (Q), and shifting equilibria.',
        topics: [
          { number: 1, title: 'Equilibrium Constants and Shifts', description: 'Calculations with Kc and Le Chatelier’s response to stress.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'CHEM-NAT',
    gradeLevel: 12,
    stream: StreamType.NATURAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_12/Natural_Science/Chemistry Grade 12 new textbook.pdf',
    units: [
      {
        number: 1,
        title: 'Solutions and Colligative Properties',
        description: 'Raoult’s law, vapor pressure lowering, boiling point elevation, and osmotic pressure.',
        topics: [
          { number: 1, title: 'Colligative Properties of Non-Electrolytes', description: 'Boiling point elevation, freezing point depression, and van ’t Hoff factor.' },
        ],
      },
      {
        number: 2,
        title: 'Acid-Base Equilibria & Titrations',
        description: 'Bronsted-Lowry/Lewis acids, Ka, Kb, buffer solutions, Henderson-Hasselbalch, and titrations.',
        topics: [
          { number: 1, title: 'Acid-Base Dissociation Constants & Buffers', description: 'Weak acid/base equilibria, common ion effect, and buffer preparation.' },
          { number: 2, title: 'Acid-Base Neutralization & pH Curves', description: 'Titration curves, indicators, and equivalence point calculations.' },
        ],
      },
      {
        number: 3,
        title: 'Electrochemistry and Redox Equilibria',
        description: 'Galvanic and electrolytic cells, standard electrode potentials (E°), Nernst equation, and batteries.',
        topics: [
          { number: 1, title: 'Galvanic Cells and Standard Cell Potential', description: 'Anode/cathode half-reactions, salt bridges, and cell electromotive force.' },
          { number: 2, title: 'Electrolysis and Faraday’s Laws of Electrolysis', description: 'Quantitative electroplating, commercial extraction of aluminum and chlor-alkali.' },
        ],
      },
      {
        number: 4,
        title: 'Organic Chemistry: Functional Groups and Polymers',
        description: 'Alcohols, aldehydes, ketones, carboxylic acids, esters, and synthetic polymers.',
        topics: [
          { number: 1, title: 'Oxygenated Organic Functional Groups', description: 'Synthesis and characteristic reactions of alcohols, esters, and carboxylic acids.' },
        ],
      },
    ],
  },

  // =========================================================================
  // BIOLOGY: Grades 9, 10, 11, 12
  // =========================================================================
  {
    subjectCode: 'BIO',
    gradeLevel: 9,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_09/biology_nc9_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Introduction to Biology & Scientific Methods',
        description: 'Branches of biology, significance, scientific inquiry, and laboratory instruments.',
        topics: [
          { number: 1, title: 'The Scientific Method in Biology', description: 'Formulating hypotheses, controlled variables, and scientific reporting.' },
        ],
      },
      {
        number: 2,
        title: 'Cell Biology & Cellular Organization',
        description: 'Microscopy, organelle functions, and fundamental differences between prokaryotes and eukaryotes.',
        topics: [
          { number: 1, title: 'Cell Structure and Organelles', description: 'Nucleus, mitochondria, chloroplasts, ribosomes, and cell membranes.' },
          { number: 2, title: 'Prokaryotic vs Eukaryotic Cells', description: 'Cellular differentiation, cell walls, and plant vs animal cell comparisons.' },
        ],
      },
      {
        number: 3,
        title: 'Human Biology and Organ Systems',
        description: 'Digestive, circulatory, respiratory, and excretory systems in the human body.',
        topics: [
          { number: 1, title: 'Human Digestive and Circulatory Systems', description: 'Nutrient absorption, heart anatomy, blood vessels, and systemic circulation.' },
          { number: 2, title: 'Respiratory and Excretory Organs', description: 'Gas exchange in alveoli and nephron filtration in the kidneys.' },
        ],
      },
      {
        number: 4,
        title: 'Microorganisms, Diseases, and Immunity',
        description: 'Bacteria, viruses, fungi, protozoa, infectious disease transmission, and immune defenses.',
        topics: [
          { number: 1, title: 'Pathogens and Disease Vectors', description: 'Malaria, tuberculosis, HIV/AIDS, and modes of transmission.' },
          { number: 2, title: 'The Immune Response and Vaccination', description: 'Innate vs adaptive immunity, antibodies, and preventative vaccines.' },
        ],
      },
      {
        number: 5,
        title: 'Ecology, Conservation, and Natural Resources',
        description: 'Biotic and abiotic factors, food chains, energy pyramids, and Ethiopian biodiversity.',
        topics: [
          { number: 1, title: 'Ecosystem Dynamics and Food Webs', description: 'Trophic levels, energy flow, and biogeochemical cycles.' },
          { number: 2, title: 'Conservation of Ethiopian Endemic Wildlife', description: 'Endemic mammals, national parks, and biodiversity hotspots.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'BIO',
    gradeLevel: 10,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_10/10_biology_nc_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Biotechnology and Applied Biology',
        description: 'Fermentation, tissue culture, genetic modification, and bioethics.',
        topics: [
          { number: 1, title: 'Traditional and Modern Biotechnology', description: 'Yeast fermentation, recombinant DNA, and ethical implications in agriculture.' },
        ],
      },
      {
        number: 2,
        title: 'Cell Division and Heredity',
        description: 'Mitosis, meiosis, chromosome numbers, and basic Mendelian inheritance.',
        topics: [
          { number: 1, title: 'Mitosis and Meiosis', description: 'Phases of cell division, chromosome segregation, and gametogenesis.' },
          { number: 2, title: 'Mendel’s Laws of Inheritance', description: 'Monohybrid crosses, dominant/recessive alleles, and Punnett squares.' },
        ],
      },
      {
        number: 3,
        title: 'Human Reproduction and Development',
        description: 'Male/female reproductive systems, fertilization, gestation, and contraception.',
        topics: [
          { number: 1, title: 'Gametogenesis and Menstrual Cycle', description: 'Hormonal regulation of reproduction and embryonic development.' },
        ],
      },
      {
        number: 4,
        title: 'Environmental Ecology and Global Issues',
        description: 'Deforestation, climate change, carbon cycle disruption, and waste management.',
        topics: [
          { number: 1, title: 'Anthropogenic Impact on Ecosystems', description: 'Greenhouse effect, acid rain, soil degradation, and reforestation initiatives.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'BIO-NAT',
    gradeLevel: 11,
    stream: StreamType.NATURAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_11/Natural_Science/G11-Biology-STB-2023-web.pdf',
    units: [
      {
        number: 1,
        title: 'The Science of Biology and Research Tools',
        description: 'Biological methodology, electron microscopy, and bio-informatics.',
        topics: [
          { number: 1, title: 'Advanced Research Techniques in Biology', description: 'Fractionation, chromatography, and spectrophotometry.' },
        ],
      },
      {
        number: 2,
        title: 'Biochemical Molecules of Life',
        description: 'Carbohydrates, lipids, proteins (structure and bonds), nucleic acids, and vitamins.',
        topics: [
          { number: 1, title: 'Macromolecular Structure and Synthesis', description: 'Condensation reactions, peptide bonds, and phosphodiester linkages.' },
        ],
      },
      {
        number: 3,
        title: 'Cellular Respiration and Energy Transformation',
        description: 'Glycolysis, Krebs cycle, electron transport chain, ATP synthase, and anaerobic pathways.',
        topics: [
          { number: 1, title: 'Aerobic Respiration Pathways', description: 'Substrate-level phosphorylation and chemiosmotic ATP synthesis in mitochondria.' },
          { number: 2, title: 'Fermentation and Anaerobic Respiration', description: 'Lactic acid and alcoholic fermentation in cells.' },
        ],
      },
      {
        number: 4,
        title: 'Photosynthesis and Plant Metabolism',
        description: 'Light-dependent reactions, Calvin cycle, C3/C4 pathways, and chlorophyll pigments.',
        topics: [
          { number: 1, title: 'Light Reactions and Photophosphorylation', description: 'Photosystems I and II, photolysis of water, and NADPH generation.' },
          { number: 2, title: 'Carbon Fixation and RuBisCO', description: 'Calvin cycle steps and photosynthetic limiting factors.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'BIO-NAT',
    gradeLevel: 12,
    stream: StreamType.NATURAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_12/Natural_Science/Biology Grade 12 new textbook.pdf',
    units: [
      {
        number: 1,
        title: 'Molecular Genetics and Protein Synthesis',
        description: 'DNA replication, transcription, RNA processing, translation, and gene regulation.',
        topics: [
          { number: 1, title: 'DNA Replication Mechanisms', description: 'Helicase, DNA polymerase, Okazaki fragments, and semiconservative replication.' },
          { number: 2, title: 'Transcription and Translation', description: 'Genetic code, codons, tRNA anticodons, and ribosome polypeptide assembly.' },
        ],
      },
      {
        number: 2,
        title: 'Enzymes and Cellular Metabolism',
        description: 'Enzyme catalysis, activation energy, competitive/non-competitive inhibition, and metabolic pathways.',
        topics: [
          { number: 1, title: 'Enzyme Kinetics & Catalytic Mechanisms', description: 'Effects of temperature, pH, substrate concentration on enzymatic velocity.' },
          { number: 2, title: 'Enzyme Regulation and Allosteric Control', description: 'Feedback inhibition and coenzymes.' },
        ],
      },
      {
        number: 3,
        title: 'Homeostasis and Endocrine Coordination',
        description: 'Negative feedback, thermoregulation, blood glucose regulation, and osmoregulation.',
        topics: [
          { number: 1, title: 'Hormonal Homeostasis in Humans', description: 'Insulin, glucagon, ADH, and kidney osmoregulation.' },
        ],
      },
      {
        number: 4,
        title: 'Evolutionary Biology and Speciation',
        description: 'Darwinian natural selection, evidence for evolution, population genetics, and speciation.',
        topics: [
          { number: 1, title: 'Mechanisms of Natural Selection', description: 'Genetic variation, Hardy-Weinberg equilibrium, and reproductive isolation.' },
        ],
      },
    ],
  },

  // =========================================================================
  // MATHEMATICS: Grades 9, 10, 11, 12
  // =========================================================================
  {
    subjectCode: 'MATH',
    gradeLevel: 9,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_09/maths_nc9_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'The Number System',
        description: 'Real numbers, rational and irrational numbers, intervals, and absolute value.',
        topics: [
          { number: 1, title: 'Sets of Numbers and Intervals', description: 'Natural numbers, integers, rationals, irrationals, and interval notation.' },
        ],
      },
      {
        number: 2,
        title: 'Equations and Inequalities',
        description: 'Linear equations, systems of linear equations, and introductory quadratic factoring.',
        topics: [
          { number: 1, title: 'Linear Equations and Inequalities in One Variable', description: 'Solving linear equations and graphing solution sets on number lines.' },
          { number: 2, title: 'Quadratic Equations by Factoring', description: 'Factoring monic and non-monic quadratics and zero-product principle.' },
        ],
      },
      {
        number: 3,
        title: 'Linear Functions and Coordinate Geometry',
        description: 'Cartesian plane, slope of lines, equation of a line (y = mx + b), and distance formula.',
        topics: [
          { number: 1, title: 'Distance, Midpoint, and Slope', description: 'Slope-intercept form, parallel and perpendicular line criteria.' },
        ],
      },
      {
        number: 4,
        title: 'Geometry of Plane Figures',
        description: 'Congruence and similarity of triangles, Pythagoras theorem, and geometric proofs.',
        topics: [
          { number: 1, title: 'Triangle Congruence and Similarity', description: 'SAS, SSS, ASA postulates and proportional sides in similar figures.' },
        ],
      },
      {
        number: 5,
        title: 'Measurement and Geometric Solids',
        description: 'Surface areas and volumes of prisms, cylinders, pyramids, cones, and spheres.',
        topics: [
          { number: 1, title: 'Surface Area and Volume Calculations', description: 'Formulas for composite 3D geometric solids.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'MATH',
    gradeLevel: 10,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_10/maths_nc10_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Relations and Functions',
        description: 'Domain, range, inverse functions, composition of functions, and graphical transformations.',
        topics: [
          { number: 1, title: 'Function Concepts and Composition', description: 'One-to-one functions, composite functions (f ∘ g), and inverse functions.' },
        ],
      },
      {
        number: 2,
        title: 'Polynomial and Rational Functions',
        description: 'Roots of polynomials, remainder theorem, factor theorem, and rational function asymptotes.',
        topics: [
          { number: 1, title: 'Polynomial Division and Theorems', description: 'Synthetic division, rational root theorem, and factoring higher-degree polynomials.' },
        ],
      },
      {
        number: 3,
        title: 'Exponential and Logarithmic Functions',
        description: 'Laws of exponents and logarithms, natural base e, and exponential growth/decay models.',
        topics: [
          { number: 1, title: 'Logarithmic Properties and Equations', description: 'Solving exponential and logarithmic equations.' },
        ],
      },
      {
        number: 4,
        title: 'Trigonometric Functions',
        description: 'Unit circle, radian measure, trigonometric ratios, sine and cosine graphs, and identities.',
        topics: [
          { number: 1, title: 'The Unit Circle and Trigonometric Ratios', description: 'Evaluating sine, cosine, tangent at special angles in radians.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'MATH-NAT',
    gradeLevel: 11,
    stream: StreamType.NATURAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_11/Natural_Science/G11-Mathematics-STB-2023-web.pdf',
    units: [
      {
        number: 1,
        title: 'Further on Relations and Functions',
        description: 'Piecewise functions, absolute value functions, and polynomial graphing.',
        topics: [
          { number: 1, title: 'Advanced Function Analysis', description: 'Symmetry, asymptotes, and graphing piecewise-defined functions.' },
        ],
      },
      {
        number: 2,
        title: 'Matrices and Determinants',
        description: 'Matrix algebra, 2x2 and 3x3 determinants, inverse matrices, and Cramer’s Rule.',
        topics: [
          { number: 1, title: 'Matrix Operations and Linear Systems', description: 'Matrix multiplication, determinant computation, and solving systems.' },
        ],
      },
      {
        number: 3,
        title: 'Vectors in Two and Three Dimensions',
        description: 'Dot product, cross product, projection of vectors, and geometric applications.',
        topics: [
          { number: 1, title: 'Vector Dot and Cross Products', description: 'Orthogonality, angle between vectors, and work/torque vector calculations.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'MATH-NAT',
    gradeLevel: 12,
    stream: StreamType.NATURAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_12/Natural_Science/G12-Mathematics-STB-2023-web.pdf',
    units: [
      {
        number: 1,
        title: 'Sequences and Series',
        description: 'Arithmetic progressions (AP), geometric progressions (GP), sigma notation, and infinite geometric series.',
        topics: [
          { number: 1, title: 'Arithmetic and Geometric Progressions', description: 'nth terms, partial sums, and convergence of infinite series.' },
        ],
      },
      {
        number: 2,
        title: 'Introduction to Differential Calculus',
        description: 'Limits of algebraic functions, continuity, derivatives, and rates of change.',
        topics: [
          { number: 1, title: 'Limits of Functions and Continuity', description: 'Indeterminate forms 0/0, rationalization, and algebraic limit laws.' },
          { number: 2, title: 'The Derivative and Differentiation Rules', description: 'Power, product, quotient, and chain rules for derivatives.' },
        ],
      },
      {
        number: 3,
        title: 'Applications of Differential Calculus',
        description: 'Tangent and normal lines, critical points, local extrema, concavity, and optimization.',
        topics: [
          { number: 1, title: 'Extrema and Optimization Problems', description: 'First and second derivative tests, curve sketching, and applied optimization.' },
        ],
      },
      {
        number: 4,
        title: 'Integral Calculus and Applications',
        description: 'Indefinite integrals, substitution method, definite integrals, and area under curves.',
        topics: [
          { number: 1, title: 'Techniques of Integration', description: 'Antiderivatives, u-substitution, and Fundamental Theorem of Calculus.' },
        ],
      },
    ],
  },

  // =========================================================================
  // HISTORY: Grades 9, 10, 11, 12
  // =========================================================================
  {
    subjectCode: 'HIST',
    gradeLevel: 9,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_09/history_nc9_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Ancient Civilizations of Ethiopia & the Horn',
        description: 'Pre-Aksumite states (Da\'amat, Punt), the Aksumite Kingdom, economy, and architecture.',
        topics: [
          { number: 1, title: 'Pre-Aksumite States and Punt', description: 'Archaeological evidence of Da\'amat, Yeha temple, and early trade.' },
          { number: 2, title: 'The Aksumite Empire', description: 'Territorial expansion, maritime trade via Adulis, coinage, and monuments.' },
        ],
      },
      {
        number: 2,
        title: 'Medieval Ethiopia and the Solomonic Restoration',
        description: 'The Zagwe dynasty, Lalibela rock-hewn churches, and the Solomonic dynasty.',
        topics: [
          { number: 1, title: 'The Zagwe Dynasty and Lalibela', description: 'Architectural achievements and religious traditions of the Zagwe kings.' },
          { number: 2, title: 'Solomonic Dynasty Consolidation', description: 'Amda Seyon, Zara Yaqob, mobile royal courts, and territorial expansion.' },
        ],
      },
      {
        number: 3,
        title: 'The Gadaa System and Population Movements',
        description: 'Oromo population movements, socio-political structure of the Gadaa system, and cultural integration.',
        topics: [
          { number: 1, title: 'The Gadaa Democratic System', description: 'Age-grade structure, Gadaa assemblies, Lubas, and participatory governance.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'HIST',
    gradeLevel: 10,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_10/history_nc10_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Modern State-Building in Ethiopia (1855–1913)',
        description: 'Emperor Tewodros II, Yohannes IV, Menelik II, centralization, and modern institutions.',
        topics: [
          { number: 1, title: 'Centralization under Tewodros II and Yohannes IV', description: 'Reunification of the empire and defense against Egyptian expansion.' },
        ],
      },
      {
        number: 2,
        title: 'Colonialism and the Scramble for Africa',
        description: 'Berlin Conference (1884–85), European colonial strategies, and African resistance.',
        topics: [
          { number: 1, title: 'The Partition of Africa', description: 'Direct and indirect colonial rule, economic exploitation, and African anti-colonial uprisings.' },
        ],
      },
      {
        number: 3,
        title: 'The Battle of Adwa and Defeat of Italian Colonialism',
        description: 'Treaty of Wuchale, national mobilization, the battle of March 1, 1896, and international impact.',
        topics: [
          { number: 1, title: 'Adwa: Victory and Pan-African Impact', description: 'Military logistics, Empress Taytu’s leadership, and recognition of Ethiopian sovereignty.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'HIST-SOC',
    gradeLevel: 11,
    stream: StreamType.SOCIAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_11/Social_Science/G11-History-STB-2023-web.pdf',
    units: [
      {
        number: 1,
        title: 'Historiography and Historical Methodology',
        description: 'Primary and secondary sources, oral traditions, and critical analysis of historical bias.',
        topics: [
          { number: 1, title: 'Sources and Methods of History', description: 'Epigraphy, numismatics, archaeology, and historical verification.' },
        ],
      },
      {
        number: 2,
        title: 'Early Human Evolution in the Horn of Africa',
        description: 'Hominid fossil discoveries in the Afar Rift (Lucy/Dinknesh, Ardi), and Stone Age cultures.',
        topics: [
          { number: 1, title: 'The Cradle of Humankind: Ethiopian Discoveries', description: 'Australopithecus afarensis and Oldowan/Acheulean tool industries.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'HIST-SOC',
    gradeLevel: 12,
    stream: StreamType.SOCIAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_12/Social_Science/G12-History-STB-2023-web.pdf',
    units: [
      {
        number: 1,
        title: 'State Formation & Resistance to Colonialism',
        description: 'Emperor Tewodros II, Yohannes IV, Menelik II, the Treaty of Wuchale, and the Battle of Adwa.',
        topics: [
          { number: 1, title: 'The Battle of Adwa & Anti-Colonial Victory', description: 'Strategic military mobilization, diplomatic maneuvers, and global anti-colonial significance.' },
        ],
      },
      {
        number: 2,
        title: 'The Italian Occupation and Patriotic Resistance (1936–1941)',
        description: 'Fascist invasion, the League of Nations failure, patriotic guerrilla struggle (Arbegnoch), and liberation.',
        topics: [
          { number: 1, title: 'The Patriotic Resistance Movement', description: 'Underground networks, Black Lion movement, and the victory of May 5, 1941.' },
        ],
      },
      {
        number: 3,
        title: 'The 1974 Ethiopian Popular Revolution and the Derg',
        description: 'Social protests of 1974, deposition of Haile Selassie, land reform, the Red Terror, and the Ethio-Somali war.',
        topics: [
          { number: 1, title: 'The February 1974 Popular Revolution', description: 'Taxi strikes, military mutinies, student movements, and establishment of the Derg.' },
          { number: 2, title: 'Socialist Reforms and Conflicts of the Derg Era', description: 'Nationalization of rural land, the Red Terror, civil war, and the fall of the Derg in 1991.' },
        ],
      },
    ],
  },

  // =========================================================================
  // GEOGRAPHY: Grades 9, 10, 11, 12
  // =========================================================================
  {
    subjectCode: 'GEO',
    gradeLevel: 9,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_09/geography_nc9_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Geological Structure & Physical Relief of Ethiopia',
        description: 'Tectonic history, formation of the Ethiopian Rift Valley, highlands, and lowlands.',
        topics: [
          { number: 1, title: 'Geological Eras and Rock Formations', description: 'Precambrian basement complex, Mesozoic sediments, and Tertiary volcanic traps.' },
          { number: 2, title: 'The Great East African Rift Valley in Ethiopia', description: 'Afar Triangle, Main Ethiopian Rift, volcanic landforms, and lake basins.' },
        ],
      },
      {
        number: 2,
        title: 'Drainage Systems & Water Resources of Ethiopia',
        description: 'River systems (Abay, Awash, Omo, Wabe Shebelle), catchments, and lakes.',
        topics: [
          { number: 1, title: 'Major River Basins of Ethiopia', description: 'Western, south-eastern, and inland drainage basins.' },
          { number: 2, title: 'Lakes of Ethiopia and Economic Value', description: 'Crater lakes, rift valley lakes, and hydro-electric/irrigation potential.' },
        ],
      },
      {
        number: 3,
        title: 'Climate Zones and Weather of Ethiopia',
        description: 'Traditional agro-climatic zones (Bereha, Kolla, Woina Dega, Dega, Wurch) and rainfall factors.',
        topics: [
          { number: 1, title: 'Factors Influencing Ethiopian Climate', description: 'Altitude, latitude, ITCZ migration, and seasonal wind systems.' },
          { number: 2, title: 'Agro-Ecological Zones of Ethiopia', description: 'Characteristics, temperature ranges, and crop suitability across zones.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'GEO',
    gradeLevel: 10,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_10/geography_nc10_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Population Geography of Ethiopia',
        description: 'Population size, growth rate, age-sex structure, density distribution, and urbanization.',
        topics: [
          { number: 1, title: 'Population Growth and Spatial Distribution', description: 'Highland concentration, dependency ratio, and population pyramids.' },
        ],
      },
      {
        number: 2,
        title: 'Economic Activities in Ethiopia',
        description: 'Subsistence agriculture, cash crops, pastoralism, manufacturing industries, and transport networks.',
        topics: [
          { number: 1, title: 'Agricultural Systems of Ethiopia', description: 'Seed-farming, enset-planting complex, pastoral nomadic economy, and agro-industries.' },
        ],
      },
      {
        number: 3,
        title: 'Environmental Challenges and Conservation in Ethiopia',
        description: 'Soil erosion, deforestation, desertification, drought hazards, and environmental management.',
        topics: [
          { number: 1, title: 'Soil Conservation and Afforestation Strategies', description: 'Terracing, watershed management, and the Green Legacy Initiative.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'GEO-SOC',
    gradeLevel: 11,
    stream: StreamType.SOCIAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_11/Social_Science/G11-Geography-STB-2023-web.pdf',
    units: [
      {
        number: 1,
        title: 'The Science of Geography and Map-Reading Skills',
        description: 'Topographic map interpretation, contour analysis, gradient calculations, and scale conversions.',
        topics: [
          { number: 1, title: 'Contour Analysis and Relief Representation', description: 'Drawing cross-sections, intervisibility, and slope percent calculations.' },
        ],
      },
      {
        number: 2,
        title: 'The Physical Environment of the Earth',
        description: 'Plate tectonics, volcanism, atmospheric circulation, ocean currents, and global pressure belts.',
        topics: [
          { number: 1, title: 'Global Tectonic and Atmospheric Systems', description: 'Convergences, divergences, Coriolis effect, and planetary wind systems.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'GEO-SOC',
    gradeLevel: 12,
    stream: StreamType.SOCIAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_12/Social_Science/G12-Geography-STB-2023-web.pdf',
    units: [
      {
        number: 1,
        title: 'Geographic Information Systems (GIS) and Remote Sensing',
        description: 'Spatial data, raster vs vector formats, satellite imagery interpretation, and GPS applications.',
        topics: [
          { number: 1, title: 'Fundamentals of GIS and Remote Sensing', description: 'Data layers, spatial querying, land-use mapping, and environmental monitoring.' },
        ],
      },
      {
        number: 2,
        title: 'Drainage Systems & Water Resources of Ethiopia',
        description: 'Major river basins (Abay, Awash, Omo-Gibe, Baro), transboundary hydrology, and dam projects.',
        topics: [
          { number: 1, title: 'Drainage Basins & Transboundary Hydrology', description: 'The Mediterranean, Indian Ocean, and Inland drainage systems.' },
          { number: 2, title: 'The Grand Ethiopian Renaissance Dam (GERD)', description: 'Hydro-electric engineering, Nile basin geopolitics, and regional energy export.' },
        ],
      },
      {
        number: 3,
        title: 'Contemporary Economic Development in Ethiopia',
        description: 'Industrial parks, renewable energy initiatives, foreign trade balance, and regional integration.',
        topics: [
          { number: 1, title: 'Industrialization and Export Trade Dynamics', description: 'Import-substitution, coffee exports, AfCFTA, and regional integration.' },
        ],
      },
    ],
  },

  // =========================================================================
  // ECONOMICS: Grades 9, 10, 11, 12
  // =========================================================================
  {
    subjectCode: 'ECON',
    gradeLevel: 9,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_09/economics_nc9_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Introduction to Economics, Scarcity, and Choice',
        description: 'Fundamental economic problem: scarcity, choice, opportunity cost, and production possibilities curve.',
        topics: [
          { number: 1, title: 'Scarcity and Opportunity Cost', description: 'Factors of production and the Production Possibility Frontier (PPF).' },
        ],
      },
      {
        number: 2,
        title: 'Basic Concepts of Microeconomics',
        description: 'Laws of demand and supply, market equilibrium price, and elasticity of demand.',
        topics: [
          { number: 1, title: 'The Law of Demand and Demand Determinants', description: 'Demand schedules, curve shifts, income effect, and substitution effect.' },
          { number: 2, title: 'Market Equilibrium: Supply & Demand', description: 'Equilibrium price, market shortages, and surpluses.' },
        ],
      },
      {
        number: 3,
        title: 'Theory of Consumer Behavior',
        description: 'Cardinal and ordinal utility approaches, law of diminishing marginal utility, and consumer equilibrium.',
        topics: [
          { number: 1, title: 'Cardinal Utility and Marginal Utility', description: 'Total utility, marginal utility, and the equi-marginal principle.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'ECON',
    gradeLevel: 10,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_10/economics_nc10_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Theory of Production and Costs',
        description: 'Short-run and long-run production, law of diminishing returns, fixed/variable costs, and economies of scale.',
        topics: [
          { number: 1, title: 'Short-Run Production and Cost Curves', description: 'Total, average, and marginal product and cost relationships.' },
        ],
      },
      {
        number: 2,
        title: 'Market Structures and Competition',
        description: 'Perfect competition, monopoly, monopolistic competition, and oligopoly.',
        topics: [
          { number: 1, title: 'Perfect Competition vs Pure Monopoly', description: 'Price taker vs price maker, barriers to entry, and deadweight loss.' },
        ],
      },
      {
        number: 3,
        title: 'Macroeconomic Principles and Economic Development',
        description: 'Inflation, unemployment, economic growth indicators, and poverty reduction strategies.',
        topics: [
          { number: 1, title: 'Macroeconomic Indicators: Inflation and Unemployment', description: 'Consumer Price Index (CPI), types of inflation, and types of unemployment.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'ECON-SOC',
    gradeLevel: 11,
    stream: StreamType.SOCIAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_11/Social_Science/G11-Economics-STB-2023-web.pdf',
    units: [
      {
        number: 1,
        title: 'Elasticity of Demand and Supply',
        description: 'Price elasticity of demand (PED), income elasticity (YED), and cross-price elasticity (XED).',
        topics: [
          { number: 1, title: 'Elasticity Calculations and Revenue Impact', description: 'Point elasticity, arc elasticity, and total revenue test.' },
        ],
      },
      {
        number: 2,
        title: 'Theory of the Firm and Profit Maximization',
        description: 'Marginal revenue equals marginal cost (MR = MC) rule across competitive and imperfect markets.',
        topics: [
          { number: 1, title: 'Profit Maximization Conditions', description: 'Short-run shutdown point and long-run break-even point of the firm.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'ECON-SOC',
    gradeLevel: 12,
    stream: StreamType.SOCIAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_12/Social_Science/grade 12-economics_fetena_net_7ff1.pdf',
    units: [
      {
        number: 1,
        title: 'National Income Accounting & Macroeconomics',
        description: 'Gross Domestic Product (GDP), Gross National Product (GNP), expenditure, income, and output approaches.',
        topics: [
          { number: 1, title: 'Gross Domestic Product & National Output Measures', description: 'Nominal vs Real GDP, GDP deflator, and circular flow of macroeconomic income.' },
          { number: 2, title: 'Measuring National Income and Welfare Limits', description: 'Expenditure approach (C + I + G + NX), personal disposable income, and HDI.' },
        ],
      },
      {
        number: 2,
        title: 'Macroeconomic Equilibrium: Aggregate Demand and Supply',
        description: 'Classical vs Keynesian views, AD curve shifts, AS curve in short and long run, and macroeconomic gaps.',
        topics: [
          { number: 1, title: 'Aggregate Demand and Supply Dynamics', description: 'Inflationary gaps, recessionary gaps, and fiscal stabilization policies.' },
        ],
      },
      {
        number: 3,
        title: 'Fiscal Policy, Monetary Policy, and Public Finance',
        description: 'Government taxation, budget deficits, central bank open-market operations, reserve requirements, and money supply.',
        topics: [
          { number: 1, title: 'Instruments of Fiscal and Monetary Policy', description: 'Automatic stabilizers, money multipliers, and fighting stagflation.' },
        ],
      },
      {
        number: 4,
        title: 'International Trade and Economic Development in Ethiopia',
        description: 'Comparative advantage, tariffs, foreign exchange rates, debt sustainability, and homegrown economic reform.',
        topics: [
          { number: 1, title: 'Trade Balances and Ethiopian Economic Policies', description: 'Exchange rate regimes, balance of payments (BOP), and agricultural export promotion.' },
        ],
      },
    ],
  },

  // =========================================================================
  // ENGLISH: Grades 9, 10, 11, 12
  // =========================================================================
  {
    subjectCode: 'ENG',
    gradeLevel: 9,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_09/english_nc9_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Learning and Study Skills',
        description: 'Reading strategies (skimming, scanning), dictionary use, and note-taking methods.',
        topics: [
          { number: 1, title: 'Active Reading and Information Extraction', description: 'Locating main ideas, supporting details, and context clues.' },
        ],
      },
      {
        number: 2,
        title: 'English Grammar in Context',
        description: 'Tense sequences, auxiliary verbs, active and passive transformations.',
        topics: [
          { number: 1, title: 'Tense Aspects & Subject-Verb Agreement', description: 'Present perfect vs simple past, singular/plural agreement with indefinite pronouns.' },
          { number: 2, title: 'Active and Passive Voice Constructions', description: 'Forming passive voice across various verb tenses in formal writing.' },
        ],
      },
      {
        number: 3,
        title: 'Communication and Writing Skills',
        description: 'Paragraph construction, topic sentences, transitional markers, and informal letters.',
        topics: [
          { number: 1, title: 'Cohesion and Paragraph Development', description: 'Unity, coherence, transitional conjunctions, and descriptive writing.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'ENG',
    gradeLevel: 10,
    stream: StreamType.GENERAL,
    pdfRelativePath: 'content_sources/textbooks/Grade_10/english_nc10_Compressed.pdf',
    units: [
      {
        number: 1,
        title: 'Education, Careers, and Future Plans',
        description: 'Expressing future intentions, modal verbs of obligation/permission, and job interview vocabulary.',
        topics: [
          { number: 1, title: 'Modals and Future Projections', description: 'Will, going to, must, should, ought to in professional contexts.' },
        ],
      },
      {
        number: 2,
        title: 'Science, Technology, and Critical Thinking',
        description: 'Cause and effect connectors, scientific vocabulary, and expository essay reading.',
        topics: [
          { number: 1, title: 'Cause, Effect, and Logical Connectors', description: 'Therefore, as a result, consequently, whereas, and argumentative structures.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'ENG-NAT',
    gradeLevel: 11,
    stream: StreamType.NATURAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_11/Natural_Science/G11-English-STB-2023-web.pdf',
    units: [
      {
        number: 1,
        title: 'Academic Reading and Text Synthesis',
        description: 'Critical analysis of academic articles, summarizing, and paraphrasing.',
        topics: [
          { number: 1, title: 'Critical Evaluation and Synthesizing Sources', description: 'Identifying bias, inferences, and writing concise abstracts.' },
        ],
      },
      {
        number: 2,
        title: 'Advanced Syntax and Complex Sentences',
        description: 'Relative clauses (defining/non-defining), participial phrases, and appositives.',
        topics: [
          { number: 1, title: 'Relative Clauses and Reduced Participles', description: 'Using who, whom, which, whose, that, and participial modifiers.' },
        ],
      },
    ],
  },
  {
    subjectCode: 'ENG-NAT',
    gradeLevel: 12,
    stream: StreamType.NATURAL_SCIENCE,
    pdfRelativePath: 'content_sources/textbooks/Grade_12/Natural_Science/G12-English-STB-2023-web.pdf',
    units: [
      {
        number: 1,
        title: 'Advanced Syntax & Conditionals',
        description: 'Conditional clauses (Type 1, 2, 3), inverted conditionals, and academic discourse markers.',
        topics: [
          { number: 1, title: 'Conditional Sentences (Types II & III)', description: 'Unreal present and hypothetical past situations.' },
          { number: 2, title: 'Inverted Conditionals and Subjunctive Mood', description: 'Had he known, were they to act, should you need, and formal academic syntax.' },
        ],
      },
      {
        number: 2,
        title: 'University Entrance Exam (EUEE) Language Mastery',
        description: 'High-frequency academic vocabulary, idioms, reading comprehension under timed constraints.',
        topics: [
          { number: 1, title: 'Vocabulary and Context Clues in EUEE Tests', description: 'Collocations, phrasal verbs, prefixes, and reading passage strategies.' },
        ],
      },
    ],
  },
];

async function ingestFullTextbookSyllabus() {
  console.log('📖 Starting Full Ethiopian Secondary Textbook Syllabus Ingestion...');
  console.log('===================================================================');

  let totalChaptersCreatedOrUpdated = 0;
  let totalTopicsCreatedOrUpdated = 0;

  for (const item of SYLLABUS_REGISTRY) {
    // 1. Locate Subject in database
    const subject = await prisma.subject.findFirst({
      where: {
        code: item.subjectCode,
        grade: { level: item.gradeLevel },
      },
      include: {
        grade: true,
      },
    });

    if (!subject) {
      console.warn(`⚠️ Subject code '${item.subjectCode}' for Grade ${item.gradeLevel} not found in database. Skipping.`);
      continue;
    }

    console.log(`\n📚 Ingesting syllabus for ${subject.name} (Grade ${subject.grade.level} - ${item.stream})...`);
    console.log(`   Source PDF: ${item.pdfRelativePath || 'Standard Curriculum'}`);

    for (const unit of item.units) {
      // 2. Upsert Chapter
      let chapter = await prisma.chapter.findFirst({
        where: {
          subjectId: subject.id,
          number: unit.number,
        },
      });

      if (!chapter) {
        chapter = await prisma.chapter.create({
          data: {
            subjectId: subject.id,
            number: unit.number,
            title: unit.title,
            description: unit.description,
          },
        });
        totalChaptersCreatedOrUpdated++;
      } else {
        // Update title/description if improved
        chapter = await prisma.chapter.update({
          where: { id: chapter.id },
          data: {
            title: unit.title,
            description: unit.description,
          },
        });
        totalChaptersCreatedOrUpdated++;
      }

      // 3. Upsert Topics under Chapter
      for (const t of unit.topics) {
        let topic = await prisma.topic.findFirst({
          where: {
            chapterId: chapter.id,
            number: t.number,
          },
        });

        if (!topic) {
          await prisma.topic.create({
            data: {
              chapterId: chapter.id,
              number: t.number,
              title: t.title,
              description: t.description,
              learningObjectives: t.learningObjectives || [`Master fundamentals of ${t.title}`],
            },
          });
          totalTopicsCreatedOrUpdated++;
        } else {
          await prisma.topic.update({
            where: { id: topic.id },
            data: {
              title: t.title,
              description: t.description,
              ...(t.learningObjectives ? { learningObjectives: t.learningObjectives } : {}),
            },
          });
          totalTopicsCreatedOrUpdated++;
        }
      }
    }
  }

  console.log('\n===================================================================');
  console.log(`🎉 Full Textbook Syllabus Ingestion Completed Successfully!`);
  console.log(`Total Chapters Processed: ${totalChaptersCreatedOrUpdated}`);
  console.log(`Total Topics Processed:   ${totalTopicsCreatedOrUpdated}`);
  console.log('All subjects across Grades 9, 10, 11, and 12 now have full official syllabus trees!');
}

ingestFullTextbookSyllabus()
  .catch((e) => {
    console.error('❌ Error during syllabus ingestion:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
