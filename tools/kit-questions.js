// Question sets for the eight toolkit tools (copied from tuition-content/toolkit-src/tool-questions-3.js; do not edit by hand).
(TT => {
const module = { exports: {} };
// Final question sets for the eight new toolkit tools. Same shape as geo-questions-2.js, plus sets worked out by code.
// Each set: [question with {} for the item, options, items]. Item: [text, index of the right option, reason]. The reason is shown after ANY answer.
// An entry may also be a function rnd => { q, opts, ans, why }: it counts as one set.
const bank = {
  electrostatics: {
    easy: [
      ['Attract or repel? {}', ['attract', 'repel'], [
        ['Two positive charges', 1, 'Like charges repel.'], ['Two negative charges', 1, 'Like charges repel.'], ['A positive and a negative charge', 0, 'Unlike charges attract.']]],
      ['Polythene is rubbed with a cloth and becomes negative. {}', ['electrons', 'protons', 'neutrons'], [
        ['Which particles move?', 0, 'Only electrons move. Protons stay in the nucleus.'], ['Which particles does the rod gain?', 0, 'Gaining electrons makes an object negative.']]],
      ['Which way do the field lines point? {}', ['outwards, away from the charge', 'inwards, towards the charge'], [
        ['Around a single positive charge', 0, 'Field lines show the force on a positive charge, which is pushed away.'], ['Around a single negative charge', 1, 'Field lines show the force on a positive charge, which is pulled in.']]]],
    medium: [
      ['What charge is left? {}', ['positive', 'negative', 'none'], [
        ['An object loses electrons', 0, 'It now has more protons than electrons.'], ['An object gains electrons', 1, 'It now has more electrons than protons.'], ['The cloth, after making a polythene rod negative', 0, 'The cloth lost the electrons that the rod gained.'], ['An object has equal numbers of protons and electrons', 2, 'The charges balance, so it is neutral.']]],
      ['A metal sphere is charged by induction with a negative rod. What do you do NEXT? {}', ['earth the sphere', 'remove the earth', 'remove the rod'], [
        ['The rod is near and electrons have moved to the far side', 0, 'Earthing lets the repelled electrons flow away.'], ['The sphere is earthed and electrons have flowed away', 1, 'Remove the earth first. If the rod goes first, electrons flow back.'], ['The earth has been removed and the rod is still near', 2, 'Now the positive charge can spread over the sphere.']]],
      ['Useful or a hazard? {}', ['a useful effect', 'a hazard'], [
        ['Ash is pulled out of chimney smoke', 0, 'This is an electrostatic precipitator.'], ['A spark near fuel vapour when an aircraft is refuelled', 1, 'The vapour can explode, so the aircraft is earthed.'], ['Paint droplets spread out and coat a car evenly', 0, 'Like charges repel, so the droplets spread; the earthed car attracts them.'], ['A spark damages a computer chip', 1, 'Technicians wear an earthed wrist strap to stop charge building up.']]]],
    hard: [
      ['What can you say for CERTAIN about the light ball? {}', ['it is positive', 'it is negative', 'it could be neutral or positive', 'it could be neutral or negative'], [
        ['A negative rod repels the ball', 1, 'Only like charges repel, so the ball must be negative.'], ['A positive rod repels the ball', 0, 'Only like charges repel, so the ball must be positive.'], ['A negative rod attracts the ball', 2, 'A charged rod also attracts neutral objects, so attraction is not proof of charge.'], ['A positive rod attracts the ball', 3, 'A charged rod also attracts neutral objects, so attraction is not proof of charge.']]],
      ['Why does it happen? {}', ['electrons flow to earth', 'electrons flow from earth', 'charge cannot flow away', 'electrons move to the far side'], [
        ['A negative metal sphere is earthed and becomes neutral', 0, 'The extra electrons repel each other and leave through the earth wire.'], ['A positive metal sphere is earthed and becomes neutral', 1, 'Electrons are attracted to the positive sphere. Protons do not move.'], ['A charged sphere on an insulating stand stays charged', 2, 'The stand is an insulator.'], ['A negative rod comes near a neutral metal sphere and the near side becomes positive', 3, 'The rod repels electrons in the metal.']]]]
  },
  airquality: {
    easy: [
      ['Which gas is it? {}', ['nitrogen', 'oxygen', 'argon', 'carbon dioxide'], [
        ['About 78% of clean dry air', 0, 'Nitrogen is the main gas in air.'], ['About 21% of clean dry air', 1, 'Oxygen is about one fifth of air.'], ['A noble gas, just under 1% of air', 2, 'Argon is unreactive.'], ['About 0.04% of clean dry air', 3, 'There is very little carbon dioxide, but it still affects the climate.']]],
      ['Which pollutant comes from this source? {}', ['carbon monoxide', 'nitrogen monoxide', 'sulfur dioxide', 'methane'], [
        ['Burning a fuel with too little oxygen', 0, 'This is incomplete combustion.'], ['Lightning', 1, 'The high temperature makes nitrogen and oxygen in the air react.'], ['Volcanoes', 2, 'Volcanoes give out sulfur dioxide. Burning coal that contains sulfur does too.'], ['Cattle and rice fields', 3, 'Bacteria there make methane.']]]],
    medium: [
      ['Which pollutant is it? {}', ['carbon monoxide', 'sulfur dioxide', 'methane', 'CFCs'], [
        ['Combines with haemoglobin, so blood carries less oxygen', 0, 'This is why carbon monoxide is toxic.'], ['Dissolves in rain and helps to form acid rain', 1, 'Nitrogen dioxide does this too.'], ['A greenhouse gas that comes from landfills and cattle', 2, 'Greenhouse gases trap heat.'], ['Release chlorine atoms that destroy ozone', 3, 'Ozone loss lets in more UV. It is a different problem from global warming.']]],
      ['What does a catalytic converter do to it? {}', ['it is oxidised', 'it is reduced', 'it is not removed'], [
        ['Carbon monoxide', 0, 'CO gains oxygen and becomes CO₂.'], ['Nitrogen monoxide', 1, 'NO loses oxygen and becomes N₂.'], ['Unburnt hydrocarbons', 0, 'They become carbon dioxide and water.'], ['Carbon dioxide', 2, 'The converter makes carbon dioxide; it does not remove it.']]]],
    hard: [
      ['Which method fits best? {}', ['catalytic converter', 'flue gas desulfurisation', 'adding calcium carbonate to the water', 'stopping the use of CFCs'], [
        ['Removing nitrogen monoxide from car exhaust', 0, 'It reacts with carbon monoxide on the catalyst.'], ['Removing sulfur dioxide from power station waste gas', 1, 'Calcium carbonate reacts with the sulfur dioxide.'], ['Treating a lake made acidic by acid rain', 2, 'Calcium carbonate neutralises the acid.'], ['Protecting the ozone layer', 3, 'CFCs release chlorine, which destroys ozone.']]],
      rnd => fgdQ(rnd)]
  },
  polymers: {
    easy: [
      ['Addition or condensation? {}', ['addition polymer', 'condensation polymer'], [
        ['Poly(ethene)', 0, 'Ethene has a C=C bond that opens.'], ['Nylon', 1, 'A small molecule is lost at each amide link.'], ['Terylene', 1, 'A small molecule is lost at each ester link.'], ['Poly(propene)', 0, 'Propene has a C=C bond that opens.']]],
      ['Which word fits? {}', ['monomer', 'polymer', 'repeat unit'], [
        ['A small molecule that joins with others to make a long chain', 0, 'Mono means one.'], ['A very large molecule made of many small units', 1, 'Poly means many.'], ['The part of the chain that appears again and again', 2, 'It is drawn in brackets with n outside.']]]],
    medium: [rnd => monomerQ(rnd, true), rnd => monomerQ(rnd, false),
      ['Which link or molecule is it? {}', ['amide link', 'ester link', 'water'], [
        ['The link in nylon', 0, 'Nylon is a polyamide: –CO–NH–.'], ['The link in Terylene', 1, 'Terylene is a polyester: –CO–O–.'], ['Lost each time a dicarboxylic acid joins to a diamine', 2, 'This is why it is called condensation.']]]],
    hard: [
      ['What is being done with the plastic? {}', ['physical recycling', 'depolymerisation', 'cracking', 'landfill'], [
        ['Clean poly(ethene) is melted into pellets', 0, 'The polymer itself does not change.'], ['A polyester is heated with water and an acid catalyst to give its monomers', 1, 'The ester links are broken by hydrolysis.'], ['Plastic waste is broken into smaller hydrocarbons to use as fuel', 2, 'Long chains are broken into shorter molecules.'], ['Plastic is buried and stays for hundreds of years', 3, 'Most plastics are non-biodegradable.']]],
      rnd => unitsQ(rnd)]
  },
  infection: {
    easy: [
      ['Infectious or not? {}', ['infectious', 'non-infectious'], [
        ['Influenza', 0, 'A virus causes it, and it spreads from person to person.'], ['Pneumococcal disease', 0, 'A bacterium causes it, and it spreads in droplets.'], ['Type 2 diabetes', 1, 'It is not caused by a pathogen.'], ['Coronary heart disease', 1, 'It cannot be caught from another person.']]],
      ['Virus, bacterium or both? {}', ['virus', 'bacterium', 'both'], [
        ['Has a cell wall', 1, 'A virus is not a cell.'], ['Reproduces only inside living host cells', 0, 'A virus cannot reproduce by itself.'], ['Contains genetic material', 2, 'Both carry genetic instructions.'], ['Is only a protein coat around genetic material', 0, 'A virus has a coat, not a cell.']]]],
    medium: [
      ['Can an antibiotic treat it? {}', ['yes', 'no'], [
        ['Influenza', 1, 'It is caused by a virus, which has no cell wall for the antibiotic to act on.'], ['Pneumococcal disease', 0, 'It is caused by a bacterium.'], ['Pneumonia caused by a bacterium', 0, 'Antibiotics act on bacteria.'], ['A cold caused by a virus', 1, 'Antibiotics do not work on viruses.']]],
      ['What does it do? {}', ['prepares white blood cells', 'treats a bacterial infection', 'stops droplets from spreading'], [
        ['Having a vaccination', 0, 'A vaccine has an agent that resembles the pathogen.'], ['Taking an antibiotic', 1, 'It stops bacteria making parts such as the cell wall.'], ['Covering a cough', 2, 'Droplets carry pathogens through the air.'], ['Wearing a mask when ill', 2, 'The mask catches droplets.']]]],
    hard: [
      ['What happens NEXT after a vaccination? {}', ['white blood cells recognise it and make antibodies', 'some white blood cells stay to remember it', 'many antibodies are made quickly'], [
        ['An agent that resembles the pathogen enters the body', 0, 'The agent is recognised, and antibodies are made.'], ['The first antibodies have been made', 1, 'These are memory cells.'], ['Months later, the real pathogen enters the body', 2, 'Memory cells respond faster and make more antibodies.']]],
      ['Right or wrong? {}', ['right', 'wrong'], [
        ['Bacteria become resistant because they get used to the antibiotic.', 1, 'A few are already resistant. They survive and multiply.'], ['Overusing antibiotics helps resistant bacteria to spread.', 0, 'The other bacteria are killed, so the resistant ones have less competition.'], ['All bacteria are harmful.', 1, 'Many are harmless or useful.'], ['Stopping a course of antibiotics early can leave the more resistant bacteria alive.', 0, 'These can multiply and spread.']]]]
  },
  bodycontrol: {
    easy: [
      ['Insulin or glucagon? {}', ['insulin', 'glucagon'], [
        ['Lowers blood glucose', 0, 'The liver turns glucose into glycogen.'], ['Raises blood glucose', 1, 'The liver turns glycogen into glucose.'], ['More is released after a large meal', 0, 'Blood glucose is too high, so it must fall.'], ['More is released after a long run', 1, 'Blood glucose is too low, so it must rise.']]],
      ['Which part of the urinary system? {}', ['kidney', 'ureter', 'bladder', 'urethra'], [
        ['Makes urine', 0, 'The bladder only stores urine.'], ['Carries urine from the kidney to the bladder', 1, 'There is one ureter for each kidney.'], ['Stores urine', 2, 'The kidneys make the urine.'], ['Carries urine out of the body', 3, 'Do not mix it up with the ureter.']]]],
    medium: [
      ['In a reflex, where does the impulse go NEXT? {}', ['sensory neurone', 'relay neurone', 'motor neurone', 'effector'], [
        ['After the receptor', 0, 'The sensory neurone carries it to the spinal cord.'], ['After the sensory neurone', 1, 'The relay neurone is in the spinal cord.'], ['After the relay neurone', 2, 'The motor neurone carries it out of the spinal cord.'], ['After the motor neurone', 3, 'The effector is a muscle or gland.']]],
      ['In a healthy kidney, what happens to it? {}', ['not filtered', 'filtered, then all taken back', 'filtered, then some leaves in urine'], [
        ['Proteins', 0, 'They are too large to pass into Bowman’s capsule.'], ['Red blood cells', 0, 'They are too large to pass into Bowman’s capsule.'], ['Glucose', 1, 'All of it is reabsorbed, so none is in the urine.'], ['Amino acids', 1, 'All are reabsorbed.'], ['Urea', 2, 'It is waste.'], ['Water', 2, 'Most is taken back; the rest leaves as urine.']]]],
    hard: [
      ['In dialysis, which way does it move overall? {}', ['from blood to fluid', 'no overall movement'], [
        ['Urea', 0, 'The fluid has no urea, so urea diffuses out of the blood.'], ['Glucose at the normal concentration', 1, 'The fluid has the same concentration, so there is no gradient.'], ['Excess salts in the blood', 0, 'The fluid has the normal concentration, so the extra diffuses out.']]],
      ['Which word fits? {}', ['glucagon', 'glycogen', 'glucose'], [
        ['A hormone made in the pancreas', 0, 'Glucagon raises blood glucose.'], ['The storage carbohydrate in the liver', 1, 'Insulin makes the liver store it.'], ['The sugar carried in the blood', 2, 'Cells use it in respiration.']]],
      ['What is the body’s response? {}', ['more ADH, less urine', 'less ADH, more urine'], [
        ['A hot day with little to drink', 0, 'The kidneys reabsorb more water, so the urine is concentrated.'], ['Drinking a lot of water on a cool day', 1, 'The kidneys reabsorb less water, so the urine is dilute.']]]]
  },
  netsafety: {
    easy: [
      ['LAN or WAN? {}', ['LAN', 'WAN'], [
        ['The computers in one school', 0, 'A LAN covers a small area.'], ['Bank offices across several countries', 1, 'A WAN covers a large area.'], ['Two laptops in a flat', 0, 'It depends on the area, not on the number of computers.']]],
      ['Star or mesh? {}', ['star', 'mesh'], [
        ['Every device connects to one central switch', 0, 'The switch is the centre of the star.'], ['Data can take another route if a link fails', 1, 'Nodes have more than one link.'], ['If the central switch fails, no device can communicate', 0, 'All data goes through the switch.']]],
      ['Which threat is it? {}', ['adware', 'spyware', 'phishing', 'pharming'], [
        ['Unwanted adverts keep popping up after a free app is installed', 0, 'Adware shows unwanted adverts.'], ['A hidden program collects your details and sends them away', 1, 'Spyware works secretly.'], ['A message that looks like your bank asks you to tap a link', 2, 'You are tricked into visiting a fake site.'], ['You type the right address but land on a fake site', 3, 'The request is redirected.']]]],
    medium: [rnd => parityQ(rnd), rnd => checksumQ(rnd),
      ['Which defence fits best? {}', ['anti-malware program', 'firewall', 'encryption', 'checking the sender and the link'], [
        ['Removing spyware that is already on a laptop', 0, 'A firewall does not remove malware.'], ['Blocking unwanted packets from outside the network', 1, 'A firewall checks packets against its rules.'], ['Keeping files unreadable on a stolen laptop', 2, 'Encrypted data is meaningless without the key.'], ['A message says your parcel is stuck and asks for a login', 3, 'This is phishing. A firewall cannot stop you typing your details.']]]],
    hard: [
      ['Is the error detected by even parity? {}', ['yes', 'no'], [
        ['One bit is flipped', 0, 'The number of 1s becomes odd.'], ['Two bits are flipped', 1, 'The number of 1s is still even.'], ['Three bits are flipped', 0, 'The number of 1s becomes odd.']]],
      ['Which error check is it? {}', ['parity check', 'checksum', 'echo check', 'automatic repeat request (ARQ)'], [
        ['An extra bit makes the number of 1s even', 0, 'It only detects errors. It does not correct them.'], ['The receiver repeats a calculation on the data and compares the result', 1, 'A different result shows an error.'], ['The receiver sends the data back to be compared', 2, 'The sender checks whether it matches.'], ['No acknowledgement comes in time, so the packet is sent again', 3, 'The sender waits for a set time.']]],
      ['Which PDPA duty does it break? {}', ['consent', 'stating the purpose', 'not keeping data too long'], [
        ['A shop adds your number to its list without asking', 0, 'You must agree first.'], ['A form asks for your birthday but does not say why', 1, 'People must know why the data is collected.'], ['A lucky draw from many years ago still has your address on file', 2, 'Data should be kept only as long as it is needed.']]]]
  },
  insidepc: {
    easy: [
      ['Which part is it? {}', ['processor', 'main memory (RAM)', 'secondary storage'], [
        ['Runs the instructions', 0, 'The processor is also called the CPU.'], ['Holds the programs and data in use now', 1, 'It is fast but loses its data when the power is off.'], ['Keeps files when the power is off', 2, 'Examples are hard disks and SSDs.']]],
      ['Which interface is it? {}', ['USB', 'HDMI', 'PCI Express'], [
        ['Connects a keyboard or flash drive', 0, 'USB is used for many devices.'], ['Carries picture and sound to a monitor', 1, 'HDMI carries digital video and sound.'], ['Holds a graphics card inside the computer', 2, 'It is the fastest of the three.']]]],
    medium: [rnd => bytesQ(rnd),
      ['Address bus or data bus? {}', ['address bus', 'data bus'], [
        ['Carries signals one way only', 0, 'Addresses go only from the processor to memory.'], ['Carries values both ways', 1, 'Values go to memory in a write and come back in a read.'], ['Tells memory which location to use', 0, 'Each location has an address.'], ['Brings the value back in a read', 1, 'Memory sends the value to the processor.']]]],
    hard: [rnd => busQ(rnd), rnd => gibQ(rnd),
      ['Which storage fits best? {}', ['magnetic hard disk', 'optical disc', 'solid state'], [
        ['Huge amounts of video for the lowest cost per GB; it never moves', 0, 'Magnetic storage is cheap and large.'], ['Cheap, light copies of a small album to give away', 1, 'Discs are cheap and light but small and slow.'], ['A drive carried in a school bag every day', 2, 'It has no moving parts, so knocks are less likely to damage it.'], ['A laptop that must start up very quickly', 2, 'Solid state is the fastest of the three.']]]]
  },
  validation: {
    easy: [
      ['Which check is it? {}', ['length check', 'range check', 'presence check', 'format check', 'existence check'], [
        ['A postal code must have exactly 6 characters', 0, 'It counts characters.'], ['A mark must be from 0 to 100', 1, 'It compares a number with two limits.'], ['The name box must not be empty', 2, 'Something must be typed.'], ['A code must be a letter, then 7 digits, then a letter', 3, 'It matches a pattern.'], ['A new username must not already be in the list', 4, 'It looks in the data already stored.']]]],
    medium: [rnd => rangeQ(rnd),
      ['What should the program do? {}', ['ask again', 'report the problem and exit'], [
        ['A user types an age of −3', 0, 'The user is there to try again.'], ['A file being read has a blank mark', 1, 'There is no user to ask.'], ['A user leaves the name box empty', 0, 'The user can fill it in.']]],
      ['What does the Python expression give? {}', ['True', 'False', 'an error'], [
        ["'75'.isdigit()", 0, 'Every character is a digit.'], ["'-5'.isdigit()", 1, 'The minus sign is not a digit.'], ["''.isdigit()", 1, 'There are no digits at all.'], ["int('abc') <= 100", 2, "int() cannot change 'abc' to a number, so check isdigit() first."]]]],
    hard: [rnd => checkDigitQ(rnd), rnd => typoQ(rnd),
      ['Can validation be sure of this? {}', ['yes', 'no'], [
        ['The mark typed is between 0 and 100', 0, 'A range check tests exactly this.'], ['The mark typed is the mark the student really got', 1, '57 passes the check even if the real mark was 75.'], ['The postal code has 6 digits', 0, 'Length and format checks test this.'], ['The phone number belongs to this user', 1, 'A sensible number can still be the wrong one.']]]]
  }
};
// ---- Worked-out questions. Every answer is calculated here, never typed. ----
const int = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
const one = (rnd, l) => l[Math.floor(rnd() * l.length)];
// Three different wrong numbers, then all four in size order.
const nums = (right, wrongs, f = String) => {
  const w = [];
  for (const x of wrongs) if (x !== right && x >= 0 && !w.includes(x)) w.push(x);
  for (let k = 1; w.length < 3; k++) if (!w.includes(right + k)) w.push(right + k);
  const l = [right, ...w.slice(0, 3)].sort((a, b) => a - b);
  return { opts: l.map(x => f(x)), ans: l.indexOf(right) };
};
const sp = n => n.toLocaleString('en').replace(/,/g, ' ');
const AR = { Ca: 40, C: 12, O: 16, S: 32, H: 1 }, MR = { CaCO3: AR.Ca + AR.C + 3 * AR.O, SO2: AR.S + 2 * AR.O };
const fgdQ = rnd => {
  const n = int(rnd, 2, 9), so2 = n * MR.SO2, a = n * MR.CaCO3;
  return { q: `CaCO₃ + SO₂ → CaSO₃ + CO₂. What mass of calcium carbonate removes ${so2} tonnes of sulfur dioxide? (Mr: CaCO₃ = ${MR.CaCO3}, SO₂ = ${MR.SO2})`, ...nums(a, [so2, a * 2, a / 2], x => x + ' tonnes'), why: `1 mole reacts with 1 mole, so ${MR.SO2} tonnes of SO₂ needs ${MR.CaCO3} tonnes of CaCO₃. ${so2} ÷ ${MR.SO2} × ${MR.CaCO3} = ${a}.` };
};
// [monomer name, monomer, repeat unit]
const MONO = [['ethene', 'CH₂=CH₂', '–CH₂–CH₂–'], ['propene', 'CH₂=CHCH₃', '–CH₂–CH(CH₃)–'], ['chloroethene', 'CH₂=CHCl', '–CH₂–CHCl–'], ['tetrafluoroethene', 'CF₂=CF₂', '–CF₂–CF₂–']];
const monomerQ = (rnd, toUnit) => {
  const i = int(rnd, 0, 3), m = MONO[i];
  return toUnit ? { q: `The monomer is ${m[0]}, ${m[1]}. Which is the repeat unit of its polymer?`, opts: MONO.map(x => x[2]), ans: i, why: 'Open the C=C bond to C–C, and keep the same atoms on each carbon.' }
    : { q: `The repeat unit is ${m[2]}. Which is the monomer?`, opts: MONO.map(x => x[1]), ans: i, why: 'Take the two chain carbons and put a C=C bond between them.' };
};
const unitsQ = rnd => {
  const n = int(rnd, 2, 12) * 100, M = 2 * AR.C + 4 * AR.H, r = n * M;
  return { q: `A poly(ethene) chain has ${sp(n)} repeat units, –CH₂–CH₂–. Find its relative molecular mass, ignoring the ends. (Ar: C = 12, H = 1)`, ...nums(r, [n * 14, n * 26, n * 30], sp), why: `One unit is 2 × 12 + 4 × 1 = ${M}. ${sp(n)} × ${M} = ${sp(r)}.` };
};
const ones = s => [...s].filter(c => c === '1').length;
const parityQ = rnd => {
  const b = Array.from({ length: 7 }, () => int(rnd, 0, 1)).join(''), n = ones(b), even = rnd() < 0.5, a = (n % 2 === 0) === even ? 0 : 1;
  return { q: `Which parity bit is added to ${b} for ${even ? 'even' : 'odd'} parity?`, opts: ['0', '1'], ans: a, why: `Number of 1s in the data: ${n}. With the parity bit ${a} the total is ${n + a}, which is ${even ? 'even' : 'odd'}.` };
};
const checksumQ = rnd => {
  const d = [0, 0, 0, 0].map(() => int(rnd, 60, 250)), s = d.reduce((a, b) => a + b, 0), a = s % 256;
  return { q: `The checksum is the sum of the bytes mod 256 (the remainder after dividing by 256). Find the checksum of ${d.join(', ')}.`, ...nums(a, [s, Math.floor(s / 256), 256 - a]), why: `The sum is ${s}. ${s} = ${Math.floor(s / 256)} × 256 + ${a}, so the remainder is ${a}.` };
};
const bytesQ = rnd => {
  const bin = rnd() < 0.5, k = int(rnd, 2, 9), [dec, bi, e] = one(rnd, [['kB', 'KiB', 1], ['MB', 'MiB', 2]]), b = bin ? 1024 : 1000, u = bin ? bi : dec, a = k * b ** e;
  return { q: `How many bytes are in ${k} ${u}?`, ...nums(a, [k * (bin ? 1000 : 1024) ** e, a * 8, k * b ** (e + 1)], sp), why: `1 ${u} = ${sp(b ** e)} bytes. ${bin ? 'The letter i means powers of 1024.' : 'Without the letter i, use powers of 1000.'} ${k} × ${sp(b ** e)} = ${sp(a)}.` };
};
const gibQ = rnd => {
  const gb = one(rnd, [250, 500, 750, 1000]), f = x => x.toFixed(1) + ' GiB', a = gb * 1e9 / 2 ** 30;
  return { q: `A drive is sold as ${sp(gb)} GB. How many GiB is that, to 1 decimal place?`, ...nums(a, [gb, gb * 2 ** 30 / 1e9, gb / 8], f), why: `${sp(gb)} GB = ${sp(gb)} × 1000³ bytes. Divide by 1024³ to get ${f(a)}.` };
};
const busQ = rnd => {
  const ad = int(rnd, 20, 40), v = int(rnd, 41, 99), read = rnd() < 0.5;
  return { q: read ? `Address ${ad} holds the value ${v}. The processor READS address ${ad}. What happens on the buses?` : `The processor WRITES the value ${v} to address ${ad}. What happens on the buses?`,
    opts: [`${ad} goes out on the address bus, then ${v} comes back on the data bus`, `${ad} goes out on the address bus and ${v} goes out on the data bus`, `${v} goes out on the address bus, then ${ad} comes back on the data bus`, `${v} goes out on the address bus and ${ad} goes out on the data bus`],
    ans: read ? 0 : 1, why: read ? 'In a read, the address goes out and memory sends the value back.' : 'In a write, the processor sends both the address and the value.' };
};
// Check digit rule from the Data Validation lesson: weights 5, 4, 3, 2, then the remainder after dividing by 11.
const W = [5, 4, 3, 2], cdSum = s => [...s].reduce((a, c, i) => a + c * W[i], 0), cd = s => cdSum(s) % 11;
// Only codes whose remainder is 0 to 9, so the check digit is one digit.
const code4 = rnd => { let s; do s = String(int(rnd, 1000, 9999)); while (cd(s) === 10); return s; };
const work = s => [...s].map((c, i) => `${c}×${W[i]}`).join(' + ') + ` = ${cdSum(s)}`;
const checkDigitQ = rnd => {
  const s = code4(rnd), a = cd(s);
  return { q: `Multiply the digits by 5, 4, 3, 2, add, and take the remainder after dividing by 11. What is the check digit of ${s}?`, ...nums(a, [cdSum(s) % 10, 11 - a, [...s].reduce((x, c) => x + +c, 0) % 11].filter(x => x < 10)), why: `${work(s)}. The remainder after dividing by 11 is ${a}.` };
};
// A swap of two neighbouring digits, or no mistake at all.
const typoQ = rnd => {
  let s, w; const ok = rnd() < 0.4, i = int(rnd, 0, 2);
  do { s = code4(rnd); const c = [...s]; [c[i], c[i + 1]] = [c[i + 1], c[i]]; w = c.join(''); } while (w === s || w[0] === '0');
  const a = cd(s); if (ok) w = s;
  return { q: `The check digit is the remainder after using weights 5, 4, 3, 2 and dividing by 11. Someone types ${w} with check digit ${a}. Is the code accepted?`, opts: ['accepted', 'rejected'], ans: ok ? 0 : 1, why: `${work(w)}. The remainder is ${cd(w)}, which ${ok ? 'matches' : 'does not match'} ${a}.${ok ? '' : ' Two digits were swapped.'}` };
};
const rangeQ = rnd => {
  const lo = int(rnd, 1, 5), hi = lo + int(rnd, 10, 40), v = one(rnd, [lo - 1, lo, lo + 4, hi, hi + 1]), ok = v >= lo && v <= hi;
  return { q: `A quantity must be from ${lo} to ${hi}. Is ${v} accepted?`, opts: ['accepted', 'rejected'], ans: ok ? 0 : 1, why: ok ? `${v} is in the range. "From ${lo} to ${hi}" includes both ends.` : `${v} is ${v < lo ? `below ${lo}` : `above ${hi}`}.` };
};
// lv: 1 easy, 2 medium, 3 hard. Returns { q, opts, ans, why }. Show the options in this order; do not reveal ans until the student answers.
const make = (tool, lv, rnd = Math.random) => {
  const set = one(rnd, bank[tool][['easy', 'medium', 'hard'][lv - 1]]);
  if (typeof set === 'function') return set(rnd);
  const [q, opts, items] = set, [text, ans, why] = one(rnd, items);
  return { q: q.replace('{}', () => text), opts, ans, why };
};
module.exports = { bank, make, cd, MONO, MR };

TT.kitBank = module.exports;
})(globalThis.TT = globalThis.TT || {});
