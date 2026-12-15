-- Seed System Exercise Catalog & Verified Staple Athlete Foods

insert into public.exercises (slug, name, primary_muscle, secondary_muscles, equipment, category, instructions, is_system)
values
  ('barbell-bench-press', 'Barbell Bench Press', 'Chest', '{"Triceps","Shoulders"}', 'Barbell', 'strength', 'Retract scapulae, lower bar with control to mid-chest, drive feet and press to lockout.', true),
  ('incline-dumbbell-press', 'Incline Dumbbell Press', 'Chest', '{"Shoulders","Triceps"}', 'Dumbbell', 'strength', 'Set bench to 30 degrees. Lower bells to outer chest stretch, press up and slightly inward.', true),
  ('cable-chest-fly', 'Seated Cable Chest Fly', 'Chest', '{"Shoulders"}', 'Cable', 'strength', 'Maintain slight elbow bend, sweep hands together in an arc focusing on pec contraction.', true),
  ('weighted-dip', 'Weighted Chest Dip', 'Chest', '{"Triceps","Shoulders"}', 'Bodyweight', 'strength', 'Lean torso forward 15-20 degrees, descend until shoulders are below elbows, drive up.', true),
  ('push-up', 'Push-Up', 'Chest', '{"Triceps","Core"}', 'Bodyweight', 'strength', 'Brace core and glutes, lower chest to floor with elbows at 45 degrees, press explosively.', true),
  ('machine-chest-press', 'Converging Machine Chest Press', 'Chest', '{"Triceps","Shoulders"}', 'Machine', 'strength', 'Keep upper back pinned to pad, press handles smoothly without locking joints aggressively.', true),

  ('barbell-back-squat', 'Barbell Back Squat', 'Quads', '{"Glutes","Core","Hamstrings"}', 'Barbell', 'strength', 'Brace 360 degrees, sit between hips keeping mid-foot balance, drive knees out on ascent.', true),
  ('hack-squat', 'Pendulum / Hack Squat', 'Quads', '{"Glutes"}', 'Machine', 'strength', 'Place feet lower on platform for quad bias, descend to full knee flexion, press smoothly.', true),
  ('leg-press', '45-Degree Leg Press', 'Quads', '{"Glutes"}', 'Machine', 'strength', 'Keep sacrum glued to pad, lower sled as deep as hip mobility allows, drive through whole foot.', true),
  ('bulgarian-split-squat', 'Bulgarian Split Squat', 'Quads', '{"Glutes","Hamstrings"}', 'Dumbbell', 'strength', 'Elevate rear foot, sink front hip down and slightly back, drive through front heel.', true),
  ('leg-extension', 'Seated Leg Extension', 'Quads', '{}', 'Machine', 'strength', 'Align knee joint with machine pivot, extend to full quad squeeze and pause 1 second.', true),
  ('goblet-squat', 'Kettlebell Goblet Squat', 'Quads', '{"Glutes","Core"}', 'Kettlebell', 'strength', 'Hold bell tight to sternum, sit upright into deep squat, push floor away.', true),

  ('romanian-deadlift', 'Barbell Romanian Deadlift (RDL)', 'Hamstrings', '{"Glutes","Back"}', 'Barbell', 'strength', 'Keep bar grazing thighs/shins, push hips straight back until hamstring stretch peaks, snap hips through.', true),
  ('conventional-deadlift', 'Conventional Barbell Deadlift', 'Back', '{"Hamstrings","Glutes","Core"}', 'Barbell', 'strength', 'Pull slack out of bar, wedge hips, push the floor away keeping lats tight.', true),
  ('seated-leg-curl', 'Seated Leg Curl', 'Hamstrings', '{}', 'Machine', 'strength', 'Lock lap pad snugly over thighs, curl heels maximally under seat with controlled eccentric.', true),
  ('lying-leg-curl', 'Lying Leg Curl', 'Hamstrings', '{}', 'Machine', 'strength', 'Keep hips pressed into pad, avoid lower-back arch, curl smoothly.', true),
  ('barbell-hip-thrust', 'Barbell Hip Thrust', 'Glutes', '{"Hamstrings","Core"}', 'Barbell', 'strength', 'Pivot upper back on bench, tuck chin, drive hips to full extension with posterior pelvic tilt.', true),
  ('walking-dumbbell-lunge', 'Walking Dumbbell Lunge', 'Glutes', '{"Quads","Hamstrings"}', 'Dumbbell', 'strength', 'Take controlled stride, lightly kiss back knee near floor, drive forward.', true),

  ('pull-up', 'Pull-Up (Pronated)', 'Back', '{"Biceps","Core"}', 'Bodyweight', 'strength', 'Initiate by depressing scapulae, drive elbows down toward hips until chin clears bar.', true),
  ('lat-pulldown', 'Wide-Grip Lat Pulldown', 'Back', '{"Biceps"}', 'Cable', 'strength', 'Slight lean back, pull bar to upper sternum driving elbows downward.', true),
  ('barbell-bent-over-row', 'Barbell Bent-Over Row', 'Back', '{"Biceps","Core"}', 'Barbell', 'strength', 'Hinge to 45 degrees, row bar toward lower ribs while squeezing mid-back.', true),
  ('chest-supported-t-bar-row', 'Chest-Supported Row', 'Back', '{"Biceps","Shoulders"}', 'Machine', 'strength', 'Let shoulders protract at bottom for stretch, row elbows back and squeeze traps/rhomboids.', true),
  ('single-arm-dumbbell-row', 'Single-Arm Dumbbell Row', 'Back', '{"Biceps"}', 'Dumbbell', 'strength', 'Brace hand on bench, sweep dumbbell back toward hip pocket in a J-curve.', true),
  ('seated-cable-row', 'Seated Neutral-Grip Cable Row', 'Back', '{"Biceps"}', 'Cable', 'strength', 'Maintain tall spine, pull handle to navel without excessive torso swing.', true),

  ('overhead-barbell-press', 'Standing Barbell Overhead Press', 'Shoulders', '{"Triceps","Core"}', 'Barbell', 'strength', 'Squeeze glutes and quads, press bar vertically past chin and push head slightly through at lockout.', true),
  ('seated-dumbbell-shoulder-press', 'Seated Dumbbell Shoulder Press', 'Shoulders', '{"Triceps"}', 'Dumbbell', 'strength', 'Set bench at 75-80 degrees, lower dumbbells to ear level, press smoothly.', true),
  ('dumbbell-lateral-raise', 'Dumbbell Lateral Raise', 'Shoulders', '{}', 'Dumbbell', 'strength', 'Raise arms slightly in scapular plane (~15 deg forward) leading with elbows to shoulder height.', true),
  ('cable-lateral-raise', 'Single-Arm Cable Lateral Raise', 'Shoulders', '{}', 'Cable', 'strength', 'Set pulley at wrist height for continuous tension through bottom range.', true),
  ('face-pull', 'Rope Face Pull', 'Shoulders', '{"Back"}', 'Cable', 'strength', 'Pull rope toward forehead while externally rotating thumbs backward for rear delts and cuff.', true),
  ('rear-delt-pec-deck', 'Reverse Pec-Deck Fly', 'Shoulders', '{"Back"}', 'Machine', 'strength', 'Push hands outward in wide arc without shrugging upper traps.', true),

  ('ez-bar-curl', 'EZ-Bar Bicep Curl', 'Biceps', '{}', 'Barbell', 'strength', 'Keep upper arms pinned at sides, curl to full supination and lower over 2-3 seconds.', true),
  ('incline-dumbbell-curl', 'Incline Dumbbell Curl', 'Biceps', '{}', 'Dumbbell', 'strength', 'Let arms hang perpendicular on 45-60 deg bench for deep long-head stretch.', true),
  ('hammer-curl', 'Dumbbell Hammer Curl', 'Biceps', '{}', 'Dumbbell', 'strength', 'Neutral palms-facing grip targeting brachialis and brachioradialis.', true),
  ('bayesian-cable-curl', 'Single-Arm Bayesian Cable Curl', 'Biceps', '{}', 'Cable', 'strength', 'Step forward facing away from low pulley so elbow starts slightly behind torso.', true),

  ('cable-tricep-pushdown', 'Rope / Bar Tricep Pushdown', 'Triceps', '{}', 'Cable', 'strength', 'Lock elbows at ribs, extend forearms completely and flare rope slightly at bottom.', true),
  ('overhead-cable-tricep-extension', 'Overhead Cable Tricep Extension', 'Triceps', '{}', 'Cable', 'strength', 'Stretch long head overhead with elbows high, extend smoothly to lockout.', true),
  ('ez-bar-skullcrusher', 'EZ-Bar Skullcrusher', 'Triceps', '{}', 'Barbell', 'strength', 'Angle upper arms back 15 degrees, lower bar behind crown of head, extend.', true),

  ('hanging-leg-raise', 'Hanging Leg Raise', 'Core', '{}', 'Bodyweight', 'strength', 'Curl pelvis upward toward ribs rather than only swinging at hip flexors.', true),
  ('cable-crunch', 'Kneeling Cable Crunch', 'Core', '{}', 'Cable', 'strength', 'Flex thoracic and lumbar spine rounding ribs toward pelvis against cable load.', true),
  ('ab-wheel-rollout', 'Ab Wheel Rollout', 'Core', '{"Shoulders"}', 'Bodyweight', 'strength', 'Maintain posterior pelvic tilt, extend as far as lumbar control permits, pull back via core.', true),
  ('plank', 'Weighted / RKC Plank', 'Core', '{}', 'Bodyweight', 'strength', 'Pull elbows toward toes isometrically with glutes and quads locked.', true),

  ('standing-calf-raise', 'Standing Machine Calf Raise', 'Calves', '{}', 'Machine', 'strength', 'Pause 2 seconds in deep bottom stretch to remove Achilles bounce, press onto big toe.', true),
  ('seated-calf-raise', 'Seated Soleus Calf Raise', 'Calves', '{}', 'Machine', 'strength', 'Full stretch at bottom, controlled pause at peak plantarflexion.', true),

  ('zone-2-treadmill-run', 'Zone-2 Incline Run / Jog', 'Cardio', '{"Quads","Calves"}', 'Machine', 'cardio', 'Conversational aerobic pace (65-75% max HR).', true),
  ('concept2-rower', 'Rowing Ergometer Intervals', 'Cardio', '{"Back","Quads"}', 'Machine', 'cardio', 'Legs -> Hips -> Arms on drive; Arms -> Hips -> Legs on recovery.', true),
  ('assault-bike', 'Air Bike Conditioning', 'Cardio', '{"Quads","Shoulders"}', 'Machine', 'cardio', 'High-output intervals or steady aerobic flush.', true)
on conflict (slug) do nothing;

insert into public.food_items (external_source, external_id, barcode, name, brand, serving_size_g, serving_label, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, is_verified)
values
  ('usda', 'fdc-171477', null, 'Chicken Breast (Cooked, Roasted)', 'USDA Whole Foods', 150, '150g fillet', 165, 31.0, 0.0, 3.6, true),
  ('usda', 'fdc-173424', null, 'Whole Egg (Large, Cooked)', 'USDA Whole Foods', 50, '1 large egg (50g)', 155, 12.6, 1.1, 10.6, true),
  ('usda', 'fdc-172183', null, 'Liquid Egg Whites', 'USDA Whole Foods', 150, '150g (~5 whites)', 52, 10.9, 0.7, 0.2, true),
  ('usda', 'fdc-whey-iso', '0748927024081', 'Whey Protein Isolate Powder', 'Athletic Standard', 32, '1 scoop (32g)', 375, 81.2, 4.5, 3.1, true),
  ('usda', 'fdc-173904', null, 'Rolled Oats (Dry)', 'USDA Whole Foods', 80, '80g bowl', 379, 13.2, 67.7, 6.5, true),
  ('usda', 'fdc-168878', null, 'White Jasmine Rice (Cooked)', 'USDA Whole Foods', 200, '200g cooked (~1.3 cup)', 130, 2.7, 28.2, 0.3, true),
  ('usda', 'fdc-169704', null, 'Brown Rice (Cooked)', 'USDA Whole Foods', 200, '200g cooked', 123, 2.7, 25.6, 1.0, true),
  ('usda', 'fdc-170903', null, 'Greek Yogurt 0% Fat (Plain)', 'USDA Whole Foods', 170, '170g cup', 59, 10.3, 3.6, 0.4, true),
  ('usda', 'fdc-175168', null, 'Atlantic Salmon Fillet (Cooked)', 'USDA Whole Foods', 150, '150g fillet', 206, 22.1, 0.0, 12.4, true),
  ('usda', 'fdc-174032', null, 'Lean Sirloin Beef 93/7 (Cooked)', 'USDA Whole Foods', 150, '150g steak', 186, 28.5, 0.0, 7.4, true),
  ('usda', 'fdc-173944', null, 'Banana (Fresh)', 'USDA Whole Foods', 118, '1 medium (118g)', 89, 1.1, 22.8, 0.3, true),
  ('usda', 'fdc-171705', null, 'Avocado (Hass)', 'USDA Whole Foods', 75, '1/2 medium (75g)', 160, 2.0, 8.5, 14.7, true),
  ('usda', 'fdc-168482', null, 'Sweet Potato (Baked)', 'USDA Whole Foods', 180, '1 medium (180g)', 90, 2.0, 20.7, 0.2, true),
  ('usda', 'fdc-170417', null, 'White Potato (Baked / Air-Fried)', 'USDA Whole Foods', 200, '200g potato', 93, 2.5, 21.2, 0.1, true),
  ('usda', 'fdc-172421', null, 'Natural Peanut Butter', 'USDA Whole Foods', 32, '2 tbsp (32g)', 588, 25.1, 20.0, 50.4, true),
  ('usda', 'fdc-171413', null, 'Extra Virgin Olive Oil', 'USDA Whole Foods', 14, '1 tbsp (14g)', 884, 0.0, 0.0, 100.0, true),
  ('usda', 'fdc-172470', null, 'Firm Tofu', 'USDA Whole Foods', 150, '150g block', 144, 15.8, 2.8, 8.7, true),
  ('usda', 'fdc-173417', null, 'Low-Fat Cottage Cheese (2%)', 'USDA Whole Foods', 150, '150g serving', 81, 10.5, 4.3, 2.3, true),
  ('usda', 'fdc-174924', null, 'Sourdough Bread', 'Bakery Staple', 80, '2 slices (80g)', 272, 10.8, 51.9, 2.1, true),
  ('usda', 'fdc-171711', null, 'Blueberries (Fresh)', 'USDA Whole Foods', 125, '125g cup', 57, 0.7, 14.5, 0.3, true),
  ('usda', 'fdc-170379', null, 'Broccoli Florets (Steamed)', 'USDA Whole Foods', 150, '150g side', 35, 2.4, 7.2, 0.4, true),
  ('usda', 'fdc-170567', null, 'Raw Almonds', 'USDA Whole Foods', 28, '1 oz handful (28g)', 579, 21.2, 21.6, 49.9, true),
  ('usda', 'fdc-171265', null, '2% Reduced-Fat Milk', 'USDA Whole Foods', 240, '240ml glass', 50, 3.4, 4.9, 2.0, true),
  ('usda', 'fdc-tuna-water', '0080000006725', 'Canned Skipjack Tuna in Water (Drained)', 'Ocean Staple', 120, '1 can drained (120g)', 116, 25.5, 0.0, 0.8, true);
