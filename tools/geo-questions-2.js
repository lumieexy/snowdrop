// Question sets for the Sec 3-4 Geography tools (copied from tuition-content/geog-src/tool-questions-34.js; do not edit by hand).
(TT => {
const module = { exports: {} };
// Final question sets for the Sec 3-4 Geography tools. Copy into tools/geo-questions-2.js as TT.geoBank and draw questions with make().
// Each set: [question with {} for the item, options, items]. Item: [text, index of the right option, reason]. The reason is shown after ANY answer.
const bank = {
  windrain: {
    easy: [
      ['Which is it? {}', ['sea breeze', 'land breeze', 'relief rain', 'convectional rain'], [
        ['A wind that blows from the sea to the land by day', 0, 'A wind is named after where it comes from: this one comes from the sea.'],
        ['A wind that blows from the land to the sea at night', 1, 'A wind is named after where it comes from: this one comes from the land.'],
        ['Rain that forms when moist wind is forced up over high land', 2, 'Relief means the height and shape of the land.'],
        ['Rain that forms when the sun heats the ground and warm, moist air rises', 3, 'Heated air rising is called convection.'],
        ['Heavy afternoon rain on a hot day, with a tall cloud', 3, 'The ground heats up through the morning, so warm air rises and the tall cloud forms by afternoon.']]],
      ['Where does this wind come from? {}', ['the sea', 'the land', 'the northeast', 'the southwest'], [
        ['A sea breeze', 0, 'Winds are named after where they come from.'], ['A land breeze', 1, 'Winds are named after where they come from.'],
        ['The Northeast monsoon', 2, 'Winds are named after where they come from.'], ['The Southwest monsoon, when it reaches Singapore', 3, 'Winds are named after where they come from.']]]],
    medium: [
      ['Higher or lower air pressure? {}', ['higher', 'lower'], [
        ['Over the land on a sunny afternoon, compared with the sea', 1, 'Land heats faster than the sea. Warm air rises, so pressure there is lower.'],
        ['Over the sea on a sunny afternoon, compared with the land', 0, 'The sea is cooler, so the air is denser and sinks: pressure is higher.'],
        ['Over the land on a clear night, compared with the sea', 0, 'Land cools faster than the sea at night. Cool air sinks, so pressure is higher.'],
        ['Over Asia in January, compared with Australia', 0, 'It is winter in Asia: cold air is dense, so pressure is higher.'],
        ['Over Asia in July, compared with Australia', 1, 'It is summer in Asia: warm air rises, so pressure is lower.']]],
      ['What happens to the wind? {}', ['it blows faster', 'it blows more slowly', 'it bends to the right', 'it bends to the left'], [
        ['The pressure difference between two places gets larger', 0, 'A stronger pressure gradient pushes air harder.'],
        ['The pressure difference between two places gets smaller', 1, 'A weaker pressure gradient pushes air less.'],
        ['It moves from a smooth sea onto rough, hilly land', 1, 'Rough land causes more friction, which slows the wind.'],
        ['The Coriolis force acts on it in the Northern Hemisphere', 2, 'Right in the Northern Hemisphere, left in the Southern Hemisphere.'],
        ['The Coriolis force acts on it in the Southern Hemisphere', 3, 'Right in the Northern Hemisphere, left in the Southern Hemisphere.']]],
      ['Windward or leeward side of a mountain? {}', ['windward', 'leeward'], [
        ['Moist air is forced to rise', 0, 'The windward side faces the wind.'], ['Most of the relief rain falls here', 0, 'Air cools as it rises on this side, so water vapour condenses.'],
        ['The rain shadow', 1, 'The air has already lost much of its moisture.'], ['Air sinks and gets warmer', 1, 'Sinking air warms, so clouds do not form easily.']]]],
    hard: [
      ['What happens NEXT? {}', ['warm air over the land rises', 'air blows from the sea to the land', 'water vapour condenses into cloud', 'drier air sinks on the leeward side'], [
        ['Sea breeze: the sun heats the land faster than the sea', 0, 'Heated air becomes less dense, so it rises. Pressure over the land falls.'],
        ['Sea breeze: pressure over the land becomes lower than over the sea', 1, 'Air moves from higher to lower pressure.'],
        ['Relief rain: moist air rises up the mountain and cools', 2, 'Cooler air can hold less water vapour, so some condenses.'],
        ['Relief rain: rain has fallen on the windward side', 3, 'The air has lost moisture. It passes over the top and sinks.']]],
      ['From which direction does the main wind reach Singapore? {}', ['northeast', 'southwest'], [
        ['In January', 0, 'This is the Northeast monsoon: wind blows out from high pressure over cold Asia.'], ['In February', 0, 'This is still the Northeast monsoon season.'],
        ['In July', 1, 'This is the Southwest monsoon: wind leaves Australia as a southeast wind and bends right after crossing the equator.'], ['In August', 1, 'This is the Southwest monsoon season.']]],
      ['What is the main reason? {}', ['a pressure difference', 'friction', 'the Coriolis force', 'condensation'], [
        ['Air starts to move from one place to another', 0, 'Wind starts because of a pressure difference. Friction and the Coriolis force only change it.'],
        ['Wind over a city is slower than wind over the open sea nearby', 1, 'Buildings make the surface rough, which slows the wind.'],
        ['The southeast wind from Australia arrives in Singapore as a southwest wind', 2, 'After crossing the equator the wind bends to the right.'],
        ['Water vapour in rising air turns into cloud droplets', 3, 'Condensation is water vapour turning into liquid as it cools.']]]]
  },
  greenhouse: {
    easy: [
      ['Short-wave or long-wave radiation? {}', ['short-wave', 'long-wave'], [
        ['Radiation that arrives from the sun', 0, 'The sun is very hot, so it gives out mostly short-wave radiation.'], ["Radiation given out by Earth's warm surface", 1, "Earth's surface is much cooler than the sun, so it gives out long-wave radiation."],
        ['The kind that greenhouse gases absorb most', 1, 'Greenhouse gases let most short-wave radiation in but absorb long-wave radiation.'], ['The kind that passes through the atmosphere most easily on its way in', 0, 'Most short-wave radiation passes through the atmosphere.']]],
      ['Which gas is mainly added by this? {}', ['carbon dioxide', 'methane', 'nitrous oxide'], [
        ['Burning coal, oil and natural gas', 0, 'Fossil fuels contain carbon. Burning them releases carbon dioxide.'], ['Burning forest to clear land', 0, 'Carbon stored in the trees is released as carbon dioxide.'],
        ['Cattle farming', 1, 'Cattle release methane when they digest food.'], ['Flooded rice fields', 1, 'Bacteria in wet soil with little oxygen make methane.'],
        ['Food waste rotting in a landfill', 1, 'Waste rotting with little oxygen gives off methane.'], ['Using a lot of nitrogen fertiliser', 2, 'Bacteria in the soil turn some of the nitrogen into nitrous oxide.']]]],
    medium: [
      ['Natural or enhanced greenhouse effect? {}', ['natural', 'enhanced'], [
        ['It keeps Earth warm enough for life', 0, 'Without it, the average would be about −18 °C instead of about 15 °C.'], ['It happened before there were factories', 0, 'Greenhouse gases such as water vapour and carbon dioxide have always been in the air.'],
        ['It is caused by extra gases from human activities', 1, 'Enhanced means made stronger.'], ['It makes the average temperature rise over the last century', 1, 'More gases send back more long-wave radiation.']]],
      ['What happens NEXT? {}', ['the surface warms', 'the surface gives out long-wave radiation', 'greenhouse gases absorb some of it', 'some is sent back to the surface'], [
        ["Earth's surface absorbs short-wave radiation", 0, 'Absorbing energy makes the surface warmer.'], ["Earth's surface has warmed up", 1, 'Warm surfaces give out long-wave radiation.'],
        ['Long-wave radiation travels up into the atmosphere', 2, 'Greenhouse gases absorb long-wave radiation.'], ['Greenhouse gases have absorbed long-wave radiation', 3, 'They give it out again in all directions, so some comes back down.']]],
      ['True or false? {}', ['true', 'false'], [
        ['The hole in the ozone layer is the main cause of global warming', 1, 'Ozone loss lets in more ultraviolet. It is a different problem.'], ['The greenhouse effect is always bad for life', 1, 'The natural greenhouse effect keeps Earth warm enough for life.'],
        ['Cutting down forest weakens a carbon sink', 0, 'Trees take in and store carbon dioxide.'], ['Oceans are a carbon sink', 0, 'Oceans absorb carbon dioxide from the air.']]]],
    hard: [
      ['Which box does it go in? {}', ['cause of the enhanced greenhouse effect', 'mitigation', 'adaptation'], [
        ['Making electricity from coal', 0, 'It adds carbon dioxide.'], ['Clearing forest for farms', 0, 'It releases stored carbon and weakens a sink.'], ['Making electricity from sunlight', 1, 'It lowers emissions, so it tackles the cause.'],
        ['Replanting forest', 1, 'It strengthens a carbon sink, so it tackles the cause.'], ['Taking the train instead of driving', 1, 'It lowers emissions for each traveller.'], ['Using less energy to cool a building', 1, 'It lowers emissions from making electricity.'],
        ['Building a sea wall', 2, 'It copes with rising seas. It does not lower emissions.'], ['Planting crops that survive drought', 2, 'It copes with a drier climate.'], ['Setting up a flood warning system', 2, 'It lessens harm from floods. It does not lower emissions.'], ['Storing rainwater for dry months', 2, 'It copes with less reliable rain.']]]]
  },
  tectonics: {
    easy: [
      ['Which word fits? {}', ['focus', 'epicentre', 'fault', 'seismic waves'], [
        ['The point underground where the rock first slips', 0, 'The focus is inside the Earth.'], ['The point on the surface directly above the focus', 1, 'Epi- means above.'],
        ['A crack in the rock where the two sides can move', 2, 'Stress builds up along a fault.'], ['Energy that spreads out when the rock slips', 3, 'Seismic waves shake the ground.']]],
      ['Shield volcano or stratovolcano? {}', ['shield volcano', 'stratovolcano'], [
        ['Gentle slopes and a wide base', 0, 'Runny lava flows far before it cools, so the slopes are gentle.'], ['Steep sides made of layers of ash and lava', 1, 'Strato means layers.'],
        ['Runny magma with little trapped gas', 0, 'Gas escapes easily, so eruptions are usually gentle.'], ['Thick, sticky magma with a lot of gas', 1, 'Gas is trapped and pressure builds, so eruptions can be violent.'], ['It usually erupts violently', 1, 'Trapped gas bursts out.']]]],
    medium: [
      ['Which hazard is it? {}', ['tephra', 'lahar', 'pyroclastic flow', 'soil liquefaction', 'tsunami'], [
        ['Rock pieces and ash thrown into the air by an eruption', 0, 'Tephra ranges from fine ash to large blocks.'], ['A fast flow of mud: volcanic ash mixed with water', 1, 'Heavy rain or melting ice can supply the water.'],
        ['A very hot, fast cloud of gas, ash and rock rushing down a volcano', 2, 'It is too fast and too hot to outrun.'], ['Wet, loose soil acts like a liquid when shaken', 3, 'Buildings can sink or tilt.'], ['Large sea waves started by sudden movement of the seabed', 4, 'A tsunami can reach coasts far away.']]],
      ['How many times larger is the ground movement on a seismogram? {}', ['10 times', '100 times', '1000 times'], [
        ['Magnitude 6 compared with magnitude 5', 0, 'One step up: 10 times.'], ['Magnitude 7 compared with magnitude 5', 1, 'Two steps up: 10 × 10 = 100 times.'], ['Magnitude 8 compared with magnitude 6', 1, 'Two steps up: 10 × 10 = 100 times.'], ['Magnitude 8 compared with magnitude 5', 2, 'Three steps up: 10 × 10 × 10 = 1000 times.']]],
      ['About how many times more energy is released? {}', ['32 times', '1000 times'], [
        ['Magnitude 7 compared with magnitude 6', 0, 'One step up: about 32 times.'], ['Magnitude 7 compared with magnitude 5', 1, 'Two steps up: about 32 × 32, which is about 1000 times.'], ['Magnitude 9 compared with magnitude 8', 0, 'One step up: about 32 times.']]],
      ['Which scale fits best? {}', ['Moment Magnitude scale', 'Volcanic Explosivity Index'], [
        ['The size of a very large earthquake', 0, 'It is more reliable than the Richter scale for large earthquakes.'], ['How explosive an eruption was', 1, 'The index runs from 0 to 8.'], ['A measure that looks at the volume of material and the height of the cloud', 1, 'It also considers how long the eruption lasted.']]]],
    hard: [
      ['Hazard, exposure or vulnerability? {}', ['hazard', 'exposure', 'vulnerability'], [
        ['The ground shakes for 90 seconds', 0, 'This is about the event itself.'], ['The magma has a lot of trapped gas', 0, 'This makes the eruption itself more explosive.'], ['Many people live close to the epicentre', 1, 'More people are in the place that is hit.'],
        ['A town stands on the slopes of a volcano', 1, 'People and buildings are in the danger area.'], ['Homes are badly built and not reinforced', 2, 'They are more easily damaged.'], ['The town stands on soft, wet soil', 2, 'Soft soil shakes more and may liquefy, so buildings are more easily damaged.'], ['People have never had an earthquake drill', 2, 'They are less able to protect themselves.']]],
      ['Which part of the risk does this action lower most? {}', ['hazard', 'exposure', 'vulnerability'], [
        ['Not allowing homes near a volcano crater', 1, 'Fewer people and buildings are in the danger area.'], ['Making buildings earthquake-resistant', 2, 'Buildings are less likely to collapse.'], ['Holding drills and packing emergency kits', 2, 'People are better able to cope.'], ['Keeping a wide open space beside a known fault', 1, 'Fewer buildings stand where the ground may break.']]]]
  },
  tourismcycle: {
    easy: [
      ['Dependable or Venturer? {}', ['Dependable', 'Venturer'], [
        ['Plans spending carefully', 0, 'Dependables are careful with money.'], ['Likes a fixed daily routine', 0, 'Dependables prefer structure.'], ['Follows advice from well-known figures', 0, 'Dependables are guided by people with authority.'], ['Enjoys being with friends and family', 0, 'Dependables like familiar company.'],
        ['Spends money readily', 1, 'Venturers are less worried about spending.'], ['Trusts their own judgement', 1, 'Venturers decide for themselves.'], ['Enjoys trying different activities', 1, 'Venturers like variety.'], ['Is happy to be alone', 1, 'Venturers do not need company.']]],
      ['Which stage comes NEXT? {}', ['Involvement', 'Development', 'Consolidation', 'Stagnation'], [
        ['After Exploration', 0, 'Locals begin to offer services to the first tourists.'], ['After Involvement', 1, 'Advertising and new attractions bring many more tourists.'], ['After Development', 2, 'Numbers still grow, but more slowly.'], ['After Consolidation', 3, 'Numbers reach a peak.']]]],
    medium: [
      ['Which stage is it? {}', ['Exploration', 'Involvement', 'Development', 'Consolidation', 'Stagnation'], [
        ['A few people visit on their own to see a waterfall', 0, 'Small numbers, irregular travel and a natural attraction.'], ['Villagers rent out rooms and ask the government for a better road', 1, 'Locals offer services and request public facilities.'],
        ['Hotels, a theme park and workers from other places arrive; numbers climb fast', 2, 'Man-made attractions, advertising and outside workers.'], ['Tourists outnumber locals and most jobs depend on them, but growth is slowing', 3, 'Slower growth and an economy that depends on tourism.'],
        ['Numbers have peaked; beaches are crowded and the water is dirty', 4, 'Carrying capacity has been reached.']]],
      ['Decline or rejuvenation? {}', ['Decline', 'Rejuvenation'], [
        ['Hotels close because visitors choose newer places', 0, 'The place has lost its appeal.'], ['An old harbour opens a new museum, and visitors return', 1, 'A new attraction renews interest.'], ['A run-down resort cleans its beach, adds a music festival and fills its rooms again', 1, 'New attractions bring tourists back.'], ['Visitor numbers drop each year and nothing new is built', 0, 'The place has lost its appeal.']]]],
    hard: [
      ['Yearly tourists in thousands, every 5 years (example data). Which stage are the LAST TWO figures in? {}', ['Development', 'Stagnation', 'Decline', 'Rejuvenation'], [
        ['2, 5, 9, 30, 85', 0, 'The last figure is far above the one before: numbers are climbing fast.'], ['10, 60, 110, 125, 125', 1, 'The last two figures are the same, at the highest level: numbers have peaked.'],
        ['20, 90, 120, 120, 70', 2, 'Numbers were steady at the peak, then fell by 50 thousand.'], ['30, 100, 120, 90, 150', 3, 'Numbers fell from the peak, then rose above the old peak.'], ['4, 8, 15, 45, 110', 0, 'The last figure is far above the one before: numbers are climbing fast.']]],
      ['Who is more likely to choose this holiday? {}', ['Dependables', 'Venturers'], [
        ['A little-known valley with no hotel', 1, 'Venturers like new places and need less structure.'], ['A famous resort with a full guided tour', 0, 'Dependables prefer well-known places and a planned day.'], ['A solo trek planned on the way', 1, 'Venturers trust their own judgement and are happy alone.'], ['A place a famous presenter recommends, with the whole family', 0, 'Dependables follow well-known figures and like family company.']]]]
  },
  seafloor: {
    easy: [
      ['At the ridge, or far from the ridge? {}', ['at the ridge', 'far from the ridge'], [
        ['The youngest rock', 0, 'New crust forms at the ridge.'], ['The oldest rock on the sea floor', 1, 'Older crust has been carried away from the ridge.'], ['The thickest sediment', 1, 'Older crust has had longer to collect sediment.'], ['The thinnest sediment', 0, 'The crust there is new, so little sediment has settled.'], ['Magma rises and cools', 0, 'The plates move apart here, so magma rises.']]]],
    medium: [
      ['Put it in order. What happens NEXT? {}', ['it cools into new basalt', 'iron-rich minerals line up with the magnetic field', 'the plates carry the rock away from the ridge', 'the next rock to form records the opposite direction'], [
        ['Magma rises at the mid-ocean ridge', 0, 'Basalt is the volcanic rock of the oceanic crust.'], ['The new basalt is cooling', 1, "The minerals record the direction of Earth's magnetic field at that time."], ['New rock has formed on both sides of the ridge', 2, 'This is seafloor spreading.'], ["Earth's magnetic field reverses", 3, 'That is why normal and reversed stripes alternate.']]],
      ['What does this evidence show? {}', ['the sea floor spreads equally from the ridge', 'old oceanic crust is destroyed', 'rock further from the ridge is older'], [
        ['The stripe pattern on one side of the ridge is a mirror image of the other', 0, 'Both sides formed at the same time and moved apart.'], ['Oceanic crust is much younger than most continental crust', 1, 'Older oceanic crust sinks at trenches.'], ['Sediment gets thicker with distance from the ridge', 2, 'Sediment has had more time to settle.']]]],
    hard: 'speed'
  }
};
// Spreading speed: km ÷ million years ÷ 10 = cm a year. Only easy numbers, 1 to 8 cm a year.
const speedQ = rnd => {
  const cm = 1 + Math.floor(rnd() * 8), my = 2 + Math.floor(rnd() * 5), km = cm * my * 10, wrong = [cm * 10, cm / 10, cm / 100, cm * my].filter((x, i, l) => l.indexOf(x) === i).map(x => [rnd(), x]).sort((x, y) => x[0] - y[0]).slice(0, 3).map(x => x[1]), nums = [cm, ...wrong].sort((x, y) => x - y), opts = nums.map(x => x + ' cm a year');
  return { q: `A band of rock is ${my} million years old and ${km} km from the ridge (example data). How fast did this side of the sea floor move, on average?`, opts, ans: nums.indexOf(cm), why: `${km} km = ${(km * 100000).toLocaleString('en')} cm. Divide by ${(my * 1e6).toLocaleString('en')} years = ${cm} cm a year.` };
};
// lv: 1 easy, 2 medium, 3 hard. Returns { q, opts, ans, why }. Show the options in this order; do not reveal ans until the student answers.
const make = (tool, lv, rnd = Math.random) => {
  const sets = bank[tool][['easy', 'medium', 'hard'][lv - 1]];
  if (sets === 'speed') return speedQ(rnd);
  const all = sets.flatMap(([q, opts, items]) => items.map(i => [q, opts, i])), [q, opts, [text, ans, why]] = all[Math.floor(rnd() * all.length)];
  return { q: q.replace('{}', () => text), opts, ans, why };
};
if (typeof module !== 'undefined') module.exports = { bank, make, speedQ };

TT.geoBank = module.exports;
})(globalThis.TT = globalThis.TT || {});
