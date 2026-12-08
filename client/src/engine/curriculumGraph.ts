/**
 * Ethiopian Secondary Curriculum Knowledge Graph
 * TypeScript port of engine/curriculum_graph.py — keep in sync.
 */

export interface ConceptMetadata {
  title: string;
  grade: number;
  subject: string;
}

export const CURRICULUM_GRAPH: Record<string, string[]> = {
  // Grade 12 Math
  'G12-MATH-INTEGRATION-APP': ['G12-MATH-INTEGRALS', 'G12-MATH-DERIVATIVES'],
  'G12-MATH-INTEGRALS': ['G12-MATH-DERIVATIVES', 'G11-MATH-TRIG-IDENTITIES'],
  'G12-MATH-DERIVATIVES': ['G11-MATH-LIMITS'],
  'G11-MATH-LIMITS': ['G11-MATH-FUNCTIONS', 'G11-MATH-TRIG-IDENTITIES'],
  'G11-MATH-TRIG-IDENTITIES': ['G10-MATH-BASIC-TRIG'],
  'G11-MATH-FUNCTIONS': ['G10-MATH-QUADRATICS'],
  'G10-MATH-BASIC-TRIG': ['G9-MATH-GEOMETRY'],
  'G10-MATH-QUADRATICS': ['G9-MATH-ALGEBRA'],

  // Grade 12 Physics
  'G12-PHYS-ROTATION': ['G12-PHYS-TORQUE', 'G11-PHYS-CIRCULAR-MOTION'],
  'G12-PHYS-TORQUE': ['G11-PHYS-VECTORS', 'G11-PHYS-EQUILIBRIUM'],
  'G12-PHYS-PROJECTILE': ['G11-PHYS-2D-KINEMATICS', 'G11-PHYS-VECTORS', 'G10-MATH-BASIC-TRIG'],
  'G11-PHYS-2D-KINEMATICS': ['G10-PHYS-1D-KINEMATICS'],
  'G11-PHYS-VECTORS': ['G10-MATH-BASIC-TRIG'],
  'G10-PHYS-1D-KINEMATICS': ['G9-MATH-ALGEBRA'],
};

export const CONCEPT_METADATA: Record<string, ConceptMetadata> = {
  'G12-MATH-INTEGRATION-APP': { title: 'Applications of Integration (Area & Volume)', grade: 12, subject: 'MATHEMATICS' },
  'G12-MATH-INTEGRALS': { title: 'Definite & Indefinite Integrals', grade: 12, subject: 'MATHEMATICS' },
  'G12-MATH-DERIVATIVES': { title: 'Differentiation & Chain Rule', grade: 12, subject: 'MATHEMATICS' },
  'G11-MATH-LIMITS': { title: 'Limits & Continuity', grade: 11, subject: 'MATHEMATICS' },
  'G11-MATH-TRIG-IDENTITIES': { title: 'Trigonometric Formulas & Identities', grade: 11, subject: 'MATHEMATICS' },
  'G11-MATH-FUNCTIONS': { title: 'Composite & Inverse Functions', grade: 11, subject: 'MATHEMATICS' },
  'G10-MATH-BASIC-TRIG': { title: 'Trigonometric Ratios in Right Triangles', grade: 10, subject: 'MATHEMATICS' },
  'G10-MATH-QUADRATICS': { title: 'Quadratic Equations & Parabola', grade: 10, subject: 'MATHEMATICS' },
  'G9-MATH-GEOMETRY': { title: 'Basic Angles & Right Triangles', grade: 9, subject: 'MATHEMATICS' },
  'G9-MATH-ALGEBRA': { title: 'Fundamental Algebraic Manipulations', grade: 9, subject: 'MATHEMATICS' },

  'G12-PHYS-PROJECTILE': { title: 'Projectile Motion in 2D', grade: 12, subject: 'PHYSICS' },
  'G12-PHYS-ROTATION': { title: 'Rotational Dynamics & Inertia', grade: 12, subject: 'PHYSICS' },
  'G12-PHYS-TORQUE': { title: 'Torque & Equilibrium of Rigid Bodies', grade: 12, subject: 'PHYSICS' },
  'G11-PHYS-CIRCULAR-MOTION': { title: 'Centripetal Force & Circular Motion', grade: 11, subject: 'PHYSICS' },
  'G11-PHYS-EQUILIBRIUM': { title: 'Conditions for Static Equilibrium', grade: 11, subject: 'PHYSICS' },
  'G11-PHYS-2D-KINEMATICS': { title: 'Two-Dimensional Kinematics', grade: 11, subject: 'PHYSICS' },
  'G11-PHYS-VECTORS': { title: 'Vector Resolution & Components', grade: 11, subject: 'PHYSICS' },
  'G10-PHYS-1D-KINEMATICS': { title: 'Linear Motion & Acceleration', grade: 10, subject: 'PHYSICS' },
};

export function getConceptsForSubject(subject: string): string[] {
  return Object.keys(CONCEPT_METADATA).filter((id) => CONCEPT_METADATA[id].subject === subject);
}

export function getPrerequisites(conceptId: string): string[] {
  return CURRICULUM_GRAPH[conceptId] || [];
}
