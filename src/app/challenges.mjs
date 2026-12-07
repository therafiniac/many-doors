export const challenges = {
  'color-contrast': [
    { id: 'strong-text', title: 'High contrast', task: 'Choose a new palette with at least 7:1 contrast.', hint: 'Move the text toward black and the backdrop toward white, or reverse them.', xp: 20, passes: s => s.changed && s.ratio >= 7 },
    { id: 'large-only', title: 'Just for large text', task: 'Find a palette that passes AA for large text and falls below AA for normal text.', hint: 'The contrast must be at least 3:1 but below 4.5:1. Try shades of gray.', xp: 30, passes: s => s.ratio >= 3 && s.ratio < 4.5 },
  ],
  'css-layout': [
    { id: 'flex-center', title: 'Center stage', task: 'Center a row on both axes with a gap of at least 16 px.', hint: 'Select Flexbox, Row, and Center for both axes.', xp: 20, passes: s => s.mode === 'flex' && s.direction === 'row' && s.justifyContent === 'center' && s.alignItems === 'center' && s.gap >= 16 },
    { id: 'three-columns', title: 'Three-column gallery', task: 'Build a Grid with three columns and a 16 px gap.', hint: 'Switch layout mode to Grid. Set the column count and gap.', xp: 30, passes: s => s.mode === 'grid' && s.columns === 3 && s.gap === 16 },
  ],
  probability: [
    { id: 'hundred-tosses', title: 'The long run', task: 'Run an experiment with 100 or more tosses and check the result.', hint: 'Change the toss count before pressing Toss the coin. Your prediction can be wrong.', xp: 20, passes: s => s.lastTosses >= 100 },
    { id: 'repeat-trials', title: 'Repeatable evidence', task: 'Run at least three trials that add up to 1,000 or more tosses.', hint: 'The trial history tracks your totals, so try different sample sizes.', xp: 30, passes: s => s.trials >= 3 && s.total >= 1000 },
  ],
  'git-branching': [
    { id: 'fast-forward', title: 'Move the pointer', task: 'Merge feature into main without creating a merge commit.', hint: 'Commit on feature while leaving main at the shared starting point.', xp: 20, passes: s => s.fastForward },
    { id: 'merge-commit', title: 'Bring two histories together', task: 'Create a merge commit with two parents.', hint: 'After branching, commit once on each branch before merging into main.', xp: 30, passes: s => s.mergeCommit },
  ],
  'rhythm-grid': [
    { id: 'four-on-floor', title: 'Four on the floor', task: 'Play a pattern with a kick on all four numbered beats and no kicks on the offbeats.', hint: 'Use Kick columns 1, 2, 3, and 4. Press Play to audition the result.', xp: 20, passes: s => s.played && s.kick.every((value, index) => value === (index % 2 === 0)) },
    { id: 'backbeat', title: 'Backbeat', task: 'Play a snare on beats 2 and 4 with hi-hats on all four offbeats.', hint: 'Use Snare on 2 and 4, and Hi-hat on the columns marked &.', xp: 30, passes: s => s.played && s.snare.every((value, index) => value === (index === 2 || index === 6)) && s.hat.every((value, index) => value === (index % 2 === 1)) },
  ],
  'map-scale': [
    { id: 'one-km', title: 'One kilometer', task: 'Set a distance of 1 km at a scale of 1:25,000.', hint: 'At this scale, 1 cm represents 250 m.', xp: 20, passes: s => s.scale === 25000 && s.meters === 1000 },
    { id: 'three-km', title: 'Three-kilometer route', task: 'Set a distance of 3 km at a scale of 1:50,000.', hint: 'At 1:50,000, 2 cm represents 1 km.', xp: 30, passes: s => s.scale === 50000 && s.meters === 3000 },
  ],
  'event-loop': [
    { id: 'first-prediction', title: 'Console forecast', task: 'Predict the complete output of the script, promise, and timer example before stepping through it.', hint: 'The synchronous script finishes, then the promise callback runs, then the timer.', xp: 20, passes: s => s.correct.includes('basic') },
    { id: 'timer-prediction', title: 'Between timers', task: 'Predict the output when a timer queues a microtask, before stepping through the example.', hint: 'Drain microtasks after the first timer callback and before running the second.', xp: 30, passes: s => s.correct.includes('timers') },
  ],
  'bill-splitter': [
    { id: 'rounding', title: 'Find the extra cent', task: 'Split $10 across three people with no tip and find the person who pays $3.34.', hint: 'Choose USD and set the tip to zero. One share is a cent larger than the other two.', xp: 20, passes: s => s.currency === 'USD' && s.amount === 10 && s.tipPercent === 0 && s.people === 3 && s.base === 333 && s.extraPeople === 1 },
    { id: 'cover-tip', title: 'One person covers the tip', task: 'Split a $60 bill three ways, then have one person pay the entire 15% tip.', hint: 'Select USD and One person covers the tip. That person pays $29.', xp: 30, passes: s => s.currency === 'USD' && s.amount === 60 && s.tipPercent === 15 && s.people === 3 && s.oneTips && s.tipMinor === 900 },
  ],
  'paint-estimator': [
    { id: 'room-estimate', title: 'A small room', task: 'Estimate 6.4 L for a 4 m by 3 m room with 2.5 m walls, 3 m² excluded, two coats, and 10 m²/L coverage. Use 0% extra.', hint: 'Calculate the wall area first, subtract the openings, then apply both coats.', xp: 20, passes: s => s.edited && s.length === 4 && s.width === 3 && s.height === 2.5 && s.openings === 3 && s.coats === 2 && s.coverage === 10 && s.extra === 0 },
    { id: 'whole-cans', title: 'Whole cans only', task: 'Start from the same 6.4 L estimate. Add 10% extra and choose 2.5 L cans. The total should fit in three cans.', hint: 'The extra allowance brings the estimate to 7.04 L. Round the can count up.', xp: 30, passes: s => s.extra === 10 && s.can === 2.5 && s.count === 3 && Math.abs(s.liters - 7.04) < .001 },
  ],
  'recipe-scaler': [
    { id: 'half-batch', title: 'Half a batch', task: 'Resize a four-serving recipe to two servings.', hint: 'Set the original servings to 4 and the desired servings to 2.', xp: 20, passes: s => s.original === 4 && s.target === 2 },
    { id: 'double-batch', title: 'A bigger table', task: 'Resize a four-serving recipe to eight and scale an ingredient from ¾ to 1½.', hint: 'Type 3/4 into an ingredient quantity and set the desired servings to 8.', xp: 30, passes: s => s.original === 4 && s.target === 8 && s.quantities.includes(.75) },
  ],
  'unit-converter': [
    { id: 'freezing', title: 'Freezing point', task: 'Convert 0 °C to 32 °F.', hint: 'Pick Temperature and set Celsius as the starting unit.', xp: 20, passes: s => s.from === 'c' && s.to === 'f' && s.amount === 0 },
    { id: 'kilometers', title: 'On the road', task: 'Convert 5 miles to kilometers.', hint: 'Choose Length and switch the starting unit to miles.', xp: 30, passes: s => s.from === 'mi' && s.to === 'km' && s.amount === 5 },
  ],
  'memory-match': [
    { id: 'first-board', title: 'First full board', task: 'Find every matching pair on any board.', hint: 'Keep track of where each symbol was revealed.', xp: 20, passes: s => s.won },
    { id: 'eight-pairs', title: 'Eight-pair board', task: 'Finish a game on the 8-pair board.', hint: 'Switch Board size before starting a new game.', xp: 30, passes: s => s.won && s.pairs === 8 },
  ],
  'az-900': [
    { id: 'first-mission', title: 'First mission', task: 'Complete any Azure mission.', xp: 20, passes: s => s.completed >= 1 },
    { id: 'all-missions', title: 'Azure learning path', task: 'Complete every Azure mission.', xp: 50, passes: s => s.completed === s.total },
  ],
  javascript: [
    { id: 'first-mission', title: 'First mission', task: 'Complete any JavaScript mission.', xp: 20, passes: s => s.completed >= 1 },
    { id: 'all-missions', title: 'JavaScript learning path', task: 'Complete every JavaScript mission.', xp: 40, passes: s => s.completed === s.total },
  ],
  'discount-calculator': [
    { id: 'sale-price', title: 'Sale at checkout', task: 'Start with 1,000, take 20% off, and apply 5% tax. Find the total of 840.', hint: 'The discount brings the price to 800 before tax.', xp: 20, passes: s => s.price === 1000 && s.rate === 20 && s.tax === 5 && s.total === 84000 },
    { id: 'full-price-comparison', title: 'Compare the savings', task: 'Compare a 15% discount and 18% tax on an original price of 2,500. Find the savings versus full price with tax.', hint: 'Full price with tax would be 2,950. Compare that with the discounted checkout price.', xp: 30, passes: s => s.price === 2500 && s.rate === 15 && s.tax === 18 && s.saved === 44250 },
  ],
  'budget-planner': [
    { id: 'balance', title: 'Balance the plan', task: 'Adjust the example or add your own numbers. Include three expenses and stay at or below income.', hint: 'Subtract both expenses and planned savings from income.', xp: 20, passes: s => s.edited && s.count >= 3 && s.income > 0 && s.left >= 0 },
    { id: 'save-ten', title: 'Set money aside', task: 'Make a balanced plan with three expenses and set aside at least 10% of income.', hint: 'For income of 40,000, the goal is at least 4,000 in planned savings.', xp: 30, passes: s => s.edited && s.count >= 3 && s.income > 0 && s.left >= 0 && s.savings >= s.income * .1 },
  ],
  'trip-cost': [
    { id: 'round-trip', title: 'There and back', task: 'Estimate fuel for a round trip of 150 km each way at 8 L per 100 km.', hint: 'Round trip doubles the distance. The result is 24 L.', xp: 20, passes: s => s.round && s.distance === 150 && s.efficiency === 8 && s.liters === 24 },
    { id: 'four-people', title: 'Split the drive', task: 'Split fuel four ways for an 80 km one-way trip at 5.5 L per 100 km and 1.75 per liter.', hint: 'The trip uses 4.4 L and costs 7.70 before the split.', xp: 30, passes: s => !s.round && s.distance === 80 && s.efficiency === 5.5 && s.price === 1.75 && s.people === 4 && s.total === 770 },
  ],
  'time-zone-planner': [
    { id: 'three-cities', title: 'Meet across three cities', task: 'Compare Kolkata, London, and New York for a 15:00 UTC start.', hint: 'Set the starting city to UTC. Choose any date and enter 15:00.', xp: 20, passes: s => s.source === 'UTC' && s.hour === 15 && s.minute === 0 && s.selected.includes('Asia/Kolkata') && s.selected.includes('Europe/London') && s.selected.includes('America/New_York') },
    { id: 'previous-day', title: 'Across midnight', task: 'Choose a 02:00 UTC start and include Los Angeles. Find the city that is still on the previous day.', hint: 'Los Angeles is several hours behind UTC.', xp: 30, passes: s => s.source === 'UTC' && s.hour === 2 && s.minute === 0 && s.selected.includes('America/Los_Angeles') && s.previousDay },
  ],
  'focus-timer': [
    { id: 'focus-session', title: 'A focused minute', task: 'Complete a focus session. A one-minute session is enough.', hint: 'Start the timer and let it reach zero. You can change the duration before starting.', xp: 20, passes: s => s.focused >= 1 },
    { id: 'full-cycle', title: 'Focus and recover', task: 'Complete a focus session and a break.', hint: 'When the focus timer finishes, press Start to begin the break.', xp: 30, passes: s => s.focused >= 1 && s.breaks >= 1 },
  ],
  'decision-matrix': [
    { id: 'four-options', title: 'Compare four options', task: 'Add a fourth option and enter valid scores against at least three criteria.', hint: 'Use Add option. Scores range from 0 to 10.', xp: 20, passes: s => s.edited && s.options >= 4 && s.criteria >= 3 },
    { id: 'tradeoffs', title: 'Reweight your priorities', task: 'Set three or more criteria with a combined weight of 20 and see how the options rank.', hint: 'The weights can be 10, 6, and 4, or another combination that adds up to 20.', xp: 30, passes: s => s.edited && s.criteria >= 3 && s.weightTotal === 20 },
  ],
  'checklist-builder': [
    { id: 'first-list', title: 'Make a short list', task: 'Add at least three tasks and check off one of them.', hint: 'Try a packing list, an errand list, or a list for studying.', xp: 20, passes: s => s.total >= 3 && s.done >= 1 },
    { id: 'all-done', title: 'Done for today', task: 'Check off every task in a list of at least three.', hint: 'The completed count should match the total before you remove any tasks.', xp: 30, passes: s => s.total >= 3 && s.done === s.total },
  ],
  'text-workbench': [
    { id: 'duplicate-lines', title: 'One of each', task: 'Remove at least one duplicate line and leave at least two lines of text.', hint: 'Try typing Apple, Banana, Apple on separate lines, then remove duplicates.', xp: 20, passes: s => s.action === 'dedupe' && s.removedLines >= 1 && s.lines >= 2 },
    { id: 'tidy-list', title: 'A tidy draft', task: 'Use Trim and remove blank lines to remove at least two lines from a draft containing five words or more.', hint: 'Two empty lines between sentences count toward the goal.', xp: 30, passes: s => s.action === 'clean' && s.removedLines >= 2 && s.words >= 5 },
  ],
  'random-picker': [
    { id: 'three-draws', title: 'Three draws', task: 'Add or keep at least four choices, then make three draws without repeats.', hint: 'Leave Draw without repeats checked.', xp: 20, passes: s => s.total >= 4 && s.draws >= 3 && s.unique },
    { id: 'empty-bag', title: 'Draw them all', task: 'Draw every choice from a list of at least four without repeats.', hint: 'Keep drawing until the app tells you there are no choices left.', xp: 30, passes: s => s.total >= 4 && s.unique && s.remaining === 0 },
  ],
  'flashcard-maker': [
    { id: 'three-recalled', title: 'Recall three cards', task: 'Recall at least three cards in one review.', hint: 'Try saying the answer before clicking Reveal, then mark it Got it if you recalled it.', xp: 20, passes: s => s.recalled >= 3 },
    { id: 'try-again', title: 'Come back to a card', task: 'Use Again later at least once, then finish a deck of three or more cards.', hint: 'Again later places that card at the end of the current review.', xp: 30, passes: s => s.count >= 3 && s.retries >= 1 && s.complete },
  ],
  'typing-sprint': [
    { id: 'steady-typing', title: 'Steady typing', task: 'Finish a sprint with at least 40 correct characters and 90% accuracy.', hint: 'Go slowly enough to match punctuation and spaces. You can click Finish before time runs out.', xp: 20, passes: s => s.finished && !s.assisted && s.correct >= 40 && s.accuracy >= 90 },
    { id: 'accurate-sprint', title: 'An accurate sprint', task: 'Finish with at least 100 correct characters and 95% accuracy.', hint: 'Choose a longer time limit and prioritize matching the passage.', xp: 30, passes: s => s.finished && !s.assisted && s.correct >= 100 && s.accuracy >= 95 },
  ],
  'number-target': [
    { id: 'first-target', title: 'Reach 20', task: 'Solve the warm-up puzzle.', hint: 'Combine 2 and 3 before multiplying.', xp: 20, passes: s => s.solved.includes('starter') },
    { id: 'expert-target', title: 'Reach 125', task: 'Solve the expert puzzle with all four tiles.', hint: 'How can you make 15 and multiply it by 8?', xp: 30, passes: s => s.solved.includes('expert') },
  ],
  'date-calculator': [
    { id: 'working-week', title: 'Count a weekday stretch', task: 'Find a five-day span containing only weekdays, with both dates included.', hint: 'Pick a Monday and the Friday that follows it. Turn on Include both dates.', xp: 20, passes: s => !s.adding && s.inclusive && s.count === 5 && s.weekdays === 5 },
    { id: 'fortnight', title: 'Two weeks later', task: 'Use the offset mode to move a date exactly 14 days forward.', hint: 'Set two weeks and zero days, or enter 14 days.', xp: 30, passes: s => s.adding && s.total === 14 },
  ],
  'work-hours': [
    { id: 'across-midnight', title: 'The night shift', task: 'Enter one shift from 22:00 to 06:30 with a 30-minute break. Find eight working hours.', hint: 'The calculator counts the earlier end time as the following day.', xp: 20, passes: s => s.shifts === 1 && s.overnight && s.total === 480 },
    { id: 'two-shifts', title: 'Two days of work', task: 'Total exactly 15½ hours across two shifts, one of them overnight.', hint: 'Load the example to see one 7½-hour shift and one 8-hour shift.', xp: 30, passes: s => s.shifts === 2 && s.overnight && s.total === 930 },
  ],
  'unit-price': [
    { id: 'better-deal', title: 'Compare different sizes', task: 'Compare 250 grams for 90 with one kilogram for 320. Find the lower price per kilogram.', hint: 'Enter 250 g in Package A and 1 kg in Package B.', xp: 20, passes: s => s.family === 'weight' && s.winner === 'b' && s.a === 360 && s.b === 320 },
    { id: 'equal-value', title: 'Different sizes, equal price', task: 'Set up two volume packages that both cost 80 per liter.', hint: 'A package of 500 mL for 40 costs the same per liter as 1 L for 80.', xp: 30, passes: s => s.family === 'volume' && s.winner === 'tie' && Math.abs(s.a - 80) < 1e-8 },
  ],
  'savings-goal': [
    { id: 'monthly-plan', title: 'Five-month goal', task: 'Start with 5,000 already saved. Find the monthly amount needed to reach 10,000 in five months.', hint: 'The difference is 5,000. Divide it across five contributions.', xp: 20, passes: s => s.target === 1000000 && s.current === 500000 && s.months === 5 && s.required === 100000 },
    { id: 'round-up', title: 'Count full months', task: 'Start from zero and save 300 per month toward 1,000. Find the first month you reach the target.', hint: 'Three contributions are only 900. The fourth meets the target.', xp: 30, passes: s => s.target === 100000 && s.current === 0 && s.monthly === 30000 && s.duration === 4 },
  ],
  'percentage-calculator': [
    { id: 'find-the-share', title: 'Part of a whole', task: 'Find what percentage 18 is of 60.', hint: 'Choose One number as a percentage of another. Enter 18 as the part.', xp: 20, passes: s => s.mode === 'share' && s.a === 18 && s.b === 60 && s.value === 30 },
    { id: 'decrease', title: 'Measure a decrease', task: 'Calculate the percentage change from 80 to 60.', hint: 'Enter the higher starting amount first. The answer is negative.', xp: 30, passes: s => s.mode === 'change' && s.a === 80 && s.b === 60 && s.value === -25 },
  ],
  'grade-planner': [
    { id: 'weighted-goal', title: 'Plan for 90%', task: 'Use example grades and find the average needed on the remaining work to finish with 90%.', hint: 'Set the target to 90%. The remaining 50% must average 96%.', xp: 20, passes: s => s.target === 90 && s.remaining === 50 && Math.abs(s.needed - 96) < 1e-8 },
    { id: 'final-grade', title: 'Finish the course', task: 'Enter at least three completed items whose weights add up to 100%.', hint: 'Add one assessment with a 50% weight to the example.', xp: 30, passes: s => s.rows >= 3 && s.remaining < 1e-8 && Math.abs(s.weight - 100) < 1e-8 },
  ],
  'aspect-ratio': [
    { id: 'landscape-thumbnail', title: 'Landscape thumbnail', task: 'Resize 1920 × 1080 to 640 pixels wide and find the new height.', hint: 'Leave the original at 16:9 and choose Width for the new size.', xp: 20, passes: s => s.width === 1920 && s.height === 1080 && s.wider === 640 && s.taller === 360 },
    { id: 'rotate-and-resize', title: 'Portrait resize', task: 'Rotate the same original and produce a 360 × 640 portrait.', hint: 'Use Rotate original dimensions and set the new height to 640.', xp: 30, passes: s => s.width === 1080 && s.height === 1920 && s.wider === 360 && s.taller === 640 },
  ],
  'json-workbench': [
    { id: 'pretty-print', title: 'Make it readable', task: 'Format valid JSON into multiple lines.', hint: 'The sample JSON is ready to format.', xp: 20, passes: s => s.action === 'format' && s.multiline },
    { id: 'pack-it', title: 'Pack it down', task: 'Minify JSON and remove at least ten UTF-8 bytes of whitespace.', hint: 'Format the sample first so there is whitespace to remove.', xp: 30, passes: s => s.action === 'minify' && s.saved >= 10 },
  ],
  'csv-viewer': [
    { id: 'find-rows', title: 'Find part of a table', task: 'Load a table of at least three rows, then search until only some of the rows match.', hint: 'In the sample, searching for Pantry keeps the rice and tea rows.', xp: 20, passes: s => s.total >= 3 && s.searched && s.filtered > 0 && s.filtered < s.total },
    { id: 'semicolon', title: 'Another delimiter', task: 'Load a semicolon-separated table with at least two data rows.', hint: 'Try copying the sample and replacing separators with semicolons, or paste a simple two-column table.', xp: 30, passes: s => s.total >= 2 && s.delimiter === ';' },
  ],
  'statistics-playground': [
    { id: 'mean-moves', title: 'Spot the outlier', task: 'Use the example to predict which statistic moves farther when you add 100.', hint: 'The mean uses every value. The median only uses the middle of the sorted sample.', xp: 20, passes: s => s.correct && s.answer === 'mean' },
  ],
  'image-resizer': [
    { id: 'half-image', title: 'Half-size preview', task: 'Resize the sample to 320 × 200 as PNG while keeping its aspect ratio.', hint: 'Load the sample, leave the lock on, and set width to 320.', xp: 20, passes: s => s.width === 320 && s.height === 200 && s.type === 'image/png' && s.locked },
    { id: 'square-export', title: 'Square JPEG', task: 'Prepare a 256 × 256 JPEG with the aspect-ratio lock off.', hint: 'Turn off Keep original aspect ratio before setting both dimensions.', xp: 30, passes: s => s.width === 256 && s.height === 256 && s.type === 'image/jpeg' && !s.locked },
  ],
  'number-base': [
    { id: 'binary-42', title: 'Read binary', task: 'Enter 101010 in binary and find its decimal value.', hint: 'Select Binary before entering the digits. The decimal result is 42.', xp: 20, passes: s => s.radix === 2 && s.decimal === '42' },
    { id: 'hex-255', title: 'Read hexadecimal', task: 'Convert FF from hexadecimal to decimal.', hint: 'Each F represents 15, so the value is 15 × 16 + 15.', xp: 30, passes: s => s.radix === 16 && s.decimal === '255' },
  ],
  'digital-storage': [
    { id: 'binary-size', title: 'Binary size units', task: 'Convert 1 GiB to MiB.', hint: 'Binary units step by 1,024.', xp: 20, passes: s => s.amount === 1 && s.from === 'GiB' && s.to === 'MiB' && s.value === 1024 },
    { id: 'transfer-time', title: 'A quick transfer', task: 'Estimate how long 100 MB takes at 20 Mbps.', hint: '100 MB is 800 megabits, so divide by 20.', xp: 30, passes: s => s.from === 'MB' && s.amount === 100 && s.transfer === 40 },
  ],
  'time-converter': [
    { id: 'days-hours', title: 'One and a half days', task: 'Convert 1.5 days to hours.', hint: 'There are 24 hours in each day.', xp: 20, passes: s => s.amount === 1.5 && s.from === 'days' && s.to === 'hours' && s.seconds === 129600 },
    { id: 'fraction-second', title: 'Half a second', task: 'Convert 500 milliseconds to seconds.', hint: 'A second contains 1,000 milliseconds.', xp: 30, passes: s => s.amount === 500 && s.from === 'milliseconds' && s.to === 'seconds' && s.seconds === .5 },
  ],
  'timestamp-converter': [
    { id: 'epoch-zero', title: 'The Unix epoch', task: 'Convert Unix timestamp zero in seconds to a UTC date.', hint: 'Choose Unix timestamp to date and enter 0.', xp: 20, passes: s => s.mode === 'from' && s.epoch === 0 && s.unit === 1000 },
    { id: 'year-2000', title: 'Midnight in 2000', task: 'Convert 1 January 2000 at midnight UTC to Unix time.', hint: 'Choose UTC date to Unix timestamp and enter 2000-01-01 at 00:00.', xp: 30, passes: s => s.mode === 'to' && s.epoch === 946684800000 },
  ],
  'color-converter': [
    { id: 'rgb-blue', title: 'RGB to HEX', task: 'Convert RGB 51, 102, 153 to HEX.', hint: 'Enter rgb(51, 102, 153) in RGB mode.', xp: 20, passes: s => s.mode === 'rgb' && s.hex === '#336699' },
    { id: 'half-opacity', title: 'Transparent shorthand', task: 'Enter the short HEX color #F008 and find its opacity and full HEX form.', hint: 'Each shorthand digit is repeated in the long form, including the alpha digit.', xp: 30, passes: s => s.mode === 'hex' && s.hex === '#FF000088' && s.alpha === 136 },
  ],
  'text-encoding': [
    { id: 'url-space', title: 'Encode a space', task: 'Encode the text Many Doors as a URL component.', hint: 'A literal space becomes %20.', xp: 20, passes: s => s.format === 'url' && s.mode === 'encode' && s.output === 'Many%20Doors' },
    { id: 'base64-return', title: 'Read Base64', task: 'Decode TWFueSBEb29ycw== as Base64.', hint: 'Set the operation to Decode before pasting the example.', xp: 30, passes: s => s.format === 'base64' && s.mode === 'decode' && s.output === 'Many Doors' },
  ],
  'roman-numerals': [
    { id: 'roman-1999', title: 'The year 1999', task: 'Convert 1999 to Roman numerals.', hint: 'Combine M, CM, XC, and IX.', xp: 20, passes: s => s.mode === 'to' && s.number === 1999 },
    { id: 'roman-49', title: 'Read XLIX', task: 'Convert XLIX to a number.', hint: 'XL is 40 and IX is 9.', xp: 30, passes: s => s.mode === 'from' && s.number === 49 },
  ],
  'json-csv-converter': [
    { id: 'csv-ready', title: 'Two rows to CSV', task: 'Convert two or more flat JSON records to CSV.', hint: 'Load the example in JSON to CSV mode.', xp: 20, passes: s => s.mode === 'to-csv' && s.count >= 2 },
    { id: 'json-ready', title: 'Rows to JSON', task: 'Convert CSV with a header and two or more rows to JSON.', hint: 'Switch to CSV to JSON and load its example.', xp: 30, passes: s => s.mode === 'to-json' && s.count >= 2 },
  ],
  'calendar-exporter': [
    { id: 'short-meeting', title: 'A half-hour event', task: 'Prepare a calendar event lasting exactly 30 minutes.', hint: 'Try 09:00 to 09:30 on the same day.', xp: 20, passes: s => !s.allDay && s.minutes === 30 },
    { id: 'weekend', title: 'An all-day weekend', task: 'Prepare a two-day all-day event.', hint: 'Choose consecutive dates. Both are included.', xp: 30, passes: s => s.allDay && s.days === 2 },
  ],
  'expense-tracker': [
    { id: 'three-expenses', title: 'Start a ledger', task: 'Record three expenses. You can use example amounts.', hint: 'Enter an amount, choose a category, and select Add expense for each.', xp: 20, passes: s => s.entries >= 3 },
    { id: 'focused-expenses', title: 'Find a category', task: 'Filter three or more expenses to one category with fewer matching entries.', hint: 'Add expenses from different categories so a filter can narrow the list.', xp: 30, passes: s => s.entries >= 3 && !!s.category && s.matching > 0 && s.matching < s.entries },
  ],
};
