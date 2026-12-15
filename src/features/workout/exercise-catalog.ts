export interface CatalogExercise {
  id: string;
  slug: string;
  name: string;
  primaryMuscle:
    | "Chest"
    | "Back"
    | "Quads"
    | "Hamstrings"
    | "Glutes"
    | "Shoulders"
    | "Biceps"
    | "Triceps"
    | "Core"
    | "Calves"
    | "Cardio";
  secondaryMuscles: string[];
  equipment:
    | "Barbell"
    | "Dumbbell"
    | "Cable"
    | "Machine"
    | "Bodyweight"
    | "Kettlebell";
  category: "strength" | "cardio";
  instructions: string;
  isCustom?: boolean;
}

export const MUSCLE_GROUPS = [
  "All",
  "Chest",
  "Back",
  "Quads",
  "Hamstrings",
  "Glutes",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Core",
  "Calves",
  "Cardio",
] as const;

export const EQUIPMENT_TYPES = [
  "All",
  "Barbell",
  "Dumbbell",
  "Cable",
  "Machine",
  "Bodyweight",
  "Kettlebell",
] as const;

export const SYSTEM_EXERCISES: CatalogExercise[] = [
  {
    id: "ex-bench",
    slug: "barbell-bench-press",
    name: "Barbell Bench Press",
    primaryMuscle: "Chest",
    secondaryMuscles: ["Triceps", "Shoulders"],
    equipment: "Barbell",
    category: "strength",
    instructions:
      "Retract scapulae, lower bar with control to mid-chest, drive feet and press to lockout.",
  },
  {
    id: "ex-incline-db",
    slug: "incline-dumbbell-press",
    name: "Incline Dumbbell Press",
    primaryMuscle: "Chest",
    secondaryMuscles: ["Shoulders", "Triceps"],
    equipment: "Dumbbell",
    category: "strength",
    instructions:
      "Set bench to 30°. Lower dumbbells to outer chest stretch, press up and slightly inward.",
  },
  {
    id: "ex-cable-fly",
    slug: "cable-chest-fly",
    name: "Seated Cable Chest Fly",
    primaryMuscle: "Chest",
    secondaryMuscles: ["Shoulders"],
    equipment: "Cable",
    category: "strength",
    instructions:
      "Maintain slight elbow bend, sweep hands together in an arc focusing on pec squeeze.",
  },
  {
    id: "ex-dip",
    slug: "weighted-dip",
    name: "Weighted Chest Dip",
    primaryMuscle: "Chest",
    secondaryMuscles: ["Triceps", "Shoulders"],
    equipment: "Bodyweight",
    category: "strength",
    instructions:
      "Lean torso forward 15–20°, descend until shoulders pass elbows, drive smoothly to top.",
  },
  {
    id: "ex-machine-press",
    slug: "machine-chest-press",
    name: "Converging Machine Chest Press",
    primaryMuscle: "Chest",
    secondaryMuscles: ["Triceps", "Shoulders"],
    equipment: "Machine",
    category: "strength",
    instructions:
      "Pin upper back to pad and press handles smoothly without bouncing at the bottom.",
  },
  {
    id: "ex-pushup",
    slug: "push-up",
    name: "Push-Up",
    primaryMuscle: "Chest",
    secondaryMuscles: ["Triceps", "Core"],
    equipment: "Bodyweight",
    category: "strength",
    instructions:
      "Brace core and glutes, lower chest to floor with elbows at 45°, press explosively.",
  },
  {
    id: "ex-squat",
    slug: "barbell-back-squat",
    name: "Barbell Back Squat",
    primaryMuscle: "Quads",
    secondaryMuscles: ["Glutes", "Core", "Hamstrings"],
    equipment: "Barbell",
    category: "strength",
    instructions:
      "Brace 360°, sit between hips keeping mid-foot balance, drive knees out on ascent.",
  },
  {
    id: "ex-hack-squat",
    slug: "hack-squat",
    name: "Pendulum / Hack Squat",
    primaryMuscle: "Quads",
    secondaryMuscles: ["Glutes"],
    equipment: "Machine",
    category: "strength",
    instructions:
      "Place feet lower on platform for quad bias, descend to full knee flexion, press smoothly.",
  },
  {
    id: "ex-leg-press",
    slug: "leg-press",
    name: "45-Degree Leg Press",
    primaryMuscle: "Quads",
    secondaryMuscles: ["Glutes"],
    equipment: "Machine",
    category: "strength",
    instructions:
      "Keep sacrum glued to pad, lower sled as deep as hip mobility allows, drive through whole foot.",
  },
  {
    id: "ex-bss",
    slug: "bulgarian-split-squat",
    name: "Bulgarian Split Squat",
    primaryMuscle: "Quads",
    secondaryMuscles: ["Glutes", "Hamstrings"],
    equipment: "Dumbbell",
    category: "strength",
    instructions:
      "Elevate rear foot, sink front hip down and slightly back, drive through front heel.",
  },
  {
    id: "ex-leg-ext",
    slug: "leg-extension",
    name: "Seated Leg Extension",
    primaryMuscle: "Quads",
    secondaryMuscles: [],
    equipment: "Machine",
    category: "strength",
    instructions:
      "Align knee joint with machine pivot, extend to full quad squeeze and pause 1 second.",
  },
  {
    id: "ex-goblet",
    slug: "goblet-squat",
    name: "Kettlebell Goblet Squat",
    primaryMuscle: "Quads",
    secondaryMuscles: ["Glutes", "Core"],
    equipment: "Kettlebell",
    category: "strength",
    instructions:
      "Hold bell tight to sternum, sit upright into deep squat, push floor away.",
  },
  {
    id: "ex-rdl",
    slug: "romanian-deadlift",
    name: "Barbell Romanian Deadlift (RDL)",
    primaryMuscle: "Hamstrings",
    secondaryMuscles: ["Glutes", "Back"],
    equipment: "Barbell",
    category: "strength",
    instructions:
      "Keep bar grazing thighs, push hips straight back until hamstring stretch peaks, drive hips through.",
  },
  {
    id: "ex-deadlift",
    slug: "conventional-deadlift",
    name: "Conventional Barbell Deadlift",
    primaryMuscle: "Back",
    secondaryMuscles: ["Hamstrings", "Glutes", "Core"],
    equipment: "Barbell",
    category: "strength",
    instructions:
      "Pull slack out of bar, wedge hips, push the floor away keeping lats locked.",
  },
  {
    id: "ex-leg-curl",
    slug: "seated-leg-curl",
    name: "Seated Leg Curl",
    primaryMuscle: "Hamstrings",
    secondaryMuscles: [],
    equipment: "Machine",
    category: "strength",
    instructions:
      "Lock lap pad snugly over thighs, curl heels maximally under seat with controlled eccentric.",
  },
  {
    id: "ex-hip-thrust",
    slug: "barbell-hip-thrust",
    name: "Barbell Hip Thrust",
    primaryMuscle: "Glutes",
    secondaryMuscles: ["Hamstrings", "Core"],
    equipment: "Barbell",
    category: "strength",
    instructions:
      "Pivot upper back on bench, tuck chin, drive hips to full extension with glute pause.",
  },
  {
    id: "ex-lunge",
    slug: "walking-dumbbell-lunge",
    name: "Walking Dumbbell Lunge",
    primaryMuscle: "Glutes",
    secondaryMuscles: ["Quads", "Hamstrings"],
    equipment: "Dumbbell",
    category: "strength",
    instructions:
      "Take controlled stride, lightly kiss back knee near floor, drive through front foot.",
  },
  {
    id: "ex-pullup",
    slug: "pull-up",
    name: "Pull-Up (Pronated)",
    primaryMuscle: "Back",
    secondaryMuscles: ["Biceps", "Core"],
    equipment: "Bodyweight",
    category: "strength",
    instructions:
      "Depress scapulae first, drive elbows down toward hips until chin clears bar.",
  },
  {
    id: "ex-lat-pulldown",
    slug: "lat-pulldown",
    name: "Wide-Grip Lat Pulldown",
    primaryMuscle: "Back",
    secondaryMuscles: ["Biceps"],
    equipment: "Cable",
    category: "strength",
    instructions:
      "Slight lean back, pull bar to upper sternum driving elbows downward.",
  },
  {
    id: "ex-bb-row",
    slug: "barbell-bent-over-row",
    name: "Barbell Bent-Over Row",
    primaryMuscle: "Back",
    secondaryMuscles: ["Biceps", "Core"],
    equipment: "Barbell",
    category: "strength",
    instructions:
      "Hinge to 45°, row bar toward lower ribs while squeezing mid-back.",
  },
  {
    id: "ex-cs-row",
    slug: "chest-supported-t-bar-row",
    name: "Chest-Supported Row",
    primaryMuscle: "Back",
    secondaryMuscles: ["Biceps", "Shoulders"],
    equipment: "Machine",
    category: "strength",
    instructions:
      "Let shoulders protract at bottom for stretch, row elbows back and squeeze traps/rhomboids.",
  },
  {
    id: "ex-db-row",
    slug: "single-arm-dumbbell-row",
    name: "Single-Arm Dumbbell Row",
    primaryMuscle: "Back",
    secondaryMuscles: ["Biceps"],
    equipment: "Dumbbell",
    category: "strength",
    instructions:
      "Brace hand on bench, sweep dumbbell back toward hip pocket in a J-curve.",
  },
  {
    id: "ex-cable-row",
    slug: "seated-cable-row",
    name: "Seated Neutral-Grip Cable Row",
    primaryMuscle: "Back",
    secondaryMuscles: ["Biceps"],
    equipment: "Cable",
    category: "strength",
    instructions:
      "Maintain tall spine, pull handle to navel without excessive torso swing.",
  },
  {
    id: "ex-ohp",
    slug: "overhead-barbell-press",
    name: "Standing Barbell Overhead Press",
    primaryMuscle: "Shoulders",
    secondaryMuscles: ["Triceps", "Core"],
    equipment: "Barbell",
    category: "strength",
    instructions:
      "Squeeze glutes and quads, press bar vertically past chin and push head slightly through at lockout.",
  },
  {
    id: "ex-db-shoulder",
    slug: "seated-dumbbell-shoulder-press",
    name: "Seated Dumbbell Shoulder Press",
    primaryMuscle: "Shoulders",
    secondaryMuscles: ["Triceps"],
    equipment: "Dumbbell",
    category: "strength",
    instructions:
      "Set bench at 75°, lower dumbbells to ear level, press smoothly without clanking.",
  },
  {
    id: "ex-lat-raise",
    slug: "dumbbell-lateral-raise",
    name: "Dumbbell Lateral Raise",
    primaryMuscle: "Shoulders",
    secondaryMuscles: [],
    equipment: "Dumbbell",
    category: "strength",
    instructions:
      "Raise arms in scapular plane (~15° forward) leading with elbows to shoulder height.",
  },
  {
    id: "ex-cable-lat-raise",
    slug: "cable-lateral-raise",
    name: "Single-Arm Cable Lateral Raise",
    primaryMuscle: "Shoulders",
    secondaryMuscles: [],
    equipment: "Cable",
    category: "strength",
    instructions:
      "Set pulley at wrist height for continuous tension through bottom range.",
  },
  {
    id: "ex-face-pull",
    slug: "face-pull",
    name: "Rope Face Pull",
    primaryMuscle: "Shoulders",
    secondaryMuscles: ["Back"],
    equipment: "Cable",
    category: "strength",
    instructions:
      "Pull rope toward forehead while externally rotating thumbs backward for rear delts.",
  },
  {
    id: "ex-ez-curl",
    slug: "ez-bar-curl",
    name: "EZ-Bar Bicep Curl",
    primaryMuscle: "Biceps",
    secondaryMuscles: [],
    equipment: "Barbell",
    category: "strength",
    instructions:
      "Keep upper arms pinned at sides, curl to full supination and lower over 2–3 seconds.",
  },
  {
    id: "ex-incline-curl",
    slug: "incline-dumbbell-curl",
    name: "Incline Dumbbell Curl",
    primaryMuscle: "Biceps",
    secondaryMuscles: [],
    equipment: "Dumbbell",
    category: "strength",
    instructions:
      "Let arms hang perpendicular on 45–60° bench for deep long-head stretch.",
  },
  {
    id: "ex-hammer-curl",
    slug: "hammer-curl",
    name: "Dumbbell Hammer Curl",
    primaryMuscle: "Biceps",
    secondaryMuscles: [],
    equipment: "Dumbbell",
    category: "strength",
    instructions:
      "Neutral palms-facing grip targeting brachialis and forearm thickness.",
  },
  {
    id: "ex-pushdown",
    slug: "cable-tricep-pushdown",
    name: "Rope Tricep Pushdown",
    primaryMuscle: "Triceps",
    secondaryMuscles: [],
    equipment: "Cable",
    category: "strength",
    instructions:
      "Lock elbows at ribs, extend forearms completely and flare rope slightly at bottom.",
  },
  {
    id: "ex-oh-tricep",
    slug: "overhead-cable-tricep-extension",
    name: "Overhead Cable Tricep Extension",
    primaryMuscle: "Triceps",
    secondaryMuscles: [],
    equipment: "Cable",
    category: "strength",
    instructions:
      "Stretch long head overhead with elbows high, extend smoothly to lockout.",
  },
  {
    id: "ex-leg-raise",
    slug: "hanging-leg-raise",
    name: "Hanging Leg Raise",
    primaryMuscle: "Core",
    secondaryMuscles: [],
    equipment: "Bodyweight",
    category: "strength",
    instructions:
      "Curl pelvis upward toward ribs rather than only swinging at hip flexors.",
  },
  {
    id: "ex-cable-crunch",
    slug: "cable-crunch",
    name: "Kneeling Cable Crunch",
    primaryMuscle: "Core",
    secondaryMuscles: [],
    equipment: "Cable",
    category: "strength",
    instructions:
      "Flex thoracic and lumbar spine rounding ribs toward pelvis against cable load.",
  },
  {
    id: "ex-calf-raise",
    slug: "standing-calf-raise",
    name: "Standing Machine Calf Raise",
    primaryMuscle: "Calves",
    secondaryMuscles: [],
    equipment: "Machine",
    category: "strength",
    instructions:
      "Pause 2 seconds in deep bottom stretch to remove Achilles bounce, press onto big toe.",
  },
  {
    id: "ex-zone2-run",
    slug: "zone-2-treadmill-run",
    name: "Zone-2 Incline Run / Jog",
    primaryMuscle: "Cardio",
    secondaryMuscles: ["Quads", "Calves"],
    equipment: "Machine",
    category: "cardio",
    instructions: "Conversational aerobic pace (65–75% max HR).",
  },
];
