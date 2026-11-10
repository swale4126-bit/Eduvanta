// Eduvanta Comprehensive Offline Curriculum Dataset
// Auto-generated from PostgreSQL Seed & Ethiopian Ministry of Education Syllabus
// Ensures 100% functionality offline without network errors

import { BackendSubjectDetails, BackendChapterDetails, BackendLessonDetails, BackendSubject } from '../services/api/curriculumApi';

export interface OfflineSubjectItem {
  id: string;
  gradeLevel: number;
  gradeName: string;
  name: string;
  code: string;
  stream: 'GENERAL' | 'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE';
  icon: string;
  colorHex: string;
  chapterCount: number;
  chapters: Array<{
    id: string;
    number: number;
    title: string;
    description: string | null;
    topics: Array<{
      id: string;
      number: number;
      title: string;
      description: string | null;
      lessonsCount: number;
      questionsCount: number;
      lessons: Array<{
        id: string;
        title: string;
        durationMin: number;
        status: string;
        orderIndex: number;
      }>;
    }>;
  }>;
}

export const OFFLINE_CURRICULUM: OfflineSubjectItem[] = [
  {
    "id": "ddfe5dca-5de5-4096-b7d7-244ea903d789",
    "gradeLevel": 9,
    "gradeName": "Grade 9",
    "name": "English",
    "code": "ENG",
    "stream": "GENERAL",
    "icon": "📖",
    "colorHex": "#06B6D4",
    "chapterCount": 3,
    "chapters": [
      {
        "id": "0d6cce7a-7116-4253-8383-86aff3d7aa43",
        "number": 1,
        "title": "Learning and Study Skills",
        "description": "Reading strategies (skimming, scanning), dictionary use, and note-taking methods.",
        "topics": [
          {
            "id": "a29b11c5-bb7d-4676-84ea-0c20289c51fb",
            "number": 1,
            "title": "Active Reading and Information Extraction",
            "description": "Locating main ideas, supporting details, and context clues.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-a29b11c5-bb7d-4676-84ea-0c20289c51fb",
                "title": "Lesson: Active Reading and Information Extraction",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "5ec7d977-7a83-42d4-90ca-3fd721a3c223",
        "number": 2,
        "title": "English Grammar in Context",
        "description": "Tense sequences, auxiliary verbs, active and passive transformations.",
        "topics": [
          {
            "id": "0d8e7854-d066-4a0a-85d4-6699a071b74f",
            "number": 1,
            "title": "Tense Aspects & Subject-Verb Agreement",
            "description": "Present perfect vs simple past, singular/plural agreement with indefinite pronouns.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-0d8e7854-d066-4a0a-85d4-6699a071b74f",
                "title": "Lesson: Tense Aspects & Subject-Verb Agreement",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "5fc17689-ff90-480e-b209-0697b6988bd8",
            "number": 2,
            "title": "Active and Passive Voice Constructions",
            "description": "Forming passive voice across various verb tenses in formal writing.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-5fc17689-ff90-480e-b209-0697b6988bd8",
                "title": "Lesson: Active and Passive Voice Constructions",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "e965d538-6212-48f5-bfaa-1d6650a80870",
        "number": 3,
        "title": "Communication and Writing Skills",
        "description": "Paragraph construction, topic sentences, transitional markers, and informal letters.",
        "topics": [
          {
            "id": "ae961851-8d51-4116-bbef-233d8b46a446",
            "number": 1,
            "title": "Cohesion and Paragraph Development",
            "description": "Unity, coherence, transitional conjunctions, and descriptive writing.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-ae961851-8d51-4116-bbef-233d8b46a446",
                "title": "Lesson: Cohesion and Paragraph Development",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "f3478273-fb00-4129-9ef6-e02b5ff94d4d",
    "gradeLevel": 9,
    "gradeName": "Grade 9",
    "name": "Mathematics",
    "code": "MATH",
    "stream": "GENERAL",
    "icon": "📐",
    "colorHex": "#F97316",
    "chapterCount": 5,
    "chapters": [
      {
        "id": "1898fbea-051b-4b4e-8c73-c708a137fa83",
        "number": 1,
        "title": "The Number System",
        "description": "Real numbers, rational and irrational numbers, intervals, and absolute value.",
        "topics": [
          {
            "id": "de801472-69f8-4292-984b-0ef83a3643cf",
            "number": 1,
            "title": "Sets of Numbers and Intervals",
            "description": "Natural numbers, integers, rationals, irrationals, and interval notation.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-de801472-69f8-4292-984b-0ef83a3643cf",
                "title": "Lesson: Sets of Numbers and Intervals",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "66cd4126-c171-4fa4-ae96-566e6e9866ee",
        "number": 2,
        "title": "Equations and Inequalities",
        "description": "Linear equations, systems of linear equations, and introductory quadratic factoring.",
        "topics": [
          {
            "id": "4ecee2f7-e068-4091-9c04-f134e0c5a624",
            "number": 1,
            "title": "Linear Equations and Inequalities in One Variable",
            "description": "Solving linear equations and graphing solution sets on number lines.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-4ecee2f7-e068-4091-9c04-f134e0c5a624",
                "title": "Lesson: Linear Equations and Inequalities in One Variable",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "9ddeaaf4-bd4b-4194-939b-a841b424c34c",
            "number": 2,
            "title": "Quadratic Equations by Factoring",
            "description": "Factoring monic and non-monic quadratics and zero-product principle.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-9ddeaaf4-bd4b-4194-939b-a841b424c34c",
                "title": "Lesson: Quadratic Equations by Factoring",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "c83902fb-f7bf-424a-b581-2f21c616d930",
        "number": 3,
        "title": "Linear Functions and Coordinate Geometry",
        "description": "Cartesian plane, slope of lines, equation of a line (y = mx + b), and distance formula.",
        "topics": [
          {
            "id": "a19d3165-4002-4a2d-8c1a-aec0ee76c89e",
            "number": 1,
            "title": "Distance, Midpoint, and Slope",
            "description": "Slope-intercept form, parallel and perpendicular line criteria.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-a19d3165-4002-4a2d-8c1a-aec0ee76c89e",
                "title": "Lesson: Distance, Midpoint, and Slope",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "3289c7d5-2794-4670-9bda-67dbe0a1bf8f",
        "number": 4,
        "title": "Geometry of Plane Figures",
        "description": "Congruence and similarity of triangles, Pythagoras theorem, and geometric proofs.",
        "topics": [
          {
            "id": "55bfab55-7d96-4889-b0ef-3c6c05525033",
            "number": 1,
            "title": "Triangle Congruence and Similarity",
            "description": "SAS, SSS, ASA postulates and proportional sides in similar figures.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-55bfab55-7d96-4889-b0ef-3c6c05525033",
                "title": "Lesson: Triangle Congruence and Similarity",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "36f60b1e-63e0-4359-a0b0-2cb86de50953",
        "number": 5,
        "title": "Measurement and Geometric Solids",
        "description": "Surface areas and volumes of prisms, cylinders, pyramids, cones, and spheres.",
        "topics": [
          {
            "id": "b6589f02-3534-4fab-b26d-51b699cf5b87",
            "number": 1,
            "title": "Surface Area and Volume Calculations",
            "description": "Formulas for composite 3D geometric solids.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-b6589f02-3534-4fab-b26d-51b699cf5b87",
                "title": "Lesson: Surface Area and Volume Calculations",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "ebe4f539-c92d-459a-8528-1e4ca16c304e",
    "gradeLevel": 9,
    "gradeName": "Grade 9",
    "name": "Physics",
    "code": "PHY",
    "stream": "GENERAL",
    "icon": "⚡",
    "colorHex": "#6366F1",
    "chapterCount": 8,
    "chapters": [
      {
        "id": "98426d34-4a31-4533-acde-8266b09bb257",
        "number": 1,
        "title": "Physics and Human Society",
        "description": "Role of physics in everyday life, societal development, and interdisciplinary connections.",
        "topics": [
          {
            "id": "b467b42d-fb29-4067-ae09-89736dac4d3a",
            "number": 1,
            "title": "Physics and Other Sciences",
            "description": "Interdisciplinary links with chemistry, biology, and technology.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-b467b42d-fb29-4067-ae09-89736dac4d3a",
                "title": "Lesson: Physics and Other Sciences",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "39b0f8bc-cbc1-472f-8d0d-0dd564c69518",
            "number": 2,
            "title": "Physical Quantities and SI Units",
            "description": "Base and derived units, prefixes, and dimensional analysis.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-39b0f8bc-cbc1-472f-8d0d-0dd564c69518",
                "title": "Lesson: Physical Quantities and SI Units",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "3c336ad2-e285-405e-88b5-e0399f9224a7",
        "number": 2,
        "title": "Physical Quantities and Measurement",
        "description": "Scientific measurements, measurement tools, errors, uncertainties, and vector quantities.",
        "topics": [
          {
            "id": "bef56de3-7d7f-48dc-b35c-798b375d8d5e",
            "number": 1,
            "title": "Errors and Uncertainty in Measurement",
            "description": "Systematic and random measurement errors.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-bef56de3-7d7f-48dc-b35c-798b375d8d5e",
                "title": "Lesson: Errors and Uncertainty in Measurement",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "27f0c9f3-daf8-43dd-8543-bf428f1bb6e7",
            "number": 2,
            "title": "Vectors and Scalars",
            "description": "Distinction between scalar and vector quantities with graphical addition.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-27f0c9f3-daf8-43dd-8543-bf428f1bb6e7",
                "title": "Lesson: Vectors and Scalars",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "65089636-dafe-4b5a-ab00-d0c099a697de",
        "number": 3,
        "title": "Motion in a Straight Line",
        "description": "Kinematics: Position, displacement, velocity, uniform acceleration, and equations of motion.",
        "topics": [
          {
            "id": "33fcd6c1-168e-49c7-ab35-20f4b9ca6eea",
            "number": 1,
            "title": "Position, Distance, and Displacement",
            "description": "Reference frames and 1D vector displacements.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-33fcd6c1-168e-49c7-ab35-20f4b9ca6eea",
                "title": "Lesson: Position, Distance, and Displacement",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "dd97a63e-55c4-442c-bf04-a9570777f9fd",
            "number": 2,
            "title": "Speed and Velocity",
            "description": "Average speed, instantaneous velocity, and motion graphs.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-dd97a63e-55c4-442c-bf04-a9570777f9fd",
                "title": "Lesson: Speed and Velocity",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "20a0e256-931e-4e33-b9fc-58c327b74b7b",
            "number": 3,
            "title": "Uniform Acceleration",
            "description": "Equations of uniformly accelerated motion and free fall.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-20a0e256-931e-4e33-b9fc-58c327b74b7b",
                "title": "Lesson: Uniform Acceleration",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "34a21430-850d-4d4b-9771-bfdfaee049f1",
        "number": 4,
        "title": "Force, Work, Energy, and Power",
        "description": "Newton’s laws of motion, work-energy theorem, and conservation of mechanical energy.",
        "topics": [
          {
            "id": "23a43a3c-c7be-431a-b8c5-51aa74445aa4",
            "number": 1,
            "title": "Forces and Newton’s Laws",
            "description": "Inertia, F = ma, action-reaction pairs, and friction.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-23a43a3c-c7be-431a-b8c5-51aa74445aa4",
                "title": "Lesson: Forces and Newton’s Laws",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "df10d93c-df89-47a4-a881-46dc914a4c96",
            "number": 2,
            "title": "Work, Mechanical Energy, and Power",
            "description": "Kinetic and potential energy and work-energy equivalence.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-df10d93c-df89-47a4-a881-46dc914a4c96",
                "title": "Lesson: Work, Mechanical Energy, and Power",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "1711cdce-f4b1-402a-92a6-3ef6efd2a4f3",
        "number": 5,
        "title": "Simple Machines",
        "description": "Mechanical advantage, velocity ratio, efficiency of levers, pulleys, and inclined planes.",
        "topics": [
          {
            "id": "19cc9d58-d1dc-4d04-8e51-51e8ff6e2b10",
            "number": 1,
            "title": "Principles of Simple Machines",
            "description": "Mechanical advantage (MA) and velocity ratio (VR).",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-19cc9d58-d1dc-4d04-8e51-51e8ff6e2b10",
                "title": "Lesson: Principles of Simple Machines",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "43552db5-3d28-4aa6-999f-2acd60df16cf",
            "number": 2,
            "title": "Types of Machines and Efficiency",
            "description": "Levers, pulleys, inclined planes, and energy losses.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-43552db5-3d28-4aa6-999f-2acd60df16cf",
                "title": "Lesson: Types of Machines and Efficiency",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "39d914f5-7853-4853-b4d1-c291846f8320",
        "number": 6,
        "title": "Temperature and Heat",
        "description": "Thermal expansion, thermometers, heat transfer mechanisms, and specific heat capacity.",
        "topics": [
          {
            "id": "4e910bb8-3266-44d8-b769-8484032d139e",
            "number": 1,
            "title": "Temperature and Thermal Expansion",
            "description": "Thermal equilibrium and temperature scales.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-4e910bb8-3266-44d8-b769-8484032d139e",
                "title": "Lesson: Temperature and Thermal Expansion",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "d5046d54-278c-46ef-8de5-308a736cf0d3",
            "number": 2,
            "title": "Heat Transfer and Calorimetry",
            "description": "Conduction, convection, radiation, and calorimetry equations.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-d5046d54-278c-46ef-8de5-308a736cf0d3",
                "title": "Lesson: Heat Transfer and Calorimetry",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "8f4e99a7-a36f-4e10-9098-62098fd3d23b",
        "number": 7,
        "title": "Oscillations and Waves",
        "description": "Simple harmonic motion, mechanical waves, wave speed, sound characteristics, and resonance.",
        "topics": [
          {
            "id": "a65e5868-806e-4ead-887a-0fb1b2d4b56e",
            "number": 1,
            "title": "Simple Harmonic Motion",
            "description": "Period, frequency, and amplitude of oscillating systems.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-a65e5868-806e-4ead-887a-0fb1b2d4b56e",
                "title": "Lesson: Simple Harmonic Motion",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "958923d8-69e6-48b3-8113-df782671212a",
            "number": 2,
            "title": "Wave Properties and Sound",
            "description": "Transverse and longitudinal waves, speed of sound, and echo.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-958923d8-69e6-48b3-8113-df782671212a",
                "title": "Lesson: Wave Properties and Sound",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "720c7ac6-0f8d-406e-89e3-93aa0b4ca963",
        "number": 8,
        "title": "Magnetism and Static Electricity",
        "description": "Magnetic poles, magnetic fields of Earth, electrostatics, Coulomb’s law, and electric charging.",
        "topics": [
          {
            "id": "58f0dacd-5eb9-4cdf-aee6-866357af360a",
            "number": 1,
            "title": "Magnets and Magnetic Fields",
            "description": "Permanent magnets, field lines, and Earth’s geomagnetism.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-58f0dacd-5eb9-4cdf-aee6-866357af360a",
                "title": "Lesson: Magnets and Magnetic Fields",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "ce9e6d5d-80f1-4ca3-b215-45c7ae3f5f0c",
            "number": 2,
            "title": "Electrostatics and Charge Interaction",
            "description": "Electric charging by friction, induction, and Coulomb’s law.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-ce9e6d5d-80f1-4ca3-b215-45c7ae3f5f0c",
                "title": "Lesson: Electrostatics and Charge Interaction",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "06c3b014-27a5-4ca3-909d-c500d8d16af8",
    "gradeLevel": 9,
    "gradeName": "Grade 9",
    "name": "Chemistry",
    "code": "CHEM",
    "stream": "GENERAL",
    "icon": "⚗️",
    "colorHex": "#EC4899",
    "chapterCount": 5,
    "chapters": [
      {
        "id": "4f3e5fdb-1989-4fec-a0bd-27893042515c",
        "number": 1,
        "title": "Chemistry and Its Importance",
        "description": "Definition, branches of chemistry, laboratory safety, and scientific investigation.",
        "topics": [
          {
            "id": "cece9db5-6748-4769-ac21-389a89399231",
            "number": 1,
            "title": "Scope of Chemistry and Laboratory Safety",
            "description": "Laboratory rules, apparatus, hazard symbols, and scientific method.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-cece9db5-6748-4769-ac21-389a89399231",
                "title": "Lesson: Scope of Chemistry and Laboratory Safety",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "9626612a-4a42-4659-9d17-321555bd9ec1",
        "number": 2,
        "title": "Structure of the Atom",
        "description": "Subatomic particles, atomic models (Thomson, Rutherford, Bohr), and electronic configuration.",
        "topics": [
          {
            "id": "b5ceab06-1aa3-41f6-b9d6-403d8a1f7fed",
            "number": 1,
            "title": "Atomic Theory and Subatomic Particles",
            "description": "Protons, neutrons, electrons, atomic number, and mass number.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-b5ceab06-1aa3-41f6-b9d6-403d8a1f7fed",
                "title": "Lesson: Atomic Theory and Subatomic Particles",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "1227c05d-d0a8-4b6d-aed0-948582318bcb",
            "number": 2,
            "title": "Electronic Configuration and Energy Levels",
            "description": "Bohr energy levels, valence electrons, and octet rule.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-1227c05d-d0a8-4b6d-aed0-948582318bcb",
                "title": "Lesson: Electronic Configuration and Energy Levels",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "c88da699-49bc-4fc9-81f6-d8dccf1968ef",
        "number": 3,
        "title": "Periodic Classification of the Elements",
        "description": "Mendeleev and modern periodic table, periodic trends (atomic radius, electronegativity).",
        "topics": [
          {
            "id": "592ef24d-b2a5-4384-98d7-17d8d28a8c59",
            "number": 1,
            "title": "The Modern Periodic Table",
            "description": "Periods, groups, alkali metals, halogens, noble gases, and transition elements.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-592ef24d-b2a5-4384-98d7-17d8d28a8c59",
                "title": "Lesson: The Modern Periodic Table",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "97dfaadf-7349-45e5-8bdf-6bae7bf3596c",
            "number": 2,
            "title": "Periodic Trends in Properties",
            "description": "Ionization energy, electron affinity, electronegativity, and metallic character.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-97dfaadf-7349-45e5-8bdf-6bae7bf3596c",
                "title": "Lesson: Periodic Trends in Properties",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "6a14b83a-a481-4575-8187-945cb931a556",
        "number": 4,
        "title": "Chemical Bonding & Molecular Structure",
        "description": "Ionic, covalent, and metallic bonds, Lewis structures, and octet rule.",
        "topics": [
          {
            "id": "7998ae70-6d72-4845-9ccd-a1fad6a17661",
            "number": 1,
            "title": "Covalent and Ionic Bonding",
            "description": "Electron sharing vs electron transfer in molecule formation.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-7998ae70-6d72-4845-9ccd-a1fad6a17661",
                "title": "Lesson: Covalent and Ionic Bonding",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "386b5799-1d56-495f-975c-4701af1c06c7",
            "number": 2,
            "title": "Metallic Bonding and Intermolecular Forces",
            "description": "Sea of electrons model and properties of metals.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-386b5799-1d56-495f-975c-4701af1c06c7",
                "title": "Lesson: Metallic Bonding and Intermolecular Forces",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "73b0f027-dc17-45cf-9b38-f5052bcb26db",
        "number": 5,
        "title": "Physical States of Matter",
        "description": "Kinetic molecular theory, gas laws (Boyle, Charles), liquids, and crystalline solids.",
        "topics": [
          {
            "id": "0b3af923-53fe-447f-90e1-ee1dd7cc7e08",
            "number": 1,
            "title": "The Gas Laws",
            "description": "Gas behavior, Boyle’s law, Charles’s law, and ideal gas equation PV = nRT.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-0b3af923-53fe-447f-90e1-ee1dd7cc7e08",
                "title": "Lesson: The Gas Laws",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "3810b6d2-0ddf-4bd6-b4a2-1b9f02ed0b65",
    "gradeLevel": 9,
    "gradeName": "Grade 9",
    "name": "Biology",
    "code": "BIO",
    "stream": "GENERAL",
    "icon": "🧬",
    "colorHex": "#10B981",
    "chapterCount": 5,
    "chapters": [
      {
        "id": "b973075d-c1b6-4f8a-873e-2ab2ac4030ea",
        "number": 1,
        "title": "Introduction to Biology & Scientific Methods",
        "description": "Branches of biology, significance, scientific inquiry, and laboratory instruments.",
        "topics": [
          {
            "id": "e7697482-897e-4388-a776-72539006e748",
            "number": 1,
            "title": "The Scientific Method in Biology",
            "description": "Formulating hypotheses, controlled variables, and scientific reporting.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-e7697482-897e-4388-a776-72539006e748",
                "title": "Lesson: The Scientific Method in Biology",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "66e893e6-8b13-40dc-abb0-7ba7ebca8bc5",
        "number": 2,
        "title": "Cell Biology & Cellular Organization",
        "description": "Microscopy, organelle functions, and fundamental differences between prokaryotes and eukaryotes.",
        "topics": [
          {
            "id": "635410a6-cf2b-4ca8-8b2e-54463047f2ff",
            "number": 1,
            "title": "Cell Structure and Organelles",
            "description": "Nucleus, mitochondria, chloroplasts, ribosomes, and cell membranes.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-635410a6-cf2b-4ca8-8b2e-54463047f2ff",
                "title": "Lesson: Cell Structure and Organelles",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "248ce521-1dc9-4a5e-a908-7b08de521189",
            "number": 2,
            "title": "Prokaryotic vs Eukaryotic Cells",
            "description": "Cellular differentiation, cell walls, and plant vs animal cell comparisons.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-248ce521-1dc9-4a5e-a908-7b08de521189",
                "title": "Lesson: Prokaryotic vs Eukaryotic Cells",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "5128d04c-4fb6-4555-87ed-985b798d0dd5",
        "number": 3,
        "title": "Human Biology and Organ Systems",
        "description": "Digestive, circulatory, respiratory, and excretory systems in the human body.",
        "topics": [
          {
            "id": "9fa39ce4-3f1e-491a-a2b0-63625e45e82d",
            "number": 1,
            "title": "Human Digestive and Circulatory Systems",
            "description": "Nutrient absorption, heart anatomy, blood vessels, and systemic circulation.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-9fa39ce4-3f1e-491a-a2b0-63625e45e82d",
                "title": "Lesson: Human Digestive and Circulatory Systems",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "2b628382-0c94-4c3c-81c4-580b768002b2",
            "number": 2,
            "title": "Respiratory and Excretory Organs",
            "description": "Gas exchange in alveoli and nephron filtration in the kidneys.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-2b628382-0c94-4c3c-81c4-580b768002b2",
                "title": "Lesson: Respiratory and Excretory Organs",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "d81b5979-8015-4b25-8bfd-1513e5b34e3a",
        "number": 4,
        "title": "Microorganisms, Diseases, and Immunity",
        "description": "Bacteria, viruses, fungi, protozoa, infectious disease transmission, and immune defenses.",
        "topics": [
          {
            "id": "bf210a3e-2c99-40b4-addb-674af610803f",
            "number": 1,
            "title": "Pathogens and Disease Vectors",
            "description": "Malaria, tuberculosis, HIV/AIDS, and modes of transmission.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-bf210a3e-2c99-40b4-addb-674af610803f",
                "title": "Lesson: Pathogens and Disease Vectors",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "1944f3a4-3270-4c53-badc-4bfa69baa38a",
            "number": 2,
            "title": "The Immune Response and Vaccination",
            "description": "Innate vs adaptive immunity, antibodies, and preventative vaccines.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-1944f3a4-3270-4c53-badc-4bfa69baa38a",
                "title": "Lesson: The Immune Response and Vaccination",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "b1954b9c-5122-4485-a2df-ed40001c847d",
        "number": 5,
        "title": "Ecology, Conservation, and Natural Resources",
        "description": "Biotic and abiotic factors, food chains, energy pyramids, and Ethiopian biodiversity.",
        "topics": [
          {
            "id": "4bb82ded-c872-4a7b-a4a3-5b9a9d51c586",
            "number": 1,
            "title": "Ecosystem Dynamics and Food Webs",
            "description": "Trophic levels, energy flow, and biogeochemical cycles.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-4bb82ded-c872-4a7b-a4a3-5b9a9d51c586",
                "title": "Lesson: Ecosystem Dynamics and Food Webs",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "69c91c93-3f45-4975-b0cb-2c85562f273a",
            "number": 2,
            "title": "Conservation of Ethiopian Endemic Wildlife",
            "description": "Endemic mammals, national parks, and biodiversity hotspots.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-69c91c93-3f45-4975-b0cb-2c85562f273a",
                "title": "Lesson: Conservation of Ethiopian Endemic Wildlife",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "b9bc138e-91c7-4734-ae21-090e57572617",
    "gradeLevel": 9,
    "gradeName": "Grade 9",
    "name": "Geography",
    "code": "GEO",
    "stream": "GENERAL",
    "icon": "🌍",
    "colorHex": "#14B8A6",
    "chapterCount": 3,
    "chapters": [
      {
        "id": "fa89e874-6421-4446-b998-842bcc8d5d4f",
        "number": 1,
        "title": "Geological Structure & Physical Relief of Ethiopia",
        "description": "Tectonic history, formation of the Ethiopian Rift Valley, highlands, and lowlands.",
        "topics": [
          {
            "id": "1d8a13c6-e641-416a-af09-c0bcf5a4d518",
            "number": 1,
            "title": "Geological Eras and Rock Formations",
            "description": "Precambrian basement complex, Mesozoic sediments, and Tertiary volcanic traps.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-1d8a13c6-e641-416a-af09-c0bcf5a4d518",
                "title": "Lesson: Geological Eras and Rock Formations",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "acea8112-61f2-4566-a0d1-d2cb5d6f9214",
            "number": 2,
            "title": "The Great East African Rift Valley in Ethiopia",
            "description": "Afar Triangle, Main Ethiopian Rift, volcanic landforms, and lake basins.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-acea8112-61f2-4566-a0d1-d2cb5d6f9214",
                "title": "Lesson: The Great East African Rift Valley in Ethiopia",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "2f120126-7593-4ccf-9923-c7a6c935d6b5",
        "number": 2,
        "title": "Drainage Systems & Water Resources of Ethiopia",
        "description": "River systems (Abay, Awash, Omo, Wabe Shebelle), catchments, and lakes.",
        "topics": [
          {
            "id": "befec3fe-4781-4c1c-99ff-7b0ade99bfc1",
            "number": 1,
            "title": "Major River Basins of Ethiopia",
            "description": "Western, south-eastern, and inland drainage basins.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-befec3fe-4781-4c1c-99ff-7b0ade99bfc1",
                "title": "Lesson: Major River Basins of Ethiopia",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "170a3266-6e2d-4653-95a9-7dba15e2401e",
            "number": 2,
            "title": "Lakes of Ethiopia and Economic Value",
            "description": "Crater lakes, rift valley lakes, and hydro-electric/irrigation potential.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-170a3266-6e2d-4653-95a9-7dba15e2401e",
                "title": "Lesson: Lakes of Ethiopia and Economic Value",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "61c68be5-671b-452e-bfda-f795024d0b75",
        "number": 3,
        "title": "Climate Zones and Weather of Ethiopia",
        "description": "Traditional agro-climatic zones (Bereha, Kolla, Woina Dega, Dega, Wurch) and rainfall factors.",
        "topics": [
          {
            "id": "35599ff7-4956-4cd1-a4af-313b9be4686b",
            "number": 1,
            "title": "Factors Influencing Ethiopian Climate",
            "description": "Altitude, latitude, ITCZ migration, and seasonal wind systems.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-35599ff7-4956-4cd1-a4af-313b9be4686b",
                "title": "Lesson: Factors Influencing Ethiopian Climate",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "3901c2c4-8a0e-4cef-abb0-d89ad94f0065",
            "number": 2,
            "title": "Agro-Ecological Zones of Ethiopia",
            "description": "Characteristics, temperature ranges, and crop suitability across zones.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-3901c2c4-8a0e-4cef-abb0-d89ad94f0065",
                "title": "Lesson: Agro-Ecological Zones of Ethiopia",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "d445c2d6-60a9-4035-8d95-ff6d24d14e1d",
    "gradeLevel": 9,
    "gradeName": "Grade 9",
    "name": "History",
    "code": "HIST",
    "stream": "GENERAL",
    "icon": "📜",
    "colorHex": "#8B5CF6",
    "chapterCount": 3,
    "chapters": [
      {
        "id": "0a0f15e3-4626-45bb-a0ec-a4b089f0f088",
        "number": 1,
        "title": "Ancient Civilizations of Ethiopia & the Horn",
        "description": "Pre-Aksumite states (Da'amat, Punt), the Aksumite Kingdom, economy, and architecture.",
        "topics": [
          {
            "id": "e4db77a3-b19a-4adf-849f-d3ad3aba6bdb",
            "number": 1,
            "title": "Pre-Aksumite States and Punt",
            "description": "Archaeological evidence of Da'amat, Yeha temple, and early trade.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-e4db77a3-b19a-4adf-849f-d3ad3aba6bdb",
                "title": "Lesson: Pre-Aksumite States and Punt",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "7f423c30-87ab-4874-ba67-a49e41f2554b",
            "number": 2,
            "title": "The Aksumite Empire",
            "description": "Territorial expansion, maritime trade via Adulis, coinage, and monuments.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-7f423c30-87ab-4874-ba67-a49e41f2554b",
                "title": "Lesson: The Aksumite Empire",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "bfb1062f-fc0d-4192-90ba-d56ed4b06483",
        "number": 2,
        "title": "Medieval Ethiopia and the Solomonic Restoration",
        "description": "The Zagwe dynasty, Lalibela rock-hewn churches, and the Solomonic dynasty.",
        "topics": [
          {
            "id": "c6a2ca1a-1474-460a-97d7-5f0aba7d3260",
            "number": 1,
            "title": "The Zagwe Dynasty and Lalibela",
            "description": "Architectural achievements and religious traditions of the Zagwe kings.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-c6a2ca1a-1474-460a-97d7-5f0aba7d3260",
                "title": "Lesson: The Zagwe Dynasty and Lalibela",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "31e6e90c-d414-47b4-bf07-596dc89d5383",
            "number": 2,
            "title": "Solomonic Dynasty Consolidation",
            "description": "Amda Seyon, Zara Yaqob, mobile royal courts, and territorial expansion.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-31e6e90c-d414-47b4-bf07-596dc89d5383",
                "title": "Lesson: Solomonic Dynasty Consolidation",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "395c2eb8-c0c3-4d64-ae0e-966bdd9d39c1",
        "number": 3,
        "title": "The Gadaa System and Population Movements",
        "description": "Oromo population movements, socio-political structure of the Gadaa system, and cultural integration.",
        "topics": [
          {
            "id": "ccd97c00-da1a-4590-a90d-e21b7f00bf71",
            "number": 1,
            "title": "The Gadaa Democratic System",
            "description": "Age-grade structure, Gadaa assemblies, Lubas, and participatory governance.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-ccd97c00-da1a-4590-a90d-e21b7f00bf71",
                "title": "Lesson: The Gadaa Democratic System",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "a0d943e6-a8f0-4aa5-b276-ebe826396295",
    "gradeLevel": 9,
    "gradeName": "Grade 9",
    "name": "Economics",
    "code": "ECON",
    "stream": "GENERAL",
    "icon": "💹",
    "colorHex": "#EAB308",
    "chapterCount": 3,
    "chapters": [
      {
        "id": "a4551e97-1a4a-4abf-bb15-3d325d38bd89",
        "number": 1,
        "title": "Introduction to Economics, Scarcity, and Choice",
        "description": "Fundamental economic problem: scarcity, choice, opportunity cost, and production possibilities curve.",
        "topics": [
          {
            "id": "c024a04e-0cfb-49e3-b619-8b39c1d293fd",
            "number": 1,
            "title": "Scarcity and Opportunity Cost",
            "description": "Factors of production and the Production Possibility Frontier (PPF).",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-c024a04e-0cfb-49e3-b619-8b39c1d293fd",
                "title": "Lesson: Scarcity and Opportunity Cost",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "69ed95e5-406b-4121-bc3a-e6195b4c4823",
        "number": 2,
        "title": "Basic Concepts of Microeconomics",
        "description": "Laws of demand and supply, market equilibrium price, and elasticity of demand.",
        "topics": [
          {
            "id": "234c7ad8-7ef2-4173-a25a-0a15f834b075",
            "number": 1,
            "title": "The Law of Demand and Demand Determinants",
            "description": "Demand schedules, curve shifts, income effect, and substitution effect.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-234c7ad8-7ef2-4173-a25a-0a15f834b075",
                "title": "Lesson: The Law of Demand and Demand Determinants",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "060c9fb5-d8f1-4286-b5bc-ad6fa164a313",
            "number": 2,
            "title": "Market Equilibrium: Supply & Demand",
            "description": "Equilibrium price, market shortages, and surpluses.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-060c9fb5-d8f1-4286-b5bc-ad6fa164a313",
                "title": "Lesson: Market Equilibrium: Supply & Demand",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "cfd008df-69a0-4f88-89ba-f748263fc03b",
        "number": 3,
        "title": "Theory of Consumer Behavior",
        "description": "Cardinal and ordinal utility approaches, law of diminishing marginal utility, and consumer equilibrium.",
        "topics": [
          {
            "id": "4a03af34-1bf3-496c-9250-ad860805e169",
            "number": 1,
            "title": "Cardinal Utility and Marginal Utility",
            "description": "Total utility, marginal utility, and the equi-marginal principle.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-4a03af34-1bf3-496c-9250-ad860805e169",
                "title": "Lesson: Cardinal Utility and Marginal Utility",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "869fb72d-c512-445b-aae2-87d41b5191b5",
    "gradeLevel": 9,
    "gradeName": "Grade 9",
    "name": "Citizenship",
    "code": "CIT",
    "stream": "GENERAL",
    "icon": "📚",
    "colorHex": "#3B82F6",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "869fb72d-c512-445b-aae2-87d41b5191b5-chap-1",
        "number": 1,
        "title": "Learning and Study Skills",
        "description": "Active reading strategies, skimming, scanning, and note taking.",
        "topics": [
          {
            "id": "869fb72d-c512-445b-aae2-87d41b5191b5-top-1-1",
            "number": 1,
            "title": "Foundations of Learning and Study Skills",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-869fb72d-c512-445b-aae2-87d41b5191b5-top-1-1",
                "title": "Lesson: Foundations of Learning and Study Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "869fb72d-c512-445b-aae2-87d41b5191b5-top-1-2",
            "number": 2,
            "title": "Practice and Applications of Learning and Study Skills",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-869fb72d-c512-445b-aae2-87d41b5191b5-top-1-2",
                "title": "Lesson: Practice and Applications of Learning and Study Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "869fb72d-c512-445b-aae2-87d41b5191b5-chap-2",
        "number": 2,
        "title": "English Grammar in Context",
        "description": "Tense sequences, modal auxiliaries, active and passive transformations.",
        "topics": [
          {
            "id": "869fb72d-c512-445b-aae2-87d41b5191b5-top-2-1",
            "number": 1,
            "title": "Foundations of English Grammar in Context",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-869fb72d-c512-445b-aae2-87d41b5191b5-top-2-1",
                "title": "Lesson: Foundations of English Grammar in Context",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "869fb72d-c512-445b-aae2-87d41b5191b5-top-2-2",
            "number": 2,
            "title": "Practice and Applications of English Grammar in Context",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-869fb72d-c512-445b-aae2-87d41b5191b5-top-2-2",
                "title": "Lesson: Practice and Applications of English Grammar in Context",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "869fb72d-c512-445b-aae2-87d41b5191b5-chap-3",
        "number": 3,
        "title": "Communication and Writing Skills",
        "description": "Paragraph cohesion, descriptive writing, and argumentative essays.",
        "topics": [
          {
            "id": "869fb72d-c512-445b-aae2-87d41b5191b5-top-3-1",
            "number": 1,
            "title": "Foundations of Communication and Writing Skills",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-869fb72d-c512-445b-aae2-87d41b5191b5-top-3-1",
                "title": "Lesson: Foundations of Communication and Writing Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "869fb72d-c512-445b-aae2-87d41b5191b5-top-3-2",
            "number": 2,
            "title": "Practice and Applications of Communication and Writing Skills",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-869fb72d-c512-445b-aae2-87d41b5191b5-top-3-2",
                "title": "Lesson: Practice and Applications of Communication and Writing Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "869fb72d-c512-445b-aae2-87d41b5191b5-chap-4",
        "number": 4,
        "title": "Vocabulary and Reading Comprehension",
        "description": "Context clues, idioms, phrasal verbs, and expository texts.",
        "topics": [
          {
            "id": "869fb72d-c512-445b-aae2-87d41b5191b5-top-4-1",
            "number": 1,
            "title": "Foundations of Vocabulary and Reading Comprehension",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-869fb72d-c512-445b-aae2-87d41b5191b5-top-4-1",
                "title": "Lesson: Foundations of Vocabulary and Reading Comprehension",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "869fb72d-c512-445b-aae2-87d41b5191b5-top-4-2",
            "number": 2,
            "title": "Practice and Applications of Vocabulary and Reading Comprehension",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-869fb72d-c512-445b-aae2-87d41b5191b5-top-4-2",
                "title": "Lesson: Practice and Applications of Vocabulary and Reading Comprehension",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "95c3be85-96c0-432d-8f91-39ccd45597e0",
    "gradeLevel": 9,
    "gradeName": "Grade 9",
    "name": "Information Technology",
    "code": "IT",
    "stream": "GENERAL",
    "icon": "📚",
    "colorHex": "#3B82F6",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "95c3be85-96c0-432d-8f91-39ccd45597e0-chap-1",
        "number": 1,
        "title": "Learning and Study Skills",
        "description": "Active reading strategies, skimming, scanning, and note taking.",
        "topics": [
          {
            "id": "95c3be85-96c0-432d-8f91-39ccd45597e0-top-1-1",
            "number": 1,
            "title": "Foundations of Learning and Study Skills",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-95c3be85-96c0-432d-8f91-39ccd45597e0-top-1-1",
                "title": "Lesson: Foundations of Learning and Study Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "95c3be85-96c0-432d-8f91-39ccd45597e0-top-1-2",
            "number": 2,
            "title": "Practice and Applications of Learning and Study Skills",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-95c3be85-96c0-432d-8f91-39ccd45597e0-top-1-2",
                "title": "Lesson: Practice and Applications of Learning and Study Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "95c3be85-96c0-432d-8f91-39ccd45597e0-chap-2",
        "number": 2,
        "title": "English Grammar in Context",
        "description": "Tense sequences, modal auxiliaries, active and passive transformations.",
        "topics": [
          {
            "id": "95c3be85-96c0-432d-8f91-39ccd45597e0-top-2-1",
            "number": 1,
            "title": "Foundations of English Grammar in Context",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-95c3be85-96c0-432d-8f91-39ccd45597e0-top-2-1",
                "title": "Lesson: Foundations of English Grammar in Context",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "95c3be85-96c0-432d-8f91-39ccd45597e0-top-2-2",
            "number": 2,
            "title": "Practice and Applications of English Grammar in Context",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-95c3be85-96c0-432d-8f91-39ccd45597e0-top-2-2",
                "title": "Lesson: Practice and Applications of English Grammar in Context",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "95c3be85-96c0-432d-8f91-39ccd45597e0-chap-3",
        "number": 3,
        "title": "Communication and Writing Skills",
        "description": "Paragraph cohesion, descriptive writing, and argumentative essays.",
        "topics": [
          {
            "id": "95c3be85-96c0-432d-8f91-39ccd45597e0-top-3-1",
            "number": 1,
            "title": "Foundations of Communication and Writing Skills",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-95c3be85-96c0-432d-8f91-39ccd45597e0-top-3-1",
                "title": "Lesson: Foundations of Communication and Writing Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "95c3be85-96c0-432d-8f91-39ccd45597e0-top-3-2",
            "number": 2,
            "title": "Practice and Applications of Communication and Writing Skills",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-95c3be85-96c0-432d-8f91-39ccd45597e0-top-3-2",
                "title": "Lesson: Practice and Applications of Communication and Writing Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "95c3be85-96c0-432d-8f91-39ccd45597e0-chap-4",
        "number": 4,
        "title": "Vocabulary and Reading Comprehension",
        "description": "Context clues, idioms, phrasal verbs, and expository texts.",
        "topics": [
          {
            "id": "95c3be85-96c0-432d-8f91-39ccd45597e0-top-4-1",
            "number": 1,
            "title": "Foundations of Vocabulary and Reading Comprehension",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-95c3be85-96c0-432d-8f91-39ccd45597e0-top-4-1",
                "title": "Lesson: Foundations of Vocabulary and Reading Comprehension",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "95c3be85-96c0-432d-8f91-39ccd45597e0-top-4-2",
            "number": 2,
            "title": "Practice and Applications of Vocabulary and Reading Comprehension",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-95c3be85-96c0-432d-8f91-39ccd45597e0-top-4-2",
                "title": "Lesson: Practice and Applications of Vocabulary and Reading Comprehension",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "1d0657b6-c3e4-4432-b4d6-3fda0e937b69",
    "gradeLevel": 10,
    "gradeName": "Grade 10",
    "name": "English",
    "code": "ENG",
    "stream": "GENERAL",
    "icon": "📖",
    "colorHex": "#06B6D4",
    "chapterCount": 2,
    "chapters": [
      {
        "id": "05c10376-00ff-4892-9119-fd9ebe6b7406",
        "number": 1,
        "title": "Education, Careers, and Future Plans",
        "description": "Expressing future intentions, modal verbs of obligation/permission, and job interview vocabulary.",
        "topics": [
          {
            "id": "a257a785-8c12-4dc8-b394-8ef0545e43df",
            "number": 1,
            "title": "Modals and Future Projections",
            "description": "Will, going to, must, should, ought to in professional contexts.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-a257a785-8c12-4dc8-b394-8ef0545e43df",
                "title": "Lesson: Modals and Future Projections",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "6bea1f8a-2923-4348-8b4a-11a05070708a",
        "number": 2,
        "title": "Science, Technology, and Critical Thinking",
        "description": "Cause and effect connectors, scientific vocabulary, and expository essay reading.",
        "topics": [
          {
            "id": "4467440e-dc64-42a8-a3c6-c61e269d04ab",
            "number": 1,
            "title": "Cause, Effect, and Logical Connectors",
            "description": "Therefore, as a result, consequently, whereas, and argumentative structures.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-4467440e-dc64-42a8-a3c6-c61e269d04ab",
                "title": "Lesson: Cause, Effect, and Logical Connectors",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "d96f5227-15c5-4285-b4a7-2f59853b4045",
    "gradeLevel": 10,
    "gradeName": "Grade 10",
    "name": "Mathematics",
    "code": "MATH",
    "stream": "GENERAL",
    "icon": "📐",
    "colorHex": "#F97316",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "86237bb9-48f4-4152-80be-9ea1208c7e27",
        "number": 1,
        "title": "Relations and Functions",
        "description": "Domain, range, inverse functions, composition of functions, and graphical transformations.",
        "topics": [
          {
            "id": "fe791873-e00e-4855-b4dc-7158216f87d2",
            "number": 1,
            "title": "Function Concepts and Composition",
            "description": "One-to-one functions, composite functions (f ∘ g), and inverse functions.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-fe791873-e00e-4855-b4dc-7158216f87d2",
                "title": "Lesson: Function Concepts and Composition",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "6a25e48f-7795-41c0-916f-f4da6c9cf0a9",
        "number": 2,
        "title": "Polynomial and Rational Functions",
        "description": "Roots of polynomials, remainder theorem, factor theorem, and rational function asymptotes.",
        "topics": [
          {
            "id": "5fa244b6-4bb8-464d-a991-5526c8057584",
            "number": 1,
            "title": "Polynomial Division and Theorems",
            "description": "Synthetic division, rational root theorem, and factoring higher-degree polynomials.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-5fa244b6-4bb8-464d-a991-5526c8057584",
                "title": "Lesson: Polynomial Division and Theorems",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "a7a7af0f-658a-4500-91e4-f5e2aec0e378",
        "number": 3,
        "title": "Exponential and Logarithmic Functions",
        "description": "Laws of exponents and logarithms, natural base e, and exponential growth/decay models.",
        "topics": [
          {
            "id": "107d46fc-8d84-4b63-b16e-1fb7c0600a77",
            "number": 1,
            "title": "Logarithmic Properties and Equations",
            "description": "Solving exponential and logarithmic equations.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-107d46fc-8d84-4b63-b16e-1fb7c0600a77",
                "title": "Lesson: Logarithmic Properties and Equations",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "740aef3e-3deb-4d39-9ed2-8f7679a2e0e1",
        "number": 4,
        "title": "Trigonometric Functions",
        "description": "Unit circle, radian measure, trigonometric ratios, sine and cosine graphs, and identities.",
        "topics": [
          {
            "id": "9ae2bb18-83b3-431e-9510-af9e88fdade2",
            "number": 1,
            "title": "The Unit Circle and Trigonometric Ratios",
            "description": "Evaluating sine, cosine, tangent at special angles in radians.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-9ae2bb18-83b3-431e-9510-af9e88fdade2",
                "title": "Lesson: The Unit Circle and Trigonometric Ratios",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "7a956f0e-52c5-4109-b090-fb5b9e656d1c",
    "gradeLevel": 10,
    "gradeName": "Grade 10",
    "name": "Physics",
    "code": "PHY",
    "stream": "GENERAL",
    "icon": "⚡",
    "colorHex": "#6366F1",
    "chapterCount": 6,
    "chapters": [
      {
        "id": "5d7ce7f4-5c3e-477d-bd0c-abb701977bee",
        "number": 1,
        "title": "Motion in Two Dimensions",
        "description": "Projectile motion, trajectories, range, and uniform circular motion.",
        "topics": [
          {
            "id": "b833d1b9-4428-4b83-b03c-626adafc627a",
            "number": 1,
            "title": "Projectile Motion",
            "description": "Horizontal and angled projections, peak height, and range calculations.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-b833d1b9-4428-4b83-b03c-626adafc627a",
                "title": "Lesson: Projectile Motion",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "a6d9494b-5b5c-4b45-8a1b-4cd179a3111f",
            "number": 2,
            "title": "Uniform Circular Motion",
            "description": "Centripetal acceleration, angular speed, and centripetal forces.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-a6d9494b-5b5c-4b45-8a1b-4cd179a3111f",
                "title": "Lesson: Uniform Circular Motion",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "7ad8d5aa-47b2-4c16-a6e8-a3e4c9b36ea1",
        "number": 2,
        "title": "Rotational Dynamics and Gravitation",
        "description": "Torque, rotational equilibrium, center of mass, and Newton’s Law of Universal Gravitation.",
        "topics": [
          {
            "id": "521e4d7f-4925-4993-bc5b-d201d80f3c82",
            "number": 1,
            "title": "Torque and Rotational Equilibrium",
            "description": "Moment of force, center of gravity, and conditions of equilibrium.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-521e4d7f-4925-4993-bc5b-d201d80f3c82",
                "title": "Lesson: Torque and Rotational Equilibrium",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "8cd41f04-b6fa-4300-b383-ddeb31a06aae",
            "number": 2,
            "title": "Newton’s Law of Universal Gravitation",
            "description": "Gravitational attraction, satellite orbits, and Kepler’s laws.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-8cd41f04-b6fa-4300-b383-ddeb31a06aae",
                "title": "Lesson: Newton’s Law of Universal Gravitation",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "173f1b13-b44f-4a8e-b565-dda86ccfed39",
        "number": 3,
        "title": "Fluid Statics and Dynamics",
        "description": "Pressure in fluids, Pascal’s principle, Archimedes’ buoyancy, and continuity equation.",
        "topics": [
          {
            "id": "ba1c0016-35f7-4806-809a-eadac9ccc138",
            "number": 1,
            "title": "Fluid Statics and Buoyancy",
            "description": "Density, hydrostatic pressure, and Archimedes’ principle.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-ba1c0016-35f7-4806-809a-eadac9ccc138",
                "title": "Lesson: Fluid Statics and Buoyancy",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "8031dabe-b5da-4873-a49b-d946ae7f1a8b",
            "number": 2,
            "title": "Fluid Dynamics and Bernoulli’s Principle",
            "description": "Streamline flow, continuity equation, and Bernoulli effect.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-8031dabe-b5da-4873-a49b-d946ae7f1a8b",
                "title": "Lesson: Fluid Dynamics and Bernoulli’s Principle",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "9f34641c-6512-4609-9fc1-a77766a5404f",
        "number": 4,
        "title": "Thermal Physics and Thermodynamics",
        "description": "Heat capacity, phase changes, latent heat, and introductory thermodynamics.",
        "topics": [
          {
            "id": "e4a72db9-1fed-4f73-8784-86cd98584f5d",
            "number": 1,
            "title": "Latent Heat and Phase Transitions",
            "description": "Melting, vaporization, and cooling curves.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-e4a72db9-1fed-4f73-8784-86cd98584f5d",
                "title": "Lesson: Latent Heat and Phase Transitions",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "e8d8a391-4ecb-4f63-b83e-edb7397d30d5",
            "number": 2,
            "title": "First Law of Thermodynamics",
            "description": "Internal energy, work done by gases, and heat exchange.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-e8d8a391-4ecb-4f63-b83e-edb7397d30d5",
                "title": "Lesson: First Law of Thermodynamics",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "445f09b0-0baf-48b2-9ba9-dbd411b23922",
        "number": 5,
        "title": "Electrostatics and DC Circuits",
        "description": "Electric potential, capacitance, Ohm’s law, series/parallel circuits, and Kirchhoff’s rules.",
        "topics": [
          {
            "id": "df82cb66-cee7-4c46-8fb9-8e25536f46be",
            "number": 1,
            "title": "Electric Field and Potential",
            "description": "Field intensity, potential difference, and capacitors.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-df82cb66-cee7-4c46-8fb9-8e25536f46be",
                "title": "Lesson: Electric Field and Potential",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "b3837ab1-0dd9-40ac-b14f-797f301b503e",
            "number": 2,
            "title": "Electric Circuits and Ohm’s Law",
            "description": "Current, resistance, EMF, and resistor network analysis.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-b3837ab1-0dd9-40ac-b14f-797f301b503e",
                "title": "Lesson: Electric Circuits and Ohm’s Law",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "1ad44e4f-8f48-475b-8f83-f4facd0b170b",
        "number": 6,
        "title": "Electromagnetism and Induction",
        "description": "Magnetic force on moving charges, magnetic fields of currents, and Faraday’s law of induction.",
        "topics": [
          {
            "id": "b4026402-f700-4917-84ab-074646537d4b",
            "number": 1,
            "title": "Magnetic Forces and Currents",
            "description": "Lorentz force and magnetic fields of straight wires and solenoids.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-b4026402-f700-4917-84ab-074646537d4b",
                "title": "Lesson: Magnetic Forces and Currents",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "51126a80-71ad-4a07-9a46-1d7d0510af74",
            "number": 2,
            "title": "Electromagnetic Induction",
            "description": "Faraday’s law, Lenz’s law, and transformers.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-51126a80-71ad-4a07-9a46-1d7d0510af74",
                "title": "Lesson: Electromagnetic Induction",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "6efa5442-d9ba-46be-a666-fbb332bbea4d",
    "gradeLevel": 10,
    "gradeName": "Grade 10",
    "name": "Chemistry",
    "code": "CHEM",
    "stream": "GENERAL",
    "icon": "⚗️",
    "colorHex": "#EC4899",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "eedd5812-aa3e-4819-92af-caeacab4fcd9",
        "number": 1,
        "title": "Chemical Reactions and Stoichiometry",
        "description": "Balancing chemical equations, types of reactions, the mole concept, and percentage yield.",
        "topics": [
          {
            "id": "a7e7bb39-b869-494e-8eae-8f22d7710c84",
            "number": 1,
            "title": "The Mole Concept and Molar Mass",
            "description": "Avogadro’s constant, molar mass, and empirical/molecular formulas.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-a7e7bb39-b869-494e-8eae-8f22d7710c84",
                "title": "Lesson: The Mole Concept and Molar Mass",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "1c628066-dea8-48d1-bc20-3469aa3f3a19",
            "number": 2,
            "title": "Stoichiometric Calculations",
            "description": "Limiting reagents, theoretical yield, and percentage yield.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-1c628066-dea8-48d1-bc20-3469aa3f3a19",
                "title": "Lesson: Stoichiometric Calculations",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "e8de7d5f-ee04-484e-b788-aadefec45721",
        "number": 2,
        "title": "Solutions and Colloidal Dispersions",
        "description": "Solubility, concentration units (molarity, molality, ppm), and properties of colloids.",
        "topics": [
          {
            "id": "ed36762d-c03c-4b08-9774-89b27e1a0a6c",
            "number": 1,
            "title": "Solution Concentrations and Solubility",
            "description": "Molarity, dilution calculations, and factors affecting solubility.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-ed36762d-c03c-4b08-9774-89b27e1a0a6c",
                "title": "Lesson: Solution Concentrations and Solubility",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "f3ffa8f2-2ae0-4789-808d-c817a1a7d875",
        "number": 3,
        "title": "Inorganic Compounds: Acids, Bases, and Salts",
        "description": "Nomenclature, Arrhenius acids/bases, pH scale, neutralization reactions, and salts.",
        "topics": [
          {
            "id": "104b3b01-fec6-47e5-a8ff-2a1476841975",
            "number": 1,
            "title": "Acids and Bases Properties",
            "description": "Indicators, pH scale, and acid-base neutralization reactions.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-104b3b01-fec6-47e5-a8ff-2a1476841975",
                "title": "Lesson: Acids and Bases Properties",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "c1cd835a-6719-4442-bdca-c4c68e308abe",
            "number": 2,
            "title": "Salts and Their Preparation",
            "description": "Normal, acidic, and basic salts and industrial uses.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-c1cd835a-6719-4442-bdca-c4c68e308abe",
                "title": "Lesson: Salts and Their Preparation",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "a620bdba-d447-465b-a2cd-3cf255eed21f",
        "number": 4,
        "title": "Introduction to Organic Chemistry: Hydrocarbons",
        "description": "Alkanes, alkenes, alkynes, structural isomerism, nomenclature, and combustion.",
        "topics": [
          {
            "id": "a90505ed-6c05-4aa7-b28d-fec9ab71a5ba",
            "number": 1,
            "title": "Alkanes, Alkenes, and Alkynes",
            "description": "IUPAC naming, homologous series, and chemical reactions of hydrocarbons.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-a90505ed-6c05-4aa7-b28d-fec9ab71a5ba",
                "title": "Lesson: Alkanes, Alkenes, and Alkynes",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "b8874f9f-bc1a-48ce-b042-ed8f735c5602",
    "gradeLevel": 10,
    "gradeName": "Grade 10",
    "name": "Biology",
    "code": "BIO",
    "stream": "GENERAL",
    "icon": "🧬",
    "colorHex": "#10B981",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "11a5bf6b-0545-42d2-bfd5-4ff884a4df78",
        "number": 1,
        "title": "Biotechnology and Applied Biology",
        "description": "Fermentation, tissue culture, genetic modification, and bioethics.",
        "topics": [
          {
            "id": "726fc859-fcd2-4d70-b502-0e00315a96dd",
            "number": 1,
            "title": "Traditional and Modern Biotechnology",
            "description": "Yeast fermentation, recombinant DNA, and ethical implications in agriculture.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-726fc859-fcd2-4d70-b502-0e00315a96dd",
                "title": "Lesson: Traditional and Modern Biotechnology",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "a03cd46b-3055-4d10-a5be-1e82400f12e7",
        "number": 2,
        "title": "Cell Division and Heredity",
        "description": "Mitosis, meiosis, chromosome numbers, and basic Mendelian inheritance.",
        "topics": [
          {
            "id": "dbbd7e1f-0fb3-42c6-a2a5-0d2414ea3623",
            "number": 1,
            "title": "Mitosis and Meiosis",
            "description": "Phases of cell division, chromosome segregation, and gametogenesis.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-dbbd7e1f-0fb3-42c6-a2a5-0d2414ea3623",
                "title": "Lesson: Mitosis and Meiosis",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "e301f2a6-b400-4990-96f6-7e4ba6a98735",
            "number": 2,
            "title": "Mendel’s Laws of Inheritance",
            "description": "Monohybrid crosses, dominant/recessive alleles, and Punnett squares.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-e301f2a6-b400-4990-96f6-7e4ba6a98735",
                "title": "Lesson: Mendel’s Laws of Inheritance",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "4c110378-b157-4b8e-aafa-ea3bcbf6e5f3",
        "number": 3,
        "title": "Human Reproduction and Development",
        "description": "Male/female reproductive systems, fertilization, gestation, and contraception.",
        "topics": [
          {
            "id": "63270920-d473-493e-8adc-c19ee3d5a2c4",
            "number": 1,
            "title": "Gametogenesis and Menstrual Cycle",
            "description": "Hormonal regulation of reproduction and embryonic development.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-63270920-d473-493e-8adc-c19ee3d5a2c4",
                "title": "Lesson: Gametogenesis and Menstrual Cycle",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "4d00745f-88dc-40fa-80fb-1deecac5eeaa",
        "number": 4,
        "title": "Environmental Ecology and Global Issues",
        "description": "Deforestation, climate change, carbon cycle disruption, and waste management.",
        "topics": [
          {
            "id": "52514f1e-1e6a-4bd4-a19c-ade2b5d67518",
            "number": 1,
            "title": "Anthropogenic Impact on Ecosystems",
            "description": "Greenhouse effect, acid rain, soil degradation, and reforestation initiatives.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-52514f1e-1e6a-4bd4-a19c-ade2b5d67518",
                "title": "Lesson: Anthropogenic Impact on Ecosystems",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "edec5209-47b9-4bc1-ba84-fca0fc750238",
    "gradeLevel": 10,
    "gradeName": "Grade 10",
    "name": "Geography",
    "code": "GEO",
    "stream": "GENERAL",
    "icon": "🌍",
    "colorHex": "#14B8A6",
    "chapterCount": 3,
    "chapters": [
      {
        "id": "42aee312-a9d6-4d06-8715-d511346132ca",
        "number": 1,
        "title": "Population Geography of Ethiopia",
        "description": "Population size, growth rate, age-sex structure, density distribution, and urbanization.",
        "topics": [
          {
            "id": "caec7a4d-939f-4441-9240-8a63352f869c",
            "number": 1,
            "title": "Population Growth and Spatial Distribution",
            "description": "Highland concentration, dependency ratio, and population pyramids.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-caec7a4d-939f-4441-9240-8a63352f869c",
                "title": "Lesson: Population Growth and Spatial Distribution",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "c7a3648c-231a-4feb-98cc-5a1b3a9c0d9c",
        "number": 2,
        "title": "Economic Activities in Ethiopia",
        "description": "Subsistence agriculture, cash crops, pastoralism, manufacturing industries, and transport networks.",
        "topics": [
          {
            "id": "7e9a0ada-ccf1-4557-b10c-2b5b815b31f1",
            "number": 1,
            "title": "Agricultural Systems of Ethiopia",
            "description": "Seed-farming, enset-planting complex, pastoral nomadic economy, and agro-industries.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-7e9a0ada-ccf1-4557-b10c-2b5b815b31f1",
                "title": "Lesson: Agricultural Systems of Ethiopia",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "e9ea4b2b-7365-4843-96bb-1555c7f9fc77",
        "number": 3,
        "title": "Environmental Challenges and Conservation in Ethiopia",
        "description": "Soil erosion, deforestation, desertification, drought hazards, and environmental management.",
        "topics": [
          {
            "id": "547051ef-d7e7-4d95-970c-b932376d3458",
            "number": 1,
            "title": "Soil Conservation and Afforestation Strategies",
            "description": "Terracing, watershed management, and the Green Legacy Initiative.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-547051ef-d7e7-4d95-970c-b932376d3458",
                "title": "Lesson: Soil Conservation and Afforestation Strategies",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "e8756f8f-e7a1-48a6-95fc-f5f6f099a206",
    "gradeLevel": 10,
    "gradeName": "Grade 10",
    "name": "History",
    "code": "HIST",
    "stream": "GENERAL",
    "icon": "📜",
    "colorHex": "#8B5CF6",
    "chapterCount": 3,
    "chapters": [
      {
        "id": "a92424f1-ab15-4553-b651-6d2274484b0c",
        "number": 1,
        "title": "Modern State-Building in Ethiopia (1855–1913)",
        "description": "Emperor Tewodros II, Yohannes IV, Menelik II, centralization, and modern institutions.",
        "topics": [
          {
            "id": "3c8d2731-c15e-47f4-a2fc-1edff96c6f16",
            "number": 1,
            "title": "Centralization under Tewodros II and Yohannes IV",
            "description": "Reunification of the empire and defense against Egyptian expansion.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-3c8d2731-c15e-47f4-a2fc-1edff96c6f16",
                "title": "Lesson: Centralization under Tewodros II and Yohannes IV",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "d107092b-04d0-4f63-8046-0ad0ae6cf7ba",
        "number": 2,
        "title": "Colonialism and the Scramble for Africa",
        "description": "Berlin Conference (1884–85), European colonial strategies, and African resistance.",
        "topics": [
          {
            "id": "09a023b2-fc49-4b46-9081-9b295d2bb7ba",
            "number": 1,
            "title": "The Partition of Africa",
            "description": "Direct and indirect colonial rule, economic exploitation, and African anti-colonial uprisings.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-09a023b2-fc49-4b46-9081-9b295d2bb7ba",
                "title": "Lesson: The Partition of Africa",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "6453351c-8540-4c82-9e17-273cf4574bfa",
        "number": 3,
        "title": "The Battle of Adwa and Defeat of Italian Colonialism",
        "description": "Treaty of Wuchale, national mobilization, the battle of March 1, 1896, and international impact.",
        "topics": [
          {
            "id": "9caa2fda-eeda-455f-865d-3bdb5d73cecd",
            "number": 1,
            "title": "Adwa: Victory and Pan-African Impact",
            "description": "Military logistics, Empress Taytu’s leadership, and recognition of Ethiopian sovereignty.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-9caa2fda-eeda-455f-865d-3bdb5d73cecd",
                "title": "Lesson: Adwa: Victory and Pan-African Impact",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "c5db67a3-2f18-41f6-b814-0ef99dec49a2",
    "gradeLevel": 10,
    "gradeName": "Grade 10",
    "name": "Economics",
    "code": "ECON",
    "stream": "GENERAL",
    "icon": "💹",
    "colorHex": "#EAB308",
    "chapterCount": 3,
    "chapters": [
      {
        "id": "f96e3386-36f0-41ac-b610-21a9ed808153",
        "number": 1,
        "title": "Theory of Production and Costs",
        "description": "Short-run and long-run production, law of diminishing returns, fixed/variable costs, and economies of scale.",
        "topics": [
          {
            "id": "4fed60ea-d159-4669-b000-18bcca169d64",
            "number": 1,
            "title": "Short-Run Production and Cost Curves",
            "description": "Total, average, and marginal product and cost relationships.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-4fed60ea-d159-4669-b000-18bcca169d64",
                "title": "Lesson: Short-Run Production and Cost Curves",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "048c84bd-a9b6-4352-bf62-9f6e640f14b9",
        "number": 2,
        "title": "Market Structures and Competition",
        "description": "Perfect competition, monopoly, monopolistic competition, and oligopoly.",
        "topics": [
          {
            "id": "0af3de32-f9cb-42ff-9f7e-62a51a2509c1",
            "number": 1,
            "title": "Perfect Competition vs Pure Monopoly",
            "description": "Price taker vs price maker, barriers to entry, and deadweight loss.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-0af3de32-f9cb-42ff-9f7e-62a51a2509c1",
                "title": "Lesson: Perfect Competition vs Pure Monopoly",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "e1333e29-f2da-4fae-a9b5-2940bc1a6a71",
        "number": 3,
        "title": "Macroeconomic Principles and Economic Development",
        "description": "Inflation, unemployment, economic growth indicators, and poverty reduction strategies.",
        "topics": [
          {
            "id": "9ae27dbb-a0af-404b-8396-9e8526c98f65",
            "number": 1,
            "title": "Macroeconomic Indicators: Inflation and Unemployment",
            "description": "Consumer Price Index (CPI), types of inflation, and types of unemployment.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-9ae27dbb-a0af-404b-8396-9e8526c98f65",
                "title": "Lesson: Macroeconomic Indicators: Inflation and Unemployment",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "59f5e38e-8672-4baf-9fd1-c7afde5792be",
    "gradeLevel": 10,
    "gradeName": "Grade 10",
    "name": "Information Technology",
    "code": "IT",
    "stream": "GENERAL",
    "icon": "📚",
    "colorHex": "#3B82F6",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "59f5e38e-8672-4baf-9fd1-c7afde5792be-chap-1",
        "number": 1,
        "title": "Learning and Study Skills",
        "description": "Active reading strategies, skimming, scanning, and note taking.",
        "topics": [
          {
            "id": "59f5e38e-8672-4baf-9fd1-c7afde5792be-top-1-1",
            "number": 1,
            "title": "Foundations of Learning and Study Skills",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-59f5e38e-8672-4baf-9fd1-c7afde5792be-top-1-1",
                "title": "Lesson: Foundations of Learning and Study Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "59f5e38e-8672-4baf-9fd1-c7afde5792be-top-1-2",
            "number": 2,
            "title": "Practice and Applications of Learning and Study Skills",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-59f5e38e-8672-4baf-9fd1-c7afde5792be-top-1-2",
                "title": "Lesson: Practice and Applications of Learning and Study Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "59f5e38e-8672-4baf-9fd1-c7afde5792be-chap-2",
        "number": 2,
        "title": "English Grammar in Context",
        "description": "Tense sequences, modal auxiliaries, active and passive transformations.",
        "topics": [
          {
            "id": "59f5e38e-8672-4baf-9fd1-c7afde5792be-top-2-1",
            "number": 1,
            "title": "Foundations of English Grammar in Context",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-59f5e38e-8672-4baf-9fd1-c7afde5792be-top-2-1",
                "title": "Lesson: Foundations of English Grammar in Context",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "59f5e38e-8672-4baf-9fd1-c7afde5792be-top-2-2",
            "number": 2,
            "title": "Practice and Applications of English Grammar in Context",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-59f5e38e-8672-4baf-9fd1-c7afde5792be-top-2-2",
                "title": "Lesson: Practice and Applications of English Grammar in Context",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "59f5e38e-8672-4baf-9fd1-c7afde5792be-chap-3",
        "number": 3,
        "title": "Communication and Writing Skills",
        "description": "Paragraph cohesion, descriptive writing, and argumentative essays.",
        "topics": [
          {
            "id": "59f5e38e-8672-4baf-9fd1-c7afde5792be-top-3-1",
            "number": 1,
            "title": "Foundations of Communication and Writing Skills",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-59f5e38e-8672-4baf-9fd1-c7afde5792be-top-3-1",
                "title": "Lesson: Foundations of Communication and Writing Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "59f5e38e-8672-4baf-9fd1-c7afde5792be-top-3-2",
            "number": 2,
            "title": "Practice and Applications of Communication and Writing Skills",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-59f5e38e-8672-4baf-9fd1-c7afde5792be-top-3-2",
                "title": "Lesson: Practice and Applications of Communication and Writing Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "59f5e38e-8672-4baf-9fd1-c7afde5792be-chap-4",
        "number": 4,
        "title": "Vocabulary and Reading Comprehension",
        "description": "Context clues, idioms, phrasal verbs, and expository texts.",
        "topics": [
          {
            "id": "59f5e38e-8672-4baf-9fd1-c7afde5792be-top-4-1",
            "number": 1,
            "title": "Foundations of Vocabulary and Reading Comprehension",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-59f5e38e-8672-4baf-9fd1-c7afde5792be-top-4-1",
                "title": "Lesson: Foundations of Vocabulary and Reading Comprehension",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "59f5e38e-8672-4baf-9fd1-c7afde5792be-top-4-2",
            "number": 2,
            "title": "Practice and Applications of Vocabulary and Reading Comprehension",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-59f5e38e-8672-4baf-9fd1-c7afde5792be-top-4-2",
                "title": "Lesson: Practice and Applications of Vocabulary and Reading Comprehension",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "d6691023-f9eb-480b-8145-587699951a8b",
    "gradeLevel": 10,
    "gradeName": "Grade 10",
    "name": "Citizenship",
    "code": "CIT",
    "stream": "GENERAL",
    "icon": "📚",
    "colorHex": "#3B82F6",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "d6691023-f9eb-480b-8145-587699951a8b-chap-1",
        "number": 1,
        "title": "Learning and Study Skills",
        "description": "Active reading strategies, skimming, scanning, and note taking.",
        "topics": [
          {
            "id": "d6691023-f9eb-480b-8145-587699951a8b-top-1-1",
            "number": 1,
            "title": "Foundations of Learning and Study Skills",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-d6691023-f9eb-480b-8145-587699951a8b-top-1-1",
                "title": "Lesson: Foundations of Learning and Study Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "d6691023-f9eb-480b-8145-587699951a8b-top-1-2",
            "number": 2,
            "title": "Practice and Applications of Learning and Study Skills",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-d6691023-f9eb-480b-8145-587699951a8b-top-1-2",
                "title": "Lesson: Practice and Applications of Learning and Study Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "d6691023-f9eb-480b-8145-587699951a8b-chap-2",
        "number": 2,
        "title": "English Grammar in Context",
        "description": "Tense sequences, modal auxiliaries, active and passive transformations.",
        "topics": [
          {
            "id": "d6691023-f9eb-480b-8145-587699951a8b-top-2-1",
            "number": 1,
            "title": "Foundations of English Grammar in Context",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-d6691023-f9eb-480b-8145-587699951a8b-top-2-1",
                "title": "Lesson: Foundations of English Grammar in Context",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "d6691023-f9eb-480b-8145-587699951a8b-top-2-2",
            "number": 2,
            "title": "Practice and Applications of English Grammar in Context",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-d6691023-f9eb-480b-8145-587699951a8b-top-2-2",
                "title": "Lesson: Practice and Applications of English Grammar in Context",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "d6691023-f9eb-480b-8145-587699951a8b-chap-3",
        "number": 3,
        "title": "Communication and Writing Skills",
        "description": "Paragraph cohesion, descriptive writing, and argumentative essays.",
        "topics": [
          {
            "id": "d6691023-f9eb-480b-8145-587699951a8b-top-3-1",
            "number": 1,
            "title": "Foundations of Communication and Writing Skills",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-d6691023-f9eb-480b-8145-587699951a8b-top-3-1",
                "title": "Lesson: Foundations of Communication and Writing Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "d6691023-f9eb-480b-8145-587699951a8b-top-3-2",
            "number": 2,
            "title": "Practice and Applications of Communication and Writing Skills",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-d6691023-f9eb-480b-8145-587699951a8b-top-3-2",
                "title": "Lesson: Practice and Applications of Communication and Writing Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "d6691023-f9eb-480b-8145-587699951a8b-chap-4",
        "number": 4,
        "title": "Vocabulary and Reading Comprehension",
        "description": "Context clues, idioms, phrasal verbs, and expository texts.",
        "topics": [
          {
            "id": "d6691023-f9eb-480b-8145-587699951a8b-top-4-1",
            "number": 1,
            "title": "Foundations of Vocabulary and Reading Comprehension",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-d6691023-f9eb-480b-8145-587699951a8b-top-4-1",
                "title": "Lesson: Foundations of Vocabulary and Reading Comprehension",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "d6691023-f9eb-480b-8145-587699951a8b-top-4-2",
            "number": 2,
            "title": "Practice and Applications of Vocabulary and Reading Comprehension",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-d6691023-f9eb-480b-8145-587699951a8b-top-4-2",
                "title": "Lesson: Practice and Applications of Vocabulary and Reading Comprehension",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "cfbe6430-5ca0-4e27-8d2d-1d2e1bbf04b0",
    "gradeLevel": 11,
    "gradeName": "Grade 11",
    "name": "English",
    "code": "ENG-NAT",
    "stream": "NATURAL_SCIENCE",
    "icon": "📖",
    "colorHex": "#06B6D4",
    "chapterCount": 2,
    "chapters": [
      {
        "id": "c898f11a-3aad-4367-905d-d6bba8c2fe61",
        "number": 1,
        "title": "Academic Reading and Text Synthesis",
        "description": "Critical analysis of academic articles, summarizing, and paraphrasing.",
        "topics": [
          {
            "id": "e5ef071c-4121-4863-9979-05d8b81d0e06",
            "number": 1,
            "title": "Critical Evaluation and Synthesizing Sources",
            "description": "Identifying bias, inferences, and writing concise abstracts.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-e5ef071c-4121-4863-9979-05d8b81d0e06",
                "title": "Lesson: Critical Evaluation and Synthesizing Sources",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "d714787b-329a-42b2-b188-32052c0cdea8",
        "number": 2,
        "title": "Advanced Syntax and Complex Sentences",
        "description": "Relative clauses (defining/non-defining), participial phrases, and appositives.",
        "topics": [
          {
            "id": "7be36e6d-12a0-48d6-b7e1-c20a705c5fc3",
            "number": 1,
            "title": "Relative Clauses and Reduced Participles",
            "description": "Using who, whom, which, whose, that, and participial modifiers.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-7be36e6d-12a0-48d6-b7e1-c20a705c5fc3",
                "title": "Lesson: Relative Clauses and Reduced Participles",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "ff7ebbd8-d896-40ed-9217-26a91932d9af",
    "gradeLevel": 11,
    "gradeName": "Grade 11",
    "name": "English",
    "code": "ENG-SOC",
    "stream": "SOCIAL_SCIENCE",
    "icon": "📖",
    "colorHex": "#06B6D4",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "ff7ebbd8-d896-40ed-9217-26a91932d9af-chap-1",
        "number": 1,
        "title": "Learning and Study Skills",
        "description": "Active reading strategies, skimming, scanning, and note taking.",
        "topics": [
          {
            "id": "ff7ebbd8-d896-40ed-9217-26a91932d9af-top-1-1",
            "number": 1,
            "title": "Foundations of Learning and Study Skills",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-ff7ebbd8-d896-40ed-9217-26a91932d9af-top-1-1",
                "title": "Lesson: Foundations of Learning and Study Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "ff7ebbd8-d896-40ed-9217-26a91932d9af-top-1-2",
            "number": 2,
            "title": "Practice and Applications of Learning and Study Skills",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-ff7ebbd8-d896-40ed-9217-26a91932d9af-top-1-2",
                "title": "Lesson: Practice and Applications of Learning and Study Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "ff7ebbd8-d896-40ed-9217-26a91932d9af-chap-2",
        "number": 2,
        "title": "English Grammar in Context",
        "description": "Tense sequences, modal auxiliaries, active and passive transformations.",
        "topics": [
          {
            "id": "ff7ebbd8-d896-40ed-9217-26a91932d9af-top-2-1",
            "number": 1,
            "title": "Foundations of English Grammar in Context",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-ff7ebbd8-d896-40ed-9217-26a91932d9af-top-2-1",
                "title": "Lesson: Foundations of English Grammar in Context",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "ff7ebbd8-d896-40ed-9217-26a91932d9af-top-2-2",
            "number": 2,
            "title": "Practice and Applications of English Grammar in Context",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-ff7ebbd8-d896-40ed-9217-26a91932d9af-top-2-2",
                "title": "Lesson: Practice and Applications of English Grammar in Context",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "ff7ebbd8-d896-40ed-9217-26a91932d9af-chap-3",
        "number": 3,
        "title": "Communication and Writing Skills",
        "description": "Paragraph cohesion, descriptive writing, and argumentative essays.",
        "topics": [
          {
            "id": "ff7ebbd8-d896-40ed-9217-26a91932d9af-top-3-1",
            "number": 1,
            "title": "Foundations of Communication and Writing Skills",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-ff7ebbd8-d896-40ed-9217-26a91932d9af-top-3-1",
                "title": "Lesson: Foundations of Communication and Writing Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "ff7ebbd8-d896-40ed-9217-26a91932d9af-top-3-2",
            "number": 2,
            "title": "Practice and Applications of Communication and Writing Skills",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-ff7ebbd8-d896-40ed-9217-26a91932d9af-top-3-2",
                "title": "Lesson: Practice and Applications of Communication and Writing Skills",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "ff7ebbd8-d896-40ed-9217-26a91932d9af-chap-4",
        "number": 4,
        "title": "Vocabulary and Reading Comprehension",
        "description": "Context clues, idioms, phrasal verbs, and expository texts.",
        "topics": [
          {
            "id": "ff7ebbd8-d896-40ed-9217-26a91932d9af-top-4-1",
            "number": 1,
            "title": "Foundations of Vocabulary and Reading Comprehension",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-ff7ebbd8-d896-40ed-9217-26a91932d9af-top-4-1",
                "title": "Lesson: Foundations of Vocabulary and Reading Comprehension",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "ff7ebbd8-d896-40ed-9217-26a91932d9af-top-4-2",
            "number": 2,
            "title": "Practice and Applications of Vocabulary and Reading Comprehension",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-ff7ebbd8-d896-40ed-9217-26a91932d9af-top-4-2",
                "title": "Lesson: Practice and Applications of Vocabulary and Reading Comprehension",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "fa09032a-a9a6-493a-ba82-c77741393f5f",
    "gradeLevel": 11,
    "gradeName": "Grade 11",
    "name": "Mathematics (Social)",
    "code": "MATH-SOC",
    "stream": "SOCIAL_SCIENCE",
    "icon": "📐",
    "colorHex": "#F97316",
    "chapterCount": 5,
    "chapters": [
      {
        "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-chap-1",
        "number": 1,
        "title": "The Number System & Sets",
        "description": "Real numbers, rational and irrational numbers, intervals, and set operations.",
        "topics": [
          {
            "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-top-1-1",
            "number": 1,
            "title": "Foundations of The Number System & Sets",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-fa09032a-a9a6-493a-ba82-c77741393f5f-top-1-1",
                "title": "Lesson: Foundations of The Number System & Sets",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-top-1-2",
            "number": 2,
            "title": "Practice and Applications of The Number System & Sets",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-fa09032a-a9a6-493a-ba82-c77741393f5f-top-1-2",
                "title": "Lesson: Practice and Applications of The Number System & Sets",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-chap-2",
        "number": 2,
        "title": "Equations and Inequalities",
        "description": "Linear equations, systems of linear equations, and quadratic equations.",
        "topics": [
          {
            "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-top-2-1",
            "number": 1,
            "title": "Foundations of Equations and Inequalities",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-fa09032a-a9a6-493a-ba82-c77741393f5f-top-2-1",
                "title": "Lesson: Foundations of Equations and Inequalities",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-top-2-2",
            "number": 2,
            "title": "Practice and Applications of Equations and Inequalities",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-fa09032a-a9a6-493a-ba82-c77741393f5f-top-2-2",
                "title": "Lesson: Practice and Applications of Equations and Inequalities",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-chap-3",
        "number": 3,
        "title": "Functions and Graphs",
        "description": "Domain, range, inverse functions, linear and quadratic graphs.",
        "topics": [
          {
            "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-top-3-1",
            "number": 1,
            "title": "Foundations of Functions and Graphs",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-fa09032a-a9a6-493a-ba82-c77741393f5f-top-3-1",
                "title": "Lesson: Foundations of Functions and Graphs",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-top-3-2",
            "number": 2,
            "title": "Practice and Applications of Functions and Graphs",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-fa09032a-a9a6-493a-ba82-c77741393f5f-top-3-2",
                "title": "Lesson: Practice and Applications of Functions and Graphs",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-chap-4",
        "number": 4,
        "title": "Geometry and Measurement",
        "description": "Congruence, similarity, circles, and coordinate geometry.",
        "topics": [
          {
            "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-top-4-1",
            "number": 1,
            "title": "Foundations of Geometry and Measurement",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-fa09032a-a9a6-493a-ba82-c77741393f5f-top-4-1",
                "title": "Lesson: Foundations of Geometry and Measurement",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-top-4-2",
            "number": 2,
            "title": "Practice and Applications of Geometry and Measurement",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-fa09032a-a9a6-493a-ba82-c77741393f5f-top-4-2",
                "title": "Lesson: Practice and Applications of Geometry and Measurement",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-chap-5",
        "number": 5,
        "title": "Trigonometry & Vectors",
        "description": "Trigonometric ratios, unit circle, vector algebra, and dot product.",
        "topics": [
          {
            "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-top-5-1",
            "number": 1,
            "title": "Foundations of Trigonometry & Vectors",
            "description": "Key principles, definitions, and applications according to Ethiopian MoE syllabus.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-fa09032a-a9a6-493a-ba82-c77741393f5f-top-5-1",
                "title": "Lesson: Foundations of Trigonometry & Vectors",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "fa09032a-a9a6-493a-ba82-c77741393f5f-top-5-2",
            "number": 2,
            "title": "Practice and Applications of Trigonometry & Vectors",
            "description": "Entrance-style practice problems and concept applications.",
            "lessonsCount": 1,
            "questionsCount": 2,
            "lessons": [
              {
                "id": "les-fa09032a-a9a6-493a-ba82-c77741393f5f-top-5-2",
                "title": "Lesson: Practice and Applications of Trigonometry & Vectors",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "89552d99-793f-477f-a0d9-5d6ed3ea504f",
    "gradeLevel": 11,
    "gradeName": "Grade 11",
    "name": "Mathematics (Natural)",
    "code": "MATH-NAT",
    "stream": "NATURAL_SCIENCE",
    "icon": "📐",
    "colorHex": "#F97316",
    "chapterCount": 3,
    "chapters": [
      {
        "id": "5dd92b2d-d2ed-4a26-9abe-b19ddefe0bdd",
        "number": 1,
        "title": "Further on Relations and Functions",
        "description": "Piecewise functions, absolute value functions, and polynomial graphing.",
        "topics": [
          {
            "id": "c682454c-b9bc-494e-b666-2a321c88b7cc",
            "number": 1,
            "title": "Advanced Function Analysis",
            "description": "Symmetry, asymptotes, and graphing piecewise-defined functions.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-c682454c-b9bc-494e-b666-2a321c88b7cc",
                "title": "Lesson: Advanced Function Analysis",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "e11b9032-e3c6-4334-ba0b-e6b67737d368",
        "number": 2,
        "title": "Matrices and Determinants",
        "description": "Matrix algebra, 2x2 and 3x3 determinants, inverse matrices, and Cramer’s Rule.",
        "topics": [
          {
            "id": "3717b5ab-48ec-4df7-b4e4-257b34bb8d30",
            "number": 1,
            "title": "Matrix Operations and Linear Systems",
            "description": "Matrix multiplication, determinant computation, and solving systems.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-3717b5ab-48ec-4df7-b4e4-257b34bb8d30",
                "title": "Lesson: Matrix Operations and Linear Systems",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "137f9c74-5256-4e05-8c4c-5d03baee6cd6",
        "number": 3,
        "title": "Vectors in Two and Three Dimensions",
        "description": "Dot product, cross product, projection of vectors, and geometric applications.",
        "topics": [
          {
            "id": "292f3358-42c8-47fc-a88e-576257c12b06",
            "number": 1,
            "title": "Vector Dot and Cross Products",
            "description": "Orthogonality, angle between vectors, and work/torque vector calculations.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-292f3358-42c8-47fc-a88e-576257c12b06",
                "title": "Lesson: Vector Dot and Cross Products",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "9fce4d8b-ad0b-433e-971c-8badc4ab30e4",
    "gradeLevel": 11,
    "gradeName": "Grade 11",
    "name": "Geography",
    "code": "GEO-SOC",
    "stream": "SOCIAL_SCIENCE",
    "icon": "🌍",
    "colorHex": "#14B8A6",
    "chapterCount": 2,
    "chapters": [
      {
        "id": "2a64971e-24da-4e28-b69e-ff4afeea2498",
        "number": 1,
        "title": "The Science of Geography and Map-Reading Skills",
        "description": "Topographic map interpretation, contour analysis, gradient calculations, and scale conversions.",
        "topics": [
          {
            "id": "4995dee7-dabe-4d09-acc1-8c8eb4e21fc8",
            "number": 1,
            "title": "Contour Analysis and Relief Representation",
            "description": "Drawing cross-sections, intervisibility, and slope percent calculations.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-4995dee7-dabe-4d09-acc1-8c8eb4e21fc8",
                "title": "Lesson: Contour Analysis and Relief Representation",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "8245130c-a94f-4fa1-abff-719fedba0210",
        "number": 2,
        "title": "The Physical Environment of the Earth",
        "description": "Plate tectonics, volcanism, atmospheric circulation, ocean currents, and global pressure belts.",
        "topics": [
          {
            "id": "b199c9d1-b446-40e7-a984-f3af8f235f6b",
            "number": 1,
            "title": "Global Tectonic and Atmospheric Systems",
            "description": "Convergences, divergences, Coriolis effect, and planetary wind systems.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-b199c9d1-b446-40e7-a984-f3af8f235f6b",
                "title": "Lesson: Global Tectonic and Atmospheric Systems",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "3a35be1c-6e44-4e4f-933c-7f27b9df9daa",
    "gradeLevel": 11,
    "gradeName": "Grade 11",
    "name": "Physics",
    "code": "PHY-NAT",
    "stream": "NATURAL_SCIENCE",
    "icon": "⚡",
    "colorHex": "#6366F1",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "9e80e383-de69-4974-a433-0c4adf61961a",
        "number": 1,
        "title": "Measurement and Practical Work",
        "description": "Precision measurement, experimental uncertainty analysis, and error propagation.",
        "topics": [
          {
            "id": "b15d7363-7490-472e-90ba-b0f93e3c9ba5",
            "number": 1,
            "title": "Uncertainty and Error Propagation",
            "description": "Absolute, fractional, and percentage errors in compounding formulas.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-b15d7363-7490-472e-90ba-b0f93e3c9ba5",
                "title": "Lesson: Uncertainty and Error Propagation",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "b1cc51a1-eafb-48ca-8e08-77b5cb733a4c",
        "number": 2,
        "title": "Two-Dimensional Kinematics and Vectors",
        "description": "Vector calculus, relative velocity, and complex projectile motion.",
        "topics": [
          {
            "id": "c57f27fc-ed8f-46eb-a3e1-64c047c46749",
            "number": 1,
            "title": "Vector Components and Relative Velocity",
            "description": "Resolving vectors and frames of reference.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-c57f27fc-ed8f-46eb-a3e1-64c047c46749",
                "title": "Lesson: Vector Components and Relative Velocity",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "c63eec78-b3cc-4229-9242-bea1753076aa",
            "number": 2,
            "title": "Projectile Trajectories and Ballistics",
            "description": "Parametric motion equations on inclined planes.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-c63eec78-b3cc-4229-9242-bea1753076aa",
                "title": "Lesson: Projectile Trajectories and Ballistics",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "65f007d6-ab19-46ac-b558-a1b8006db2ee",
        "number": 3,
        "title": "Dynamics, Momentum, and Collisions",
        "description": "Linear momentum, impulse, elastic and inelastic collisions, and rocket propulsion.",
        "topics": [
          {
            "id": "65aa99fd-2929-4823-936b-2d9bf1860ae4",
            "number": 1,
            "title": "Impulse and Momentum Conservation",
            "description": "Collisions in one and two dimensions and coefficient of restitution.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-65aa99fd-2929-4823-936b-2d9bf1860ae4",
                "title": "Lesson: Impulse and Momentum Conservation",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "06dd117d-dc16-4134-a32e-0a7c5a1a38fd",
        "number": 4,
        "title": "Rotational Motion and Angular Dynamics",
        "description": "Angular kinematics, moment of inertia, rotational kinetic energy, and angular momentum.",
        "topics": [
          {
            "id": "bb44e6d0-3475-4c03-bd7b-c3ae6a7c37ce",
            "number": 1,
            "title": "Moment of Inertia and Rotational Work",
            "description": "Torque, angular acceleration, and conservation of angular momentum.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-bb44e6d0-3475-4c03-bd7b-c3ae6a7c37ce",
                "title": "Lesson: Moment of Inertia and Rotational Work",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "d2b7d285-0eff-4bb3-8ce6-9851aa885107",
    "gradeLevel": 11,
    "gradeName": "Grade 11",
    "name": "History",
    "code": "HIST-SOC",
    "stream": "SOCIAL_SCIENCE",
    "icon": "📜",
    "colorHex": "#8B5CF6",
    "chapterCount": 2,
    "chapters": [
      {
        "id": "7531fc8a-46fd-4ed1-959e-d304702633e1",
        "number": 1,
        "title": "Historiography and Historical Methodology",
        "description": "Primary and secondary sources, oral traditions, and critical analysis of historical bias.",
        "topics": [
          {
            "id": "b529d019-71b2-4b11-8d02-196d19cc868f",
            "number": 1,
            "title": "Sources and Methods of History",
            "description": "Epigraphy, numismatics, archaeology, and historical verification.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-b529d019-71b2-4b11-8d02-196d19cc868f",
                "title": "Lesson: Sources and Methods of History",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "8e12d49b-8061-4bea-a644-65c910e91b7e",
        "number": 2,
        "title": "Early Human Evolution in the Horn of Africa",
        "description": "Hominid fossil discoveries in the Afar Rift (Lucy/Dinknesh, Ardi), and Stone Age cultures.",
        "topics": [
          {
            "id": "8464a490-7dab-4268-b78c-ddf0722afe2c",
            "number": 1,
            "title": "The Cradle of Humankind: Ethiopian Discoveries",
            "description": "Australopithecus afarensis and Oldowan/Acheulean tool industries.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-8464a490-7dab-4268-b78c-ddf0722afe2c",
                "title": "Lesson: The Cradle of Humankind: Ethiopian Discoveries",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "0be5c86b-657f-434f-a0dc-3b5498bde2e0",
    "gradeLevel": 11,
    "gradeName": "Grade 11",
    "name": "Chemistry",
    "code": "CHEM-NAT",
    "stream": "NATURAL_SCIENCE",
    "icon": "⚗️",
    "colorHex": "#EC4899",
    "chapterCount": 5,
    "chapters": [
      {
        "id": "dd984b2a-d69a-4b02-a238-5b5f4274659b",
        "number": 1,
        "title": "Fundamental Concepts of Chemistry",
        "description": "Uncertainty in measurements, significant figures, and stoichiometry review.",
        "topics": [
          {
            "id": "f23b0b31-c3f8-45dd-9ad2-2ddb28ec5715",
            "number": 1,
            "title": "Precision and Stoichiometric Relationships",
            "description": "Reaction stoichiometry and gas volume relationships at STP.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-f23b0b31-c3f8-45dd-9ad2-2ddb28ec5715",
                "title": "Lesson: Precision and Stoichiometric Relationships",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "402194ee-524c-498f-8b51-3594164ff3c0",
        "number": 2,
        "title": "Atomic Structure and Periodic Table",
        "description": "Quantum numbers, orbital shapes, Aufbau principle, Hund’s rule, and Pauli exclusion.",
        "topics": [
          {
            "id": "5e5dbf0b-37e7-49ab-a6f7-29b24986663a",
            "number": 1,
            "title": "Quantum Mechanical Model of the Atom",
            "description": "Quantum numbers (n, l, ml, ms) and electron orbital configurations.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-5e5dbf0b-37e7-49ab-a6f7-29b24986663a",
                "title": "Lesson: Quantum Mechanical Model of the Atom",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "759a611d-9bcd-43d5-9d10-f82f547133c4",
        "number": 3,
        "title": "Chemical Bonding and Molecular Geometry",
        "description": "VSEPR theory, hybridization (sp, sp2, sp3), dipole moments, and molecular orbital theory.",
        "topics": [
          {
            "id": "23c596a1-4ff9-46b8-a588-d4b4e06237a6",
            "number": 1,
            "title": "VSEPR Theory and Molecular Shapes",
            "description": "Predicting molecular geometries, bond angles, and polarity.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-23c596a1-4ff9-46b8-a588-d4b4e06237a6",
                "title": "Lesson: VSEPR Theory and Molecular Shapes",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "0476c825-669c-44f4-a9ef-df22d0ad029b",
        "number": 4,
        "title": "Chemical Kinetics and Reaction Dynamics",
        "description": "Reaction rates, rate laws, order of reactions, activation energy, and collision theory.",
        "topics": [
          {
            "id": "71b52ed2-a8d9-495e-a4e5-4ac773ae170a",
            "number": 1,
            "title": "Rate Laws and Reaction Mechanisms",
            "description": "Differential and integrated rate laws, catalysts, and Arrhenius equation.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-71b52ed2-a8d9-495e-a4e5-4ac773ae170a",
                "title": "Lesson: Rate Laws and Reaction Mechanisms",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "218595d0-cc3a-404d-8946-62352aca7cea",
        "number": 5,
        "title": "Chemical Equilibrium and Le Chatelier’s Principle",
        "description": "Equilibrium constant (Kc, Kp), reaction quotient (Q), and shifting equilibria.",
        "topics": [
          {
            "id": "a1ab407d-7130-4ff6-8727-6ba2deee9c17",
            "number": 1,
            "title": "Equilibrium Constants and Shifts",
            "description": "Calculations with Kc and Le Chatelier’s response to stress.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-a1ab407d-7130-4ff6-8727-6ba2deee9c17",
                "title": "Lesson: Equilibrium Constants and Shifts",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "276021ec-2b52-432e-a85f-7a2a836f3e9e",
    "gradeLevel": 11,
    "gradeName": "Grade 11",
    "name": "Biology",
    "code": "BIO-NAT",
    "stream": "NATURAL_SCIENCE",
    "icon": "🧬",
    "colorHex": "#10B981",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "981eca8b-01ae-423f-bc43-0abea10afbed",
        "number": 1,
        "title": "The Science of Biology and Research Tools",
        "description": "Biological methodology, electron microscopy, and bio-informatics.",
        "topics": [
          {
            "id": "cee2b684-30ab-48f5-ba72-ed917794a69e",
            "number": 1,
            "title": "Advanced Research Techniques in Biology",
            "description": "Fractionation, chromatography, and spectrophotometry.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-cee2b684-30ab-48f5-ba72-ed917794a69e",
                "title": "Lesson: Advanced Research Techniques in Biology",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "2cc49129-2a71-46b2-9a04-40e09f12f61b",
        "number": 2,
        "title": "Biochemical Molecules of Life",
        "description": "Carbohydrates, lipids, proteins (structure and bonds), nucleic acids, and vitamins.",
        "topics": [
          {
            "id": "ba356923-50f1-4773-b5cc-30804711f96b",
            "number": 1,
            "title": "Macromolecular Structure and Synthesis",
            "description": "Condensation reactions, peptide bonds, and phosphodiester linkages.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-ba356923-50f1-4773-b5cc-30804711f96b",
                "title": "Lesson: Macromolecular Structure and Synthesis",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "70e9039a-3d70-49ce-ba76-407c81104b53",
        "number": 3,
        "title": "Cellular Respiration and Energy Transformation",
        "description": "Glycolysis, Krebs cycle, electron transport chain, ATP synthase, and anaerobic pathways.",
        "topics": [
          {
            "id": "e165895b-34e1-4874-848f-5fec61b3fdc4",
            "number": 1,
            "title": "Aerobic Respiration Pathways",
            "description": "Substrate-level phosphorylation and chemiosmotic ATP synthesis in mitochondria.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-e165895b-34e1-4874-848f-5fec61b3fdc4",
                "title": "Lesson: Aerobic Respiration Pathways",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "a69790da-dda1-4990-b914-16058a79e7b4",
            "number": 2,
            "title": "Fermentation and Anaerobic Respiration",
            "description": "Lactic acid and alcoholic fermentation in cells.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-a69790da-dda1-4990-b914-16058a79e7b4",
                "title": "Lesson: Fermentation and Anaerobic Respiration",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "b1e87a0a-f503-46ac-b5bb-03fe2055a6f1",
        "number": 4,
        "title": "Photosynthesis and Plant Metabolism",
        "description": "Light-dependent reactions, Calvin cycle, C3/C4 pathways, and chlorophyll pigments.",
        "topics": [
          {
            "id": "91a7840b-f6f2-4c34-b9d0-52a6a3aeaba7",
            "number": 1,
            "title": "Light Reactions and Photophosphorylation",
            "description": "Photosystems I and II, photolysis of water, and NADPH generation.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-91a7840b-f6f2-4c34-b9d0-52a6a3aeaba7",
                "title": "Lesson: Light Reactions and Photophosphorylation",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "0356ab09-ff94-40ba-af1c-ed92e8ff00ed",
            "number": 2,
            "title": "Carbon Fixation and RuBisCO",
            "description": "Calvin cycle steps and photosynthetic limiting factors.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-0356ab09-ff94-40ba-af1c-ed92e8ff00ed",
                "title": "Lesson: Carbon Fixation and RuBisCO",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "f6a2a583-ec6c-44c0-8278-25682dc84f3b",
    "gradeLevel": 11,
    "gradeName": "Grade 11",
    "name": "Economics",
    "code": "ECON-SOC",
    "stream": "SOCIAL_SCIENCE",
    "icon": "💹",
    "colorHex": "#EAB308",
    "chapterCount": 2,
    "chapters": [
      {
        "id": "9ac0b9e6-4570-4052-a2c3-68ecc93e5623",
        "number": 1,
        "title": "Elasticity of Demand and Supply",
        "description": "Price elasticity of demand (PED), income elasticity (YED), and cross-price elasticity (XED).",
        "topics": [
          {
            "id": "91c950a0-7801-463a-9988-8eb513c8191d",
            "number": 1,
            "title": "Elasticity Calculations and Revenue Impact",
            "description": "Point elasticity, arc elasticity, and total revenue test.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-91c950a0-7801-463a-9988-8eb513c8191d",
                "title": "Lesson: Elasticity Calculations and Revenue Impact",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "4c0295c6-5af4-4fcd-b00e-8f0dd1cef269",
        "number": 2,
        "title": "Theory of the Firm and Profit Maximization",
        "description": "Marginal revenue equals marginal cost (MR = MC) rule across competitive and imperfect markets.",
        "topics": [
          {
            "id": "be78d2e8-8097-4e80-95dd-346742f114af",
            "number": 1,
            "title": "Profit Maximization Conditions",
            "description": "Short-run shutdown point and long-run break-even point of the firm.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-be78d2e8-8097-4e80-95dd-346742f114af",
                "title": "Lesson: Profit Maximization Conditions",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "2dd7cf2c-6b58-482f-8cdc-5b15496fd602",
    "gradeLevel": 12,
    "gradeName": "Grade 12",
    "name": "English",
    "code": "ENG-NAT",
    "stream": "NATURAL_SCIENCE",
    "icon": "📖",
    "colorHex": "#06B6D4",
    "chapterCount": 2,
    "chapters": [
      {
        "id": "d36c3b39-1596-4868-8d5c-dfa8cd45b22e",
        "number": 1,
        "title": "Advanced Syntax & Conditionals",
        "description": "Conditional clauses (Type 1, 2, 3), inverted conditionals, and academic discourse markers.",
        "topics": [
          {
            "id": "b2fd8d53-b28a-45dd-875e-5ea5db55fe63",
            "number": 1,
            "title": "Conditional Sentences (Types II & III)",
            "description": "Unreal present and hypothetical past situations.",
            "lessonsCount": 1,
            "questionsCount": 36,
            "lessons": [
              {
                "id": "les-b2fd8d53-b28a-45dd-875e-5ea5db55fe63",
                "title": "Lesson: Conditional Sentences (Types II & III)",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "7d990611-20c0-4517-9278-fe1a165dfeb2",
            "number": 2,
            "title": "Inverted Conditionals and Subjunctive Mood",
            "description": "Had he known, were they to act, should you need, and formal academic syntax.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-7d990611-20c0-4517-9278-fe1a165dfeb2",
                "title": "Lesson: Inverted Conditionals and Subjunctive Mood",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "eb9675af-b0d0-4bff-ae61-457ff3a9b532",
        "number": 2,
        "title": "University Entrance Exam (EUEE) Language Mastery",
        "description": "High-frequency academic vocabulary, idioms, reading comprehension under timed constraints.",
        "topics": [
          {
            "id": "b52a3621-9837-4f27-9d19-dd0c9843310a",
            "number": 1,
            "title": "Vocabulary and Context Clues in EUEE Tests",
            "description": "Collocations, phrasal verbs, prefixes, and reading passage strategies.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-b52a3621-9837-4f27-9d19-dd0c9843310a",
                "title": "Lesson: Vocabulary and Context Clues in EUEE Tests",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "233f0e0f-b198-4df7-a3a9-6157d553912a",
    "gradeLevel": 12,
    "gradeName": "Grade 12",
    "name": "English",
    "code": "ENG-SOC",
    "stream": "SOCIAL_SCIENCE",
    "icon": "📖",
    "colorHex": "#06B6D4",
    "chapterCount": 1,
    "chapters": [
      {
        "id": "33c10a6f-eba1-4664-9c74-bbca72396bd2",
        "number": 1,
        "title": "English National Examination Review",
        "description": "Comprehensive review and practice for English University Entrance Exam.",
        "topics": [
          {
            "id": "f8192717-8eaf-49b4-9cd2-2cd8634157dc",
            "number": 1,
            "title": "English EUEE Comprehensive Topics",
            "description": null,
            "lessonsCount": 1,
            "questionsCount": 25,
            "lessons": [
              {
                "id": "les-f8192717-8eaf-49b4-9cd2-2cd8634157dc",
                "title": "Lesson: English EUEE Comprehensive Topics",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "0e77fe96-42e0-4c0a-ba26-42939837973e",
    "gradeLevel": 12,
    "gradeName": "Grade 12",
    "name": "Mathematics (Social)",
    "code": "MATH-SOC",
    "stream": "SOCIAL_SCIENCE",
    "icon": "📐",
    "colorHex": "#F97316",
    "chapterCount": 1,
    "chapters": [
      {
        "id": "51be9e91-436c-43d6-b7d1-741c8338b907",
        "number": 1,
        "title": "Mathematics (Social) National Examination Review",
        "description": "Comprehensive review and practice for Mathematics (Social) University Entrance Exam.",
        "topics": [
          {
            "id": "1f3d733b-dc17-4c37-8f62-3fd2a5f0b65d",
            "number": 1,
            "title": "Mathematics (Social) EUEE Comprehensive Topics",
            "description": null,
            "lessonsCount": 1,
            "questionsCount": 25,
            "lessons": [
              {
                "id": "les-1f3d733b-dc17-4c37-8f62-3fd2a5f0b65d",
                "title": "Lesson: Mathematics (Social) EUEE Comprehensive Topics",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "9bd8d7c0-1333-4085-8343-78ff497a5208",
    "gradeLevel": 12,
    "gradeName": "Grade 12",
    "name": "Mathematics (Natural)",
    "code": "MATH-NAT",
    "stream": "NATURAL_SCIENCE",
    "icon": "📐",
    "colorHex": "#F97316",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "8eb76f8a-be4f-4c59-a66f-c1c0c092a3f2",
        "number": 1,
        "title": "Sequences and Series",
        "description": "Arithmetic progressions (AP), geometric progressions (GP), sigma notation, and infinite geometric series.",
        "topics": [
          {
            "id": "928b31e3-0cdd-49c5-b713-2dd506894b44",
            "number": 1,
            "title": "Arithmetic and Geometric Progressions",
            "description": "nth terms, partial sums, and convergence of infinite series.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-928b31e3-0cdd-49c5-b713-2dd506894b44",
                "title": "Lesson: Arithmetic and Geometric Progressions",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "6d052c0f-b386-4c33-b9c1-61dc7ebf5b18",
        "number": 2,
        "title": "Introduction to Differential Calculus",
        "description": "Limits of algebraic functions, continuity, derivatives, and rates of change.",
        "topics": [
          {
            "id": "96bc6031-f45c-495b-9c7f-9d9272af1125",
            "number": 1,
            "title": "Limits of Functions and Continuity",
            "description": "Indeterminate forms 0/0, rationalization, and algebraic limit laws.",
            "lessonsCount": 1,
            "questionsCount": 26,
            "lessons": [
              {
                "id": "les-96bc6031-f45c-495b-9c7f-9d9272af1125",
                "title": "Lesson: Limits of Functions and Continuity",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "48d0dd22-e43d-4d75-a33f-bd144fb76b7b",
            "number": 2,
            "title": "The Derivative and Differentiation Rules",
            "description": "Power, product, quotient, and chain rules for derivatives.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-48d0dd22-e43d-4d75-a33f-bd144fb76b7b",
                "title": "Lesson: The Derivative and Differentiation Rules",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "f14b080e-f721-480f-9236-d54825e614e4",
        "number": 3,
        "title": "Applications of Differential Calculus",
        "description": "Tangent and normal lines, critical points, local extrema, concavity, and optimization.",
        "topics": [
          {
            "id": "1c26031a-5875-4460-b47a-4d1ec6c97ca7",
            "number": 1,
            "title": "Extrema and Optimization Problems",
            "description": "First and second derivative tests, curve sketching, and applied optimization.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-1c26031a-5875-4460-b47a-4d1ec6c97ca7",
                "title": "Lesson: Extrema and Optimization Problems",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "a9bbe955-61dd-45ba-a3eb-51776a82985c",
        "number": 4,
        "title": "Integral Calculus and Applications",
        "description": "Indefinite integrals, substitution method, definite integrals, and area under curves.",
        "topics": [
          {
            "id": "54be3d44-39fb-41c8-9514-e7d13af994ab",
            "number": 1,
            "title": "Techniques of Integration",
            "description": "Antiderivatives, u-substitution, and Fundamental Theorem of Calculus.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-54be3d44-39fb-41c8-9514-e7d13af994ab",
                "title": "Lesson: Techniques of Integration",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "80433992-4ae6-44c6-a524-5099a517dc63",
    "gradeLevel": 12,
    "gradeName": "Grade 12",
    "name": "Geography",
    "code": "GEO-SOC",
    "stream": "SOCIAL_SCIENCE",
    "icon": "🌍",
    "colorHex": "#14B8A6",
    "chapterCount": 3,
    "chapters": [
      {
        "id": "5083ebad-5886-44a4-9209-23993fe9eb3f",
        "number": 1,
        "title": "Geographic Information Systems (GIS) and Remote Sensing",
        "description": "Spatial data, raster vs vector formats, satellite imagery interpretation, and GPS applications.",
        "topics": [
          {
            "id": "2d37a0a3-4ab6-407c-8b1c-f318d8fe9112",
            "number": 1,
            "title": "Fundamentals of GIS and Remote Sensing",
            "description": "Data layers, spatial querying, land-use mapping, and environmental monitoring.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-2d37a0a3-4ab6-407c-8b1c-f318d8fe9112",
                "title": "Lesson: Fundamentals of GIS and Remote Sensing",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "2fb8e761-f0cf-4065-bcc1-31f4ebe976ec",
        "number": 2,
        "title": "Drainage Systems & Water Resources of Ethiopia",
        "description": "Major river basins (Abay, Awash, Omo-Gibe, Baro), transboundary hydrology, and dam projects.",
        "topics": [
          {
            "id": "e8677ea4-4469-4ae5-9fb5-384eced02dc9",
            "number": 1,
            "title": "Drainage Basins & Transboundary Hydrology",
            "description": "The Mediterranean, Indian Ocean, and Inland drainage systems.",
            "lessonsCount": 1,
            "questionsCount": 26,
            "lessons": [
              {
                "id": "les-e8677ea4-4469-4ae5-9fb5-384eced02dc9",
                "title": "Lesson: Drainage Basins & Transboundary Hydrology",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "0795aa4b-1306-45f7-8b6f-ed632c6b7541",
            "number": 2,
            "title": "The Grand Ethiopian Renaissance Dam (GERD)",
            "description": "Hydro-electric engineering, Nile basin geopolitics, and regional energy export.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-0795aa4b-1306-45f7-8b6f-ed632c6b7541",
                "title": "Lesson: The Grand Ethiopian Renaissance Dam (GERD)",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "c6e31774-305b-4069-b821-0fd7340aef01",
        "number": 3,
        "title": "Contemporary Economic Development in Ethiopia",
        "description": "Industrial parks, renewable energy initiatives, foreign trade balance, and regional integration.",
        "topics": [
          {
            "id": "3a9d9125-5f05-4098-8427-b54fc97d1746",
            "number": 1,
            "title": "Industrialization and Export Trade Dynamics",
            "description": "Import-substitution, coffee exports, AfCFTA, and regional integration.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-3a9d9125-5f05-4098-8427-b54fc97d1746",
                "title": "Lesson: Industrialization and Export Trade Dynamics",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "e792a5b7-9d3e-4df1-9292-2ea555e51671",
    "gradeLevel": 12,
    "gradeName": "Grade 12",
    "name": "Physics",
    "code": "PHY-NAT",
    "stream": "NATURAL_SCIENCE",
    "icon": "⚡",
    "colorHex": "#6366F1",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "c0540170-1891-4d18-8ad6-b24121e39567",
        "number": 1,
        "title": "Thermodynamics & Heat Engines",
        "description": "First & Second Laws of Thermodynamics, Carnot efficiency, and thermal cycles.",
        "topics": [
          {
            "id": "57bed952-1d74-4d3d-8672-a4df9044c204",
            "number": 1,
            "title": "First Law of Thermodynamics & Carnot Cycles",
            "description": "Internal energy, isobaric, isochoric, adiabatic processes and efficiency.",
            "lessonsCount": 1,
            "questionsCount": 26,
            "lessons": [
              {
                "id": "les-57bed952-1d74-4d3d-8672-a4df9044c204",
                "title": "Lesson: First Law of Thermodynamics & Carnot Cycles",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "04c747ab-8dde-499d-90a4-6bc445dbaffb",
            "number": 2,
            "title": "Second Law of Thermodynamics & Entropy",
            "description": "Entropy changes, heat pumps, and thermodynamic irreversibility.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-04c747ab-8dde-499d-90a4-6bc445dbaffb",
                "title": "Lesson: Second Law of Thermodynamics & Entropy",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "c9d362f8-ec69-417b-b66c-2a655a79e1ee",
        "number": 2,
        "title": "Electromagnetism & Wave Optics",
        "description": "Magnetic fields, induction, Maxwell equations, and wave interference.",
        "topics": [
          {
            "id": "0d814b60-623e-4d59-8c1c-f0c252713b2f",
            "number": 1,
            "title": "Electromagnetic Induction & Faraday’s Law",
            "description": "Induced EMF, Lenz’s law, magnetic flux, and alternating current generators.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-0d814b60-623e-4d59-8c1c-f0c252713b2f",
                "title": "Lesson: Electromagnetic Induction & Faraday’s Law",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "b86a9d3e-c4ac-4f5c-abd3-b8888ded1312",
            "number": 2,
            "title": "Wave Optics: Interference and Diffraction",
            "description": "Young’s double-slit experiment, diffraction gratings, and polarization.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-b86a9d3e-c4ac-4f5c-abd3-b8888ded1312",
                "title": "Lesson: Wave Optics: Interference and Diffraction",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "981acd78-fd63-4d11-bf22-d204e848566e",
        "number": 3,
        "title": "Electrostatics & Electric Potential Fields",
        "description": "Coulomb forces, Gauss’s law, electric potential distributions, and dielectric materials.",
        "topics": [
          {
            "id": "e1bbfc8f-e3d2-4236-b605-98af32eec6a6",
            "number": 1,
            "title": "Gauss’s Law and Flux",
            "description": "Electric flux through Gaussian surfaces and symmetric charge distributions.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-e1bbfc8f-e3d2-4236-b605-98af32eec6a6",
                "title": "Lesson: Gauss’s Law and Flux",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "d3427406-fd68-48cf-8cba-7cfc28b0ee4e",
        "number": 4,
        "title": "Modern Physics and Quantum Mechanics",
        "description": "Photoelectric effect, de Broglie wavelength, Bohr atomic model, and nuclear binding energy.",
        "topics": [
          {
            "id": "02099790-e088-41fa-bda2-3390f8e47e2e",
            "number": 1,
            "title": "Photoelectric Effect and Photons",
            "description": "Work function, threshold frequency, and Einstein’s photoelectric equation.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-02099790-e088-41fa-bda2-3390f8e47e2e",
                "title": "Lesson: Photoelectric Effect and Photons",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "6008e2e9-e14b-47d7-b767-2ef4ed7f09a0",
            "number": 2,
            "title": "Nuclear Physics and Radioactivity",
            "description": "Alpha, beta, gamma decay, half-life, and mass-energy equivalence E = mc².",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-6008e2e9-e14b-47d7-b767-2ef4ed7f09a0",
                "title": "Lesson: Nuclear Physics and Radioactivity",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "3f733c02-97f9-4371-9519-268e6cab9cd9",
    "gradeLevel": 12,
    "gradeName": "Grade 12",
    "name": "History",
    "code": "HIST-SOC",
    "stream": "SOCIAL_SCIENCE",
    "icon": "📜",
    "colorHex": "#8B5CF6",
    "chapterCount": 3,
    "chapters": [
      {
        "id": "a593141a-fb34-44cc-8d2b-1e6a9b7b76e5",
        "number": 1,
        "title": "State Formation & Resistance to Colonialism",
        "description": "Emperor Tewodros II, Yohannes IV, Menelik II, the Treaty of Wuchale, and the Battle of Adwa.",
        "topics": [
          {
            "id": "8f94a8bb-856f-45cf-906b-0806b9b809de",
            "number": 1,
            "title": "The Battle of Adwa & Anti-Colonial Victory",
            "description": "Strategic military mobilization, diplomatic maneuvers, and global anti-colonial significance.",
            "lessonsCount": 1,
            "questionsCount": 26,
            "lessons": [
              {
                "id": "les-8f94a8bb-856f-45cf-906b-0806b9b809de",
                "title": "Lesson: The Battle of Adwa & Anti-Colonial Victory",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "6627ff86-9f21-45cd-a6c8-91b7520d52e4",
        "number": 2,
        "title": "The Italian Occupation and Patriotic Resistance (1936–1941)",
        "description": "Fascist invasion, the League of Nations failure, patriotic guerrilla struggle (Arbegnoch), and liberation.",
        "topics": [
          {
            "id": "e5cf3630-db49-42ab-bc0e-dcf893b3af1a",
            "number": 1,
            "title": "The Patriotic Resistance Movement",
            "description": "Underground networks, Black Lion movement, and the victory of May 5, 1941.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-e5cf3630-db49-42ab-bc0e-dcf893b3af1a",
                "title": "Lesson: The Patriotic Resistance Movement",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "0187d363-b594-46f4-bd41-93e6dd239aa8",
        "number": 3,
        "title": "The 1974 Ethiopian Popular Revolution and the Derg",
        "description": "Social protests of 1974, deposition of Haile Selassie, land reform, the Red Terror, and the Ethio-Somali war.",
        "topics": [
          {
            "id": "6b1cd033-661f-4e7d-a7a9-93bd69b891f8",
            "number": 1,
            "title": "The February 1974 Popular Revolution",
            "description": "Taxi strikes, military mutinies, student movements, and establishment of the Derg.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-6b1cd033-661f-4e7d-a7a9-93bd69b891f8",
                "title": "Lesson: The February 1974 Popular Revolution",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "c0db6335-812c-48f9-8c2a-12bf9b613eba",
            "number": 2,
            "title": "Socialist Reforms and Conflicts of the Derg Era",
            "description": "Nationalization of rural land, the Red Terror, civil war, and the fall of the Derg in 1991.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-c0db6335-812c-48f9-8c2a-12bf9b613eba",
                "title": "Lesson: Socialist Reforms and Conflicts of the Derg Era",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "c67b556b-e8e4-4d43-a8a2-4a87c24dafde",
    "gradeLevel": 12,
    "gradeName": "Grade 12",
    "name": "Chemistry",
    "code": "CHEM-NAT",
    "stream": "NATURAL_SCIENCE",
    "icon": "⚗️",
    "colorHex": "#EC4899",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "9389ba18-4b40-4006-8221-14f7560bfa61",
        "number": 1,
        "title": "Solutions and Colligative Properties",
        "description": "Raoult’s law, vapor pressure lowering, boiling point elevation, and osmotic pressure.",
        "topics": [
          {
            "id": "2d1eace3-162c-45de-b1bb-9f6b839ff169",
            "number": 1,
            "title": "Colligative Properties of Non-Electrolytes",
            "description": "Boiling point elevation, freezing point depression, and van ’t Hoff factor.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-2d1eace3-162c-45de-b1bb-9f6b839ff169",
                "title": "Lesson: Colligative Properties of Non-Electrolytes",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "5454793e-907c-49be-a669-512ea004b1fb",
        "number": 2,
        "title": "Acid-Base Equilibria & Titrations",
        "description": "Bronsted-Lowry/Lewis acids, Ka, Kb, buffer solutions, Henderson-Hasselbalch, and titrations.",
        "topics": [
          {
            "id": "3c86c2be-5e12-43ef-9554-75831cbf7019",
            "number": 1,
            "title": "Acid-Base Dissociation Constants & Buffers",
            "description": "Weak acid/base equilibria, common ion effect, and buffer preparation.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-3c86c2be-5e12-43ef-9554-75831cbf7019",
                "title": "Lesson: Acid-Base Dissociation Constants & Buffers",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "9ea945ab-f265-4a71-930e-1df7be0f77e7",
            "number": 2,
            "title": "Acid-Base Neutralization & pH Curves",
            "description": "Titration curves, indicators, and equivalence point calculations.",
            "lessonsCount": 1,
            "questionsCount": 38,
            "lessons": [
              {
                "id": "les-9ea945ab-f265-4a71-930e-1df7be0f77e7",
                "title": "Lesson: Acid-Base Neutralization & pH Curves",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "423ff180-ce80-45b7-a79c-863ea761fc0e",
        "number": 3,
        "title": "Electrochemistry and Redox Equilibria",
        "description": "Galvanic and electrolytic cells, standard electrode potentials (E°), Nernst equation, and batteries.",
        "topics": [
          {
            "id": "c7ddb9c5-6450-4b9d-8e96-d2bc3af0093d",
            "number": 1,
            "title": "Galvanic Cells and Standard Cell Potential",
            "description": "Anode/cathode half-reactions, salt bridges, and cell electromotive force.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-c7ddb9c5-6450-4b9d-8e96-d2bc3af0093d",
                "title": "Lesson: Galvanic Cells and Standard Cell Potential",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "126e67ef-8030-4a5b-9590-e16a180d6021",
            "number": 2,
            "title": "Electrolysis and Faraday’s Laws of Electrolysis",
            "description": "Quantitative electroplating, commercial extraction of aluminum and chlor-alkali.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-126e67ef-8030-4a5b-9590-e16a180d6021",
                "title": "Lesson: Electrolysis and Faraday’s Laws of Electrolysis",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "52774abf-dfd8-4d3b-a282-f78ffb7fcbe8",
        "number": 4,
        "title": "Organic Chemistry: Functional Groups and Polymers",
        "description": "Alcohols, aldehydes, ketones, carboxylic acids, esters, and synthetic polymers.",
        "topics": [
          {
            "id": "bab07133-5ed8-4bd2-a5ce-561da0ef8207",
            "number": 1,
            "title": "Oxygenated Organic Functional Groups",
            "description": "Synthesis and characteristic reactions of alcohols, esters, and carboxylic acids.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-bab07133-5ed8-4bd2-a5ce-561da0ef8207",
                "title": "Lesson: Oxygenated Organic Functional Groups",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "14606348-4a4c-48f8-b1b3-24164a91d23f",
    "gradeLevel": 12,
    "gradeName": "Grade 12",
    "name": "Economics",
    "code": "ECON-SOC",
    "stream": "SOCIAL_SCIENCE",
    "icon": "💹",
    "colorHex": "#EAB308",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "c90b16a9-c323-49cf-b6cb-ac0beb743487",
        "number": 1,
        "title": "National Income Accounting & Macroeconomics",
        "description": "Gross Domestic Product (GDP), Gross National Product (GNP), expenditure, income, and output approaches.",
        "topics": [
          {
            "id": "7327aecc-8f6c-457e-ac41-5e18b4bcb74e",
            "number": 1,
            "title": "Gross Domestic Product & National Output Measures",
            "description": "Nominal vs Real GDP, GDP deflator, and circular flow of macroeconomic income.",
            "lessonsCount": 1,
            "questionsCount": 16,
            "lessons": [
              {
                "id": "les-7327aecc-8f6c-457e-ac41-5e18b4bcb74e",
                "title": "Lesson: Gross Domestic Product & National Output Measures",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "a4c8aa1d-e567-42dd-b9f2-265af1785a50",
            "number": 2,
            "title": "Measuring National Income and Welfare Limits",
            "description": "Expenditure approach (C + I + G + NX), personal disposable income, and HDI.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-a4c8aa1d-e567-42dd-b9f2-265af1785a50",
                "title": "Lesson: Measuring National Income and Welfare Limits",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "d3240b36-2eec-4849-987d-ac43f40bab33",
        "number": 2,
        "title": "Macroeconomic Equilibrium: Aggregate Demand and Supply",
        "description": "Classical vs Keynesian views, AD curve shifts, AS curve in short and long run, and macroeconomic gaps.",
        "topics": [
          {
            "id": "a8b44428-169c-4b7c-996f-544e70b71663",
            "number": 1,
            "title": "Aggregate Demand and Supply Dynamics",
            "description": "Inflationary gaps, recessionary gaps, and fiscal stabilization policies.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-a8b44428-169c-4b7c-996f-544e70b71663",
                "title": "Lesson: Aggregate Demand and Supply Dynamics",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "00bf5576-fcf5-4e91-b558-ed252dc098fc",
        "number": 3,
        "title": "Fiscal Policy, Monetary Policy, and Public Finance",
        "description": "Government taxation, budget deficits, central bank open-market operations, reserve requirements, and money supply.",
        "topics": [
          {
            "id": "c244f60b-6c57-46f9-8cf0-27131b3e20cb",
            "number": 1,
            "title": "Instruments of Fiscal and Monetary Policy",
            "description": "Automatic stabilizers, money multipliers, and fighting stagflation.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-c244f60b-6c57-46f9-8cf0-27131b3e20cb",
                "title": "Lesson: Instruments of Fiscal and Monetary Policy",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "67fcab0c-42cd-454a-8532-82519fe2d13f",
        "number": 4,
        "title": "International Trade and Economic Development in Ethiopia",
        "description": "Comparative advantage, tariffs, foreign exchange rates, debt sustainability, and homegrown economic reform.",
        "topics": [
          {
            "id": "d1ee4ab1-7589-4342-8c31-e46fee030220",
            "number": 1,
            "title": "Trade Balances and Ethiopian Economic Policies",
            "description": "Exchange rate regimes, balance of payments (BOP), and agricultural export promotion.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-d1ee4ab1-7589-4342-8c31-e46fee030220",
                "title": "Lesson: Trade Balances and Ethiopian Economic Policies",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "735c0b80-4417-4bce-b6e5-8e1e6dc5ce74",
    "gradeLevel": 12,
    "gradeName": "Grade 12",
    "name": "Biology",
    "code": "BIO-NAT",
    "stream": "NATURAL_SCIENCE",
    "icon": "🧬",
    "colorHex": "#10B981",
    "chapterCount": 4,
    "chapters": [
      {
        "id": "986ffc21-3a68-49e0-9263-d4cba7472daa",
        "number": 1,
        "title": "Molecular Genetics and Protein Synthesis",
        "description": "DNA replication, transcription, RNA processing, translation, and gene regulation.",
        "topics": [
          {
            "id": "a2a52f49-b4a9-492c-a0fa-76d16067d830",
            "number": 1,
            "title": "DNA Replication Mechanisms",
            "description": "Helicase, DNA polymerase, Okazaki fragments, and semiconservative replication.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-a2a52f49-b4a9-492c-a0fa-76d16067d830",
                "title": "Lesson: DNA Replication Mechanisms",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "6259a9c1-e807-47f0-8ac9-25c628c4508b",
            "number": 2,
            "title": "Transcription and Translation",
            "description": "Genetic code, codons, tRNA anticodons, and ribosome polypeptide assembly.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-6259a9c1-e807-47f0-8ac9-25c628c4508b",
                "title": "Lesson: Transcription and Translation",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "0bb2a674-722e-40db-af95-61b1f219be0a",
        "number": 2,
        "title": "Enzymes and Cellular Metabolism",
        "description": "Enzyme catalysis, activation energy, competitive/non-competitive inhibition, and metabolic pathways.",
        "topics": [
          {
            "id": "a8d399f0-6a60-42af-a9dd-84aa04b28c50",
            "number": 1,
            "title": "Enzyme Kinetics & Catalytic Mechanisms",
            "description": "Effects of temperature, pH, substrate concentration on enzymatic velocity.",
            "lessonsCount": 1,
            "questionsCount": 36,
            "lessons": [
              {
                "id": "les-a8d399f0-6a60-42af-a9dd-84aa04b28c50",
                "title": "Lesson: Enzyme Kinetics & Catalytic Mechanisms",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          },
          {
            "id": "bfce5f87-73c1-4bc0-b308-89f4a401e377",
            "number": 2,
            "title": "Enzyme Regulation and Allosteric Control",
            "description": "Feedback inhibition and coenzymes.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-bfce5f87-73c1-4bc0-b308-89f4a401e377",
                "title": "Lesson: Enzyme Regulation and Allosteric Control",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "4f4f7f6a-c568-4a2c-bcf8-caa0b1e29e79",
        "number": 3,
        "title": "Homeostasis and Endocrine Coordination",
        "description": "Negative feedback, thermoregulation, blood glucose regulation, and osmoregulation.",
        "topics": [
          {
            "id": "0a692c27-4068-4cc9-88e3-45ba43a914c4",
            "number": 1,
            "title": "Hormonal Homeostasis in Humans",
            "description": "Insulin, glucagon, ADH, and kidney osmoregulation.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-0a692c27-4068-4cc9-88e3-45ba43a914c4",
                "title": "Lesson: Hormonal Homeostasis in Humans",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "449260dd-26e9-46f3-86b7-0d92d40c20a1",
        "number": 4,
        "title": "Evolutionary Biology and Speciation",
        "description": "Darwinian natural selection, evidence for evolution, population genetics, and speciation.",
        "topics": [
          {
            "id": "66103d7d-29d0-4618-8871-94a76ff297b0",
            "number": 1,
            "title": "Mechanisms of Natural Selection",
            "description": "Genetic variation, Hardy-Weinberg equilibrium, and reproductive isolation.",
            "lessonsCount": 1,
            "questionsCount": 0,
            "lessons": [
              {
                "id": "les-66103d7d-29d0-4618-8871-94a76ff297b0",
                "title": "Lesson: Mechanisms of Natural Selection",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "64fc5d1f-8894-4214-aaf6-03f341582873",
    "gradeLevel": 12,
    "gradeName": "Grade 12",
    "name": "Scholastic Aptitude",
    "code": "APT-SOC",
    "stream": "SOCIAL_SCIENCE",
    "icon": "🧠",
    "colorHex": "#D97706",
    "chapterCount": 1,
    "chapters": [
      {
        "id": "de2ca36f-a4d7-4df8-9278-cd3163af4dec",
        "number": 1,
        "title": "Scholastic Aptitude National Examination Review",
        "description": "Comprehensive review and practice for Scholastic Aptitude University Entrance Exam.",
        "topics": [
          {
            "id": "00f0442c-d858-4e3f-a119-94c749d56072",
            "number": 1,
            "title": "Scholastic Aptitude EUEE Comprehensive Topics",
            "description": null,
            "lessonsCount": 1,
            "questionsCount": 25,
            "lessons": [
              {
                "id": "les-00f0442c-d858-4e3f-a119-94c749d56072",
                "title": "Lesson: Scholastic Aptitude EUEE Comprehensive Topics",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "26d8e0e1-541d-440f-ad71-4b04c8540759",
    "gradeLevel": 12,
    "gradeName": "Grade 12",
    "name": "Scholastic Aptitude",
    "code": "APT-NAT",
    "stream": "NATURAL_SCIENCE",
    "icon": "🧠",
    "colorHex": "#0284C7",
    "chapterCount": 7,
    "chapters": [
      {
        "id": "5ba4afeb-cad3-499f-9e29-db3507fa46f3",
        "number": 1,
        "title": "Scholastic Aptitude National Examination Review",
        "description": "Comprehensive review and practice for Scholastic Aptitude University Entrance Exam.",
        "topics": [
          {
            "id": "5ba4afeb-cad3-499f-9e29-db3507fa46f3-top-1",
            "number": 1,
            "title": "Core Principles of Scholastic Aptitude National Examination Review",
            "description": "Detailed study unit for Ethiopian national curriculum.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-5ba4afeb-cad3-499f-9e29-db3507fa46f3-top-1",
                "title": "Lesson: Core Principles of Scholastic Aptitude National Examination Review",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "d7f9bbcc-af99-4dc2-9870-81244e705662",
        "number": 1,
        "title": "Scholastic Aptitude National Examination Review",
        "description": "Comprehensive review and practice for Scholastic Aptitude University Entrance Exam.",
        "topics": [
          {
            "id": "d7f9bbcc-af99-4dc2-9870-81244e705662-top-1",
            "number": 1,
            "title": "Core Principles of Scholastic Aptitude National Examination Review",
            "description": "Detailed study unit for Ethiopian national curriculum.",
            "lessonsCount": 1,
            "questionsCount": 1,
            "lessons": [
              {
                "id": "les-d7f9bbcc-af99-4dc2-9870-81244e705662-top-1",
                "title": "Lesson: Core Principles of Scholastic Aptitude National Examination Review",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "78138fde-c7f9-47a6-a2f3-3e13fc0d9605",
        "number": 1,
        "title": "Scholastic Aptitude National Examination Review",
        "description": "Comprehensive review and practice for Scholastic Aptitude University Entrance Exam.",
        "topics": [
          {
            "id": "74aafd7c-81e0-4752-8b32-45fa56514959",
            "number": 1,
            "title": "Scholastic Aptitude EUEE Comprehensive Topics",
            "description": null,
            "lessonsCount": 1,
            "questionsCount": 5,
            "lessons": [
              {
                "id": "les-74aafd7c-81e0-4752-8b32-45fa56514959",
                "title": "Lesson: Scholastic Aptitude EUEE Comprehensive Topics",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "70a806ee-323b-4427-9e07-ad697e0797bd",
        "number": 1,
        "title": "Scholastic Aptitude National Examination Review",
        "description": "Comprehensive review and practice for Scholastic Aptitude University Entrance Exam.",
        "topics": [
          {
            "id": "d8710140-0f14-4354-a430-5de5948e82de",
            "number": 1,
            "title": "Scholastic Aptitude EUEE Comprehensive Topics",
            "description": null,
            "lessonsCount": 1,
            "questionsCount": 5,
            "lessons": [
              {
                "id": "les-d8710140-0f14-4354-a430-5de5948e82de",
                "title": "Lesson: Scholastic Aptitude EUEE Comprehensive Topics",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "01e5e228-6399-4bb6-85a8-362de2691e20",
        "number": 1,
        "title": "Scholastic Aptitude National Examination Review",
        "description": "Comprehensive review and practice for Scholastic Aptitude University Entrance Exam.",
        "topics": [
          {
            "id": "56da6209-3096-425c-b8bd-c868994ac678",
            "number": 1,
            "title": "Scholastic Aptitude EUEE Comprehensive Topics",
            "description": null,
            "lessonsCount": 1,
            "questionsCount": 5,
            "lessons": [
              {
                "id": "les-56da6209-3096-425c-b8bd-c868994ac678",
                "title": "Lesson: Scholastic Aptitude EUEE Comprehensive Topics",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "5d4ee28a-0c5e-4ab5-b21c-81ed3cb4387d",
        "number": 1,
        "title": "Scholastic Aptitude National Examination Review",
        "description": "Comprehensive review and practice for Scholastic Aptitude University Entrance Exam.",
        "topics": [
          {
            "id": "dda447b3-e6bd-4bf5-aeb4-043437b55604",
            "number": 1,
            "title": "Scholastic Aptitude EUEE Comprehensive Topics",
            "description": null,
            "lessonsCount": 1,
            "questionsCount": 5,
            "lessons": [
              {
                "id": "les-dda447b3-e6bd-4bf5-aeb4-043437b55604",
                "title": "Lesson: Scholastic Aptitude EUEE Comprehensive Topics",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      },
      {
        "id": "d16f1d36-3a21-49b8-b6ad-b2a0d6f6baa7",
        "number": 1,
        "title": "Scholastic Aptitude National Examination Review",
        "description": "Comprehensive review and practice for Scholastic Aptitude University Entrance Exam.",
        "topics": [
          {
            "id": "997a59df-b84e-4f30-b6bf-28bdc58283d6",
            "number": 1,
            "title": "Scholastic Aptitude EUEE Comprehensive Topics",
            "description": null,
            "lessonsCount": 1,
            "questionsCount": 5,
            "lessons": [
              {
                "id": "les-997a59df-b84e-4f30-b6bf-28bdc58283d6",
                "title": "Lesson: Scholastic Aptitude EUEE Comprehensive Topics",
                "durationMin": 15,
                "status": "READY",
                "orderIndex": 1
              }
            ]
          }
        ]
      }
    ]
  }
];

/** Get offline subjects for a given grade level and stream */
export function getOfflineSubjects(gradeLevel: number, stream?: string): BackendSubject[] {
  return OFFLINE_CURRICULUM
    .filter((s) => {
      if (s.gradeLevel !== gradeLevel) return false;
      if (gradeLevel <= 10) return true;
      if (!stream || stream === 'GENERAL') return true;
      return s.stream === stream || s.stream === 'GENERAL';
    })
    .map((s, index) => ({
      id: s.id,
      name: s.name,
      code: s.code,
      gradeId: `grade-${s.gradeLevel}`,
      stream: s.stream,
      iconUrl: null,
      colorHex: s.colorHex,
      orderIndex: index + 1,
      _count: {
        chapters: s.chapterCount,
      },
    }));
}

/** Get full details of a subject by UUID or subject code */
export function getOfflineSubjectDetails(subjectIdOrCode: string): BackendSubjectDetails | null {
  if (!subjectIdOrCode) return null;
  const normalized = subjectIdOrCode.toUpperCase().trim();
  const cleanId = subjectIdOrCode.replace(/^tb-offline-/, '').trim().toUpperCase();

  const sub = OFFLINE_CURRICULUM.find(
    (s) =>
      s.id === subjectIdOrCode ||
      s.id.toUpperCase() === cleanId ||
      s.code.toUpperCase() === normalized ||
      cleanId.includes(s.code.toUpperCase()) ||
      s.code.toUpperCase().includes(cleanId) ||
      s.name.toUpperCase() === normalized ||
      s.name.toUpperCase().includes(cleanId) ||
      cleanId.includes(s.name.toUpperCase())
  );

  if (!sub) return null;

  return {
    id: sub.id,
    name: sub.name,
    code: sub.code,
    gradeId: `grade-${sub.gradeLevel}`,
    stream: sub.stream,
    iconUrl: null,
    colorHex: sub.colorHex,
    orderIndex: 1,
    grade: {
      id: `grade-${sub.gradeLevel}`,
      level: sub.gradeLevel,
      name: sub.gradeName,
      description: `Ethiopian Curriculum - Grade ${sub.gradeLevel}`,
      _count: { subjects: OFFLINE_CURRICULUM.filter((s) => s.gradeLevel === sub.gradeLevel).length },
    },
    chapters: sub.chapters.map((c) => ({
      id: c.id,
      number: c.number,
      title: c.title,
      description: c.description,
      topics: c.topics.map((t) => ({
        id: t.id,
        number: t.number,
        title: t.title,
        description: t.description,
        _count: {
          lessons: t.lessonsCount || 1,
          questions: t.questionsCount || 1,
        },
      })),
    })),
    _count: {
      chapters: sub.chapterCount,
    },
  };
}

/** Get full details of a chapter by ID */
export function getOfflineChapterDetails(chapterId: string): BackendChapterDetails | null {
  for (const s of OFFLINE_CURRICULUM) {
    const ch = s.chapters.find((c) => c.id === chapterId);
    if (ch) {
      return {
        id: ch.id,
        number: ch.number,
        title: ch.title,
        description: ch.description,
        subject: {
          id: s.id,
          name: s.name,
          code: s.code,
          gradeId: `grade-${s.gradeLevel}`,
          stream: s.stream,
          iconUrl: null,
          colorHex: s.colorHex,
          orderIndex: 1,
          grade: {
            id: `grade-${s.gradeLevel}`,
            level: s.gradeLevel,
            name: s.gradeName,
            description: null,
            _count: { subjects: 10 },
          },
          _count: { chapters: s.chapterCount },
        },
        topics: ch.topics.map((t) => ({
          id: t.id,
          number: t.number,
          title: t.title,
          description: t.description,
          _count: {
            lessons: t.lessonsCount || 1,
            questions: t.questionsCount || 1,
          },
          lessons: t.lessons,
        })),
      };
    }
  }
  return null;
}

/** Get offline lesson details */
export function getOfflineLessonDetails(lessonId: string): BackendLessonDetails | null {
  for (const s of OFFLINE_CURRICULUM) {
    for (const c of s.chapters) {
      for (const t of c.topics) {
        const found = t.lessons.find((l) => l.id === lessonId);
        if (found || lessonId.includes(t.id)) {
          return {
            id: lessonId,
            title: found?.title || `Study of ${t.title}`,
            orderIndex: 1,
            durationMin: 15,
            contentBody: `### ${t.title}\n\nWelcome to the official study module for **${s.name}** (Grade ${s.gradeLevel}, Unit ${c.number}: ${c.title}).\n\n#### Learning Objectives\n- Master foundational definitions and core scientific principles of ${t.title}\n- Apply theoretical knowledge to solve real-world and entrance exam questions\n- Connect foundational knowledge to university entrance preparation standards\n\n#### Core Notes & Concepts\n${t.description || 'This curriculum unit covers fundamental concepts aligned with the Ethiopian Ministry of Education curriculum framework.'}\n\n$$\\Delta x = v_0 t + \\frac{1}{2} a t^2$$\n\n#### Exam Tip\nKey formulas and principles from this unit appear frequently in the National Entrance Examination. Review the textbook summary and practice interactive drills.`,
            sourceRef: `Ethiopian MoE Grade ${s.gradeLevel} ${s.name} Textbook, Unit ${c.number}`,
            videoUrl: null,
            status: 'READY',
            topic: {
              id: t.id,
              title: t.title,
              number: t.number,
              chapter: {
                id: c.id,
                title: c.title,
                number: c.number,
                subject: {
                  id: s.id,
                  name: s.name,
                  code: s.code,
                  colorHex: s.colorHex,
                  grade: {
                    id: `grade-${s.gradeLevel}`,
                    name: s.gradeName,
                    level: s.gradeLevel,
                  },
                },
              },
              lessons: t.lessons.map((les) => ({
                id: les.id,
                title: les.title,
                orderIndex: les.orderIndex,
                durationMin: les.durationMin,
              })),
            },
          };
        }
      }
    }
  }
  return null;
}
