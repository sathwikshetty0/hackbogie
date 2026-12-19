export const clauses = [
  "How might we help",
  "to",
  "from",
  "to",
  "so as to",
  "despite",
];
export const labels = [
  "Stakeholder",
  "Goal",
  "Current metrics",
  "Benchmark metrics",
  "Eventual benefits",
  "Principal constraints",
];
export function compose(values: string[]) {
  return values.map((v, i) => clauses[i] + " " + v.trim()).join("\n") + "?";
}
export function splitStatement(value = "") {
  const lines = value.replace(/\?$/, "").split("\n");
  if (
    lines.length !== 6 ||
    !lines.every((line, i) => line.startsWith(clauses[i] + " "))
  )
    return ["", value, "", "", "", ""];
  return lines.map((line, i) => line.slice(clauses[i].length + 1));
}
type Story = {
  opening: string;
  turn: string;
  challenge: string;
  definition: [string, string, string, string, string, string];
};
export const stories: Record<string, Story> = {
  R1: {
    opening:
      "06:00. The first commuter steps into S2. Her shoe sticks to the floor.",
    turn: "The cleaners passed at midnight. Six hours later, nobody knows which berth needs them first.",
    challenge:
      "You have one crew and nine bays. Which mess gets noticed first?",
    definition: [
      "overnight passengers and cleaners",
      "cut the time between cleaning rounds",
      "six hours in this coach",
      "two hours or less",
      "keep the aisle dry before the morning rush",
      "a small crew covering multiple coaches",
    ],
  },
  R2: {
    opening:
      "Midnight. Someone tries the latch again. The only sound inside is water rising.",
    turn: "A bottle is wedged in the outlet. At the other end of the coach, a queue is forming.",
    challenge:
      "A passenger needs to dispose of a pad privately. What can she do before the next halt?",
    definition: [
      "passengers using a bio-toilet",
      "increase discreet disposal options within reach",
      "none visible in this cubicle",
      "at least one per cubicle",
      "prevent blockages and protect privacy",
      "limited space and no repairs while moving",
    ],
  },
  R3: {
    opening:
      "Arjun finds his berth number. Someone else has already made a pillow out of a backpack.",
    turn: "He shows his ticket. Five voices rise at once. The lone examiner is still three bays away.",
    challenge:
      "Who can make room for Arjun without turning the aisle into a confrontation?",
    definition: [
      "reserved passengers and ticket examiners",
      "restore access to occupied berths",
      "no peaceful resolution in this dispute",
      "one berth restored without confrontation",
      "let everyone settle down for the night",
      "crowded aisles and a single examiner",
    ],
  },
  R4: {
    opening: "Priya plugs in her phone. The battery drops another point.",
    turn: "The socket is dead, the fan shakes and the tap is dry. Reporting a single fault takes ten minutes.",
    challenge:
      "The next passenger is already on the platform. How will they know what got fixed?",
    definition: [
      "passengers like Priya",
      "cut the time to report a broken amenity",
      "ten minutes per report",
      "under one minute per report",
      "get faults to the crew before the next boarding",
      "a moving train and a nearly empty battery",
    ],
  },
  R5: {
    opening: "Suresh asks the price twice. He gets two different answers.",
    turn: "The train whistles. He pays, takes the meal and watches the stall disappear without a receipt.",
    challenge:
      "If the food turns out to be stale, what proof travels with him?",
    definition: [
      "hungry passengers at short stops",
      "increase purchases with a traceable price",
      "no receipt for this meal",
      "one itemised receipt per meal",
      "check charges and follow up on food quality",
      "rushed sales and uneven connectivity",
    ],
  },
  R6: {
    opening: "Anita’s cab is at the station. Her train is standing in a field.",
    turn: "Forty minutes pass. The app says ‘On time’. Her mother calls for the third time.",
    challenge:
      "You still don’t know the cause. What can you tell Anita with confidence?",
    definition: [
      "stranded passengers and waiting families",
      "shorten the silence after an unexpected stop",
      "40 minutes without an update",
      "a first update within five minutes",
      "replan pickups and onward travel",
      "uncertain causes and patchy reception",
    ],
  },
  R7: {
    opening:
      "03:00. Rahul spots a steaming kettle through the bars. The halt lasts 120 seconds.",
    turn: "The vendor turns away. Rahul can reach the stall, but can he get back before the doors move past him?",
    challenge:
      "The whistle is coming. Can the tea reach Rahul while he stays aboard?",
    definition: [
      "Rahul and small-station vendors",
      "increase orders fulfilled at the coach",
      "zero orders in this two-minute halt",
      "one order within the same 120 seconds",
      "serve a passenger without making them leave the train",
      "a dark platform and no delivery service",
    ],
  },
  R8: {
    opening:
      "Karthik is one sentence away from closing the deal. The faces on his screen freeze.",
    turn: "His payment is pending. His friend still has a bar of signal on a different SIM.",
    challenge:
      "Rewind to the last station. How much warning would have changed his decision?",
    definition: [
      "travellers relying on mobile data",
      "extend warning time before a coverage gap",
      "no advance warning",
      "at least five minutes of warning",
      "finish a call or defer a payment safely",
      "coverage that varies by network and location",
    ],
  },
  S1: {
    opening:
      "A family shares oranges, eggs and peanuts. By midnight the whole coach can smell dinner.",
    turn: "The shells roll with every bend. The cleaner has already made the only round of the night.",
    challenge:
      "The peels will rot eventually. Where will they spend the next six hours?",
    definition: [
      "families and housekeeping staff",
      "increase meals whose scraps stay contained",
      "none of this family’s scraps collected separately",
      "all scraps from one family meal collected separately",
      "keep the aisle clear and reduce odour",
      "a full coach and one overnight cleaning round",
    ],
  },
  S2: {
    opening:
      "Meera has an empty cup, a biscuit wrapper and a decision to make.",
    turn: "Two coaches later, the bin is overflowing. One piece of litter slips through the window.",
    challenge:
      "Now replay that choice a hundred times. Where does the hundredth cup go?",
    definition: [
      "tea drinkers like Meera",
      "reduce the walk to a usable disposal point",
      "more than two coaches away",
      "within the same coach",
      "keep cups and wrappers off the tracks",
      "bins filling faster than staff can empty them",
    ],
  },
  S3: {
    opening:
      "Sunday’s volunteers take a photograph of a spotless trail. Seven days later they take the same photograph in disbelief.",
    turn: "Every bottle starts at the entrance shop. The shop has no use for an empty one.",
    challenge:
      "Follow one bottle back down the hill. Where does its return journey break?",
    definition: [
      "trail visitors and local volunteers",
      "increase bottle return points at the entrance",
      "zero at the shop",
      "one working return point at the shop",
      "reduce repeat litter between weekend cleanups",
      "long walks and limited waste collection",
    ],
  },
  G1: {
    opening:
      "A child points across Jog Falls. ‘Who cut that crack in the mountain?’",
    turn: "Three adults lift their phones. The cameras work. The signal doesn’t.",
    challenge:
      "The family has one minute at the railing. What could the rock itself teach them?",
    definition: [
      "families visiting the Sharavathi valley",
      "increase geological features they can explain",
      "none after this visit",
      "two features after one stop",
      "understand how the gorge formed",
      "no signal and different ages and languages",
    ],
  },
  G2: {
    opening:
      "Same lookout, two visits. In July, elbows compete for every inch of railing.",
    turn: "In March, the family has the view to itself. The waterfall is a thread. A shopkeeper closes early.",
    challenge: "What would make the quieter season worth a trip of its own?",
    definition: [
      "visitors and local guides",
      "increase seasons with a rewarding visit",
      "one of the two seasons in this story",
      "both monsoon and dry season",
      "spread footfall and support year-round livelihoods",
      "seasonal water levels and slippery viewpoints",
    ],
  },
  G3: {
    opening:
      "A bus unloads a crowd. The village has a guide, a spare room and a batch of fresh produce.",
    turn: "By lunchtime the bus is gone. Every payment left with the tour operator.",
    challenge:
      "Three local businesses were a few minutes away. Why did nobody meet them?",
    definition: [
      "village guides, hosts and producers",
      "increase local businesses reached per tour",
      "zero of three in this visit",
      "at least two of the three",
      "keep more visitor spending in the village",
      "short tours and established operator routes",
    ],
  },
  G4: {
    opening:
      "Ravi saved three places for today. The first is dry. The second has vanished into cloud.",
    turn: "At the third, a barrier across the trail confirms what two hours of driving could not.",
    challenge:
      "Rewind to Ravi’s front door. What evidence would have changed his route?",
    definition: [
      "day-trippers like Ravi",
      "increase stops with verified conditions before departure",
      "zero of three planned stops",
      "all three checked that morning",
      "avoid wasted journeys and closed trails",
      "fast-changing weather and unreliable connectivity",
    ],
  },
  G5: {
    opening:
      "Four viewpoints. Four photos. At stop three, Nisha’s son asks to go home.",
    turn: "He scrolls back. The stone changed colour between two pictures. For the first time, he wants to know why.",
    challenge:
      "Can the next stop answer his question and leave him with another?",
    definition: [
      "children and families on a geology trail",
      "increase stops linked by a discovery",
      "none of four stops connected in the child’s account",
      "at least three of four connected",
      "turn a day of photos into a story they remember",
      "short attention spans and mixed ages",
    ],
  },
};
