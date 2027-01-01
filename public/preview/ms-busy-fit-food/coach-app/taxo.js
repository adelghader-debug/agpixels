// The fixed lists the exercise editor offers, taken from today's app.
export const MUSCLE_GROUPS = [
  {
    label: 'Upper body',
    options: [
      'Chest', 'Chest (upper)', 'Chest (lower)',
      'Shoulders', 'Shoulder (front)', 'Shoulder (side)', 'Shoulder (rear)',
      'Rotator cuff', 'Traps', 'Back', 'Back (upper)', 'Back (middle)',
      'Lats', 'Back (lower)', 'Biceps', 'Triceps', 'Forearms', 'Neck',
    ],
  },
  {
    label: 'Core',
    options: ['Abs', 'Abs (lower)', 'Obliques', 'Diaphragm'],
  },
  {
    label: 'Lower body',
    options: [
      'Glutes', 'Glutes (medius)', 'Hips', 'Outer hip', 'Hip flexors',
      'Adductors', 'Abductors', 'Quads', 'Hamstrings', 'IT band',
      'Knees', 'Calves', 'Tibialis', 'Ankles', 'Feet',
    ],
  },
  {
    label: 'Other',
    options: ['Thoracic spine', 'Spine', 'Wrists', 'Full body'],
  },
];
export const MUSCLES = MUSCLE_GROUPS.flatMap((g) => g.options);

export const EQUIPMENT = [
  'Body weight', 'Dumbbell', 'Barbell', 'EZ bar', 'T bar', 'Kettlebell',
  'Plate', 'Cable', 'Machine', 'Smith machine', 'Mini band',
  'Long loop band', 'Resistance band', 'Bench', 'Box', 'Pull-up bar',
  'Medicine ball', 'Stability ball', 'BOSU', 'Foam roller',
  'Lacrosse ball', 'Ab wheel', 'Dowel', 'Mat', 'Towel', 'TRX', 'Rope',
  'Battle ropes', 'Sled', 'Tire', 'Treadmill', 'Bike', 'Rower',
];

// Movement and style tags (what kind of exercise it is).
export const EXERCISE_TAGS = [
  'Push', 'Pull', 'Hinge', 'Squat', 'Lunge', 'Carry', 'Rotation',
  'Compound', 'Isolation', 'Unilateral', 'Bilateral', 'Alternating',
  'Isometric', 'Eccentric', 'Plyometric', 'Knee dominant',
  'Hip dominant', 'Anti-extension', 'Core', 'Mobility', 'Stability',
  'Cardio', 'Warm-up', 'Cooldown', 'Low impact',
];

export const ALLERGENS = ['Meat', 'Pork', 'Fish', 'Shellfish', 'Soy', 'Tree nuts', 'Eggs', 'Dairy', 'Gluten', 'Peanuts'], FITS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'], CUISINES = ['Indian', 'American', 'Italian', 'Mediterranean', 'Mexican', 'Asian', 'Middle eastern', 'Other'], MEATS = ['Beef', 'Chicken', 'Turkey', 'Pork', 'Lamb', 'Duck', 'Goat', 'Fish', 'Shellfish'], FLAVORS = ['Sweet', 'Savory', 'Salty', 'Spicy', 'Umami'];
