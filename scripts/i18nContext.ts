/**
 * @file i18nContext.ts
 * @description Tells a reviewer where each text of the app is shown and what it is for.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module scripts/i18nContext
 */
export interface TextContext {
  /** The screen, with its picture in docs/design/screenshots. */
  screen: string;
  context: string;
  /** Visible characters that fit. Null where the text wraps onto more lines. */
  maxLength: number | null;
}

type Rule = [prefix: string, context: string, maxLength?: number];

const BUTTON = 'Button';
const TITLE = 'Title of the screen';

/** The longest matching prefix decides, so a rule can cover one text or a whole group. */
const SCREENS: Record<string, Rule[]> = {
  'All screens': [
    ['common.', BUTTON],
    ['common.retryIn', 'Button that counts down the seconds'],
    ['common.loading', 'Read aloud while something loads'],
    ['common.back', 'Arrow at the top left, read aloud'],
    ['common.close', 'Cross of a panel, read aloud'],
    ['common.readMore', 'Shows the rest of a long text', 24],
    ['common.readLess', 'Hides it again', 24],
    ['tabs.', 'Name of a tab at the bottom of the screen, under its symbol. Short', 12],
    ['units.', 'Distance or length of time beside other facts, so keep it short', 34],
    ['weekdays.', 'Day of the week in a list', 16],
    ['errors.', 'Message when something went wrong'],
    [
      'errors.request',
      'Number that the user can tell us. "Request" means a question to the server',
    ],
    ['errors.link', 'Below a button or link that should open another app or a page in a browser'],
    ['errors.crash.', 'Whole screen after the app has failed'],
    ['categories.', 'Kind of a place. Use the same word in the file of the server', 24],
  ],
  'Home (home.png)': [
    ['home.hello', 'Greeting at the top'],
    ['home.subline', 'Below the greeting'],
    [
      'home.nearYou',
      'Above the greeting and on the weather card: the place is where the user is',
      20,
    ],
    [
      'home.kandy',
      'Above the greeting and on the weather card when the position is unknown. The town Kandy',
      20,
    ],
    ['home.search', 'Grey hint inside the search bar. One line only', 22],
    ['home.filters', 'Symbol in the search bar, read aloud'],
    ['home.openProfile', 'Picture of the user, read aloud'],
    ['home.viewAll', 'Link beside a heading', 20],
    ['discover.filters.', 'Round button that chooses what is listed', 20],
    ['discover.titles.', 'Heading above the list'],
    ['discover.save', 'Heart on a place, read aloud. {{name}} is the place'],
    ['discover.rating', 'Stars of a place, read aloud'],
    ['discover.empty.', 'Shown if there is no place'],
    ['location.', 'Note about the position of the user'],
    ['location.use', BUTTON],
    ['location.settings', BUTTON],
    ['location.reason', 'The phone shows it when it asks for the permission'],
  ],
  'Saved places (saved.png)': [
    ['saved.', TITLE],
    ['saved.empty.', 'Shown if nothing is saved'],
    ['saved.empty.action', BUTTON],
    ['saved.guest.', 'Shown to people who are not signed in'],
  ],
  'Trips (trips.png, saved-trip.png)': [
    ['trips.', BUTTON],
    ['trips.title', TITLE],
    ['trips.empty.', 'Shown if there is no trip'],
    ['trips.guest.', 'Shown to people who are not signed in'],
    ['trips.continue', 'Button. {{stops}} is a number'],
    ['trips.name', 'Label of a field'],
    ['trips.nameHint', 'Small text below the field'],
    ['trips.noRoutes', 'Note when saving a trip'],
    ['trips.saveFailed', 'Message when something went wrong'],
    ['trips.stops', '{{stops}} is a number, for example "5 stops"'],
    ['trips.pending', 'State of a trip: it is on the phone, but not on the server yet'],
    ['trips.refused', 'State of a trip: the server did not accept it'],
    ['trips.synced', 'State of a trip: it is on the server'],
    ['trips.deleteTitle', 'Question before deleting'],
    ['trips.deleteText', 'Below the question'],
    ['trips.replaceTitle', 'Question before another trip replaces the one that is being planned'],
    ['trips.replaceText', 'Below the question. "Its" means the trip that is being planned'],
  ],
  'Profile (profile.png)': [
    ['profile.', BUTTON],
    ['profile.title', TITLE],
    ['profile.guest.', 'Shown to people who are not signed in'],
    ['profile.name', 'Label of a field'],
    ['profile.nameHint', 'Small text below the field'],
    ['profile.saveFailed', 'Message when something went wrong'],
    ['profile.unsentTitle', 'Question before signing out'],
    ['profile.unsentText', 'Below the question. {{changes}} is a number'],
    ['profile.language', 'Heading above the languages'],
    ['profile.settings', 'Heading'],
    ['about.', 'Link to a page of the same name. Use the title of that page'],
    ['about.title', 'Heading. Means: about this app'],
    ['about.version', 'Small text at the bottom'],
    ['about.demoVersion', 'The same in the demonstration without a server'],
    ['about.noServer', 'Message in the demonstration without a server'],
  ],
  'Place details (place-details.png)': [
    ['place.tabs.', 'Words that switch between three parts of the screen', 14],
    ['place.distance', 'Small label above the distance'],
    ['place.distanceLabel', 'Distance, read aloud. {{distance}} is "3 km", for example'],
    ['place.visitTime', 'How long a visit takes, read aloud'],
    ['place.category', 'Kind of the place, read aloud'],
    ['place.noDescription', 'Shown instead of a description'],
    ['place.photoCredit', 'Who took the photo'],
    ['place.details.', 'Label on the left of a fact'],
    ['place.yes', 'Answer beside "Hidden gem"'],
    ['place.noTips', 'Shown instead of tips'],
    ['place.upvotes', 'How many people found a tip helpful'],
    ['place.tripFull', 'Message'],
    ['place.addToTrip', BUTTON],
    ['place.openTrip', BUTTON],
    ['place.directions', 'Button that shows the way to the place'],
  ],
  'Weather (weather.png)': [
    ['weather.', 'Label of a fact about the weather'],
    ['weather.title', 'Read aloud before the weather of a place'],
    ['weather.open', 'What a tap on the weather does, read aloud'],
    ['weather.now', 'Instead of the time above the first hour', 12],
    ['weather.unavailable', 'Message when there is no forecast'],
    ['weather.highLow', 'Highest and lowest temperature of a day, for example "High 31°, low 24°"'],
    ['weather.updated', 'When the forecast was made. {{time}} is "14:05", for example'],
    ['weather.hours', 'Heading above a list of hours'],
    ['weather.days', 'Heading above a list of days'],
    ['weather.details', 'Heading above facts like wind and humidity'],
    [
      'weather.credit',
      'Before the name of the weather service. "Adapted" means that we changed the data',
    ],
    ['weather.conditions.', 'What the weather is like', 30],
    ['weather.rain.', 'How much it rains', 24],
    ['weather.uv.', 'How strong the UV radiation is, after a number', 20],
  ],
  'Explore (explore.png)': [
    ['explore.', BUTTON],
    ['explore.title', TITLE],
    ['explore.changeArea', 'Field with the area, read aloud. {{name}} is a town, for example'],
    ['explore.searchArea', 'Grey hint inside a search bar. One line only', 24],
    ['explore.sorts.', 'Word that chooses the order of the list', 20],
    ['explore.straight', 'Note below: as the crow flies, not along the roads'],
    ['explore.add', 'Plus sign beside a place, read aloud. {{name}} is the place'],
    ['explore.wider', 'Button. {{distance}} is "25 km", for example'],
    ['explore.google', 'Button. Keep the name "Google Maps"'],
    ['explore.empty.', 'Shown if there is no place'],
    ['explore.noArea.', 'Shown before an area is chosen'],
    ['explore.guest.', 'Shown to people who are not signed in'],
    ['explore.limit', 'Note below the list. Keep the name "Serisara"'],
    ['explore.unavailable', 'Note below the list'],
    ['explore.offline', 'Shown without a connection if nothing is stored'],
    ['explore.savedAt', 'Above places that are on the phone. {{time}} is "14:05", for example'],
  ],
  'Add to trip (add-to-trip.png)': [
    ['addToTrip.', BUTTON],
    ['addToTrip.saved', 'Heading above the saved trips'],
    ['addToTrip.already', 'Why the place cannot be added to a trip'],
    ['addToTrip.done', 'Message after adding. {{name}} is the place'],
    ['addToTrip.saveNote', 'Below that message'],
  ],
  'Search (search.png)': [
    ['search.', 'Heading above a list'],
    ['search.clearRecent', 'Link that empties the list of recent searches', 20],
    ['search.ours', 'Heading above our own places. Keep the name "Serisara"'],
    ['search.nothing', 'Shown if nothing was found'],
    ['search.nothing.tryEnglish', 'Shown if a search in Sinhala or Tamil found nothing'],
    ['search.guest.', 'Shown to people who are not signed in'],
  ],
  'Filters (filters.png)': [
    ['filters.', 'Heading in the panel'],
    ['filters.active', 'Symbol in the search bar while a filter is on, read aloud'],
    ['filters.all', 'Round button: every kind of place', 20],
    ['filters.upTo', 'Round button. {{distance}} is "10 km", for example', 24],
    ['filters.reset', BUTTON],
    ['filters.show', BUTTON],
  ],
  'Trip planner (trip.png, stop.png, start-time.png)': [
    ['trip.', BUTTON],
    ['trip.title', TITLE],
    ['trip.empty', 'Shown while there are no stops'],
    ['trip.start', 'Below the first stop'],
    ['trip.destination', 'Below the last stop'],
    ['trip.stay', 'Below a stop. {{time}} is "45 min", for example'],
    ['trip.noStay', 'Below a stop without a longer stay'],
    ['trip.myLocation', 'Name of a stop: where the user is'],
    ['trip.full', 'Message'],
    ['trip.bestOrder', 'Switch that sorts the stops'],
    ['trip.bestOrderText', 'Below the switch'],
    ['trip.travelMode', 'Heading above car, motorbike and so on'],
    ['trip.modes.', 'Round button: how people travel', 20],
    ['trip.edit', 'Read aloud. {{name}} is a stop'],
    ['trip.move', 'Read aloud. {{name}} is a stop'],
    ['trip.moveUp', 'Button: one place up in the list'],
    ['trip.moveDown', 'Button: one place down in the list'],
    ['trip.ownName', 'Label of a field'],
    ['trip.ownNameHint', 'Small text below the field'],
    ['trip.stayHere', 'Heading above lengths of time'],
    [
      'trip.when.title',
      'Row that opens the panel for the start of the trip, and title of the panel',
    ],
    ['trip.when.now', 'Round button and value of that row: the trip starts at once', 20],
    ['trip.when.day', 'Read aloud: what the row with days is for'],
    ['trip.when.hour', 'Above the hours 00 to 23, also read aloud before each number', 20],
    ['trip.when.minute', 'Above 00, 15, 30 and 45, also read aloud before each number', 20],
    [
      'trip.when.starts',
      'Button, and below a saved trip. {{time}} is "Tuesday 22, 08:00", for example',
    ],
    [
      'trip.when.passed',
      'Below the row if the chosen time is over. {{time}} is "Today, 08:00", for example',
    ],
  ],
  'Route (route.png)': [
    ['route.', 'Fact about the route'],
    ['route.title', TITLE],
    ['route.estimate', 'Below the length of time, which does not know the traffic of the moment'],
    ['route.stops', 'Heading above the list of stops'],
    ['route.updated', 'When the route was calculated. {{time}} is "14:05", for example'],
    ['route.refresh', BUTTON],
    ['route.keepOrder', BUTTON],
    ['route.orderKept', 'Shown after that button was used'],
    ['route.google', 'Button. Keep the name "Google Maps"'],
    ['route.googleHint', 'Below that button. Says what Google Maps does'],
    ['route.googleHintStops', 'The same for a trip with more than two stops'],
    ['route.parts', 'Above buttons that open a part of a long trip in Google Maps'],
    ['route.part', 'One of these buttons, for example "Stops 1–5"'],
    [
      'route.navigate',
      'Button that shows the way to one stop in Google Maps. {{name}} is the stop',
    ],
    ['route.navigateHint', 'Below that button. The start button is in Google Maps'],
    ['route.skip', 'Arrow beside that button that chooses the following stop, read aloud'],
    ['route.waze', 'Button. Keep the name "Waze"'],
    ['route.noForecast', 'Below the stops if the weather is unknown for one of them'],
  ],
  'Sign-in (sign-in.png, code.png)': [
    ['auth.', 'Text on the screen'],
    ['auth.signIn', BUTTON],
    ['auth.signOut', BUTTON],
    ['auth.title', TITLE],
    ['auth.codeTitle', 'Title of the second step'],
    ['auth.email', 'Label of a field'],
    ['auth.emailHint', 'Small text below the field'],
    ['auth.code', 'Label of a field'],
    ['auth.codeHint', 'Small text below the field'],
    ['auth.codeText', 'Says where the code was sent. {{email}} is an address'],
    ['auth.sendCode', BUTTON],
    ['auth.or', 'Between two ways to sign in', 10],
    ['auth.google', 'Button. Keep the name "Google"'],
    ['auth.resend', BUTTON],
    ['auth.resendIn', 'The same button while it counts down the seconds'],
    ['auth.changeEmail', 'Arrow at the top left, read aloud'],
    ['auth.demo', 'Only in the demonstration without a server'],
    ['auth.errors.', 'Message when something went wrong'],
    ['about.agree', 'Below the buttons. Legal text, so keep the meaning'],
  ],
  'Offline guides (offline-guides.png, offline.png)': [
    ['offline.', BUTTON],
    ['offline.banner', 'Dark line at the top of every screen without a connection'],
    ['offline.title', TITLE],
    ['offline.subtitle', 'Below the title in a list'],
    ['offline.text', 'Explains the screen'],
    ['offline.places', '{{places}} is a number'],
    ['offline.states.', 'State of a guide'],
    ['offline.loading', 'State while a guide is downloaded'],
    ['offline.failed', 'Message when something went wrong'],
    ['offline.download', 'Symbol, read aloud. {{name}} is a region'],
    ['offline.update', 'Symbol, read aloud. {{name}} is a region'],
    ['offline.delete', 'Symbol, read aloud. {{name}} is a region'],
    ['offline.deleteTitle', 'Question before deleting. {{name}} is a region'],
    ['offline.deleteText', 'Below the question'],
    ['offline.deleteConfirm', BUTTON],
    ['offline.empty.', 'Shown if there is no guide'],
    ['offline.guest.', 'Shown to people who are not signed in'],
  ],
  'Delete account (delete-account.png, delete-account-confirm.png)': [
    ['deleteAccount.', 'Explains what will happen. It must be very clear'],
    ['deleteAccount.title', 'Title of the screen, and the link to it on the Profile screen'],
    ['deleteAccount.hint', 'Below that link'],
    ['deleteAccount.items.', 'Line in the list of what is deleted'],
    ['deleteAccount.guest', 'Shown to people who are not signed in'],
    ['deleteAccount.demo', 'Only in the demonstration without a server'],
    ['deleteAccount.confirm', 'Red button'],
    ['deleteAccount.askTitle', 'Last question before deleting'],
    ['deleteAccount.askText', 'Below the question'],
    ['deleteAccount.doneTitle', 'Title after deleting'],
    ['deleteAccount.doneText', 'Below that title'],
    ['deleteAccount.toStart', BUTTON],
    ['deleteAccount.errors.', 'Message when something went wrong'],
  ],
};

const RULES = Object.entries(SCREENS)
  .flatMap(([screen, rules]) =>
    rules.map(([prefix, context, maxLength = null]) => ({ prefix, screen, context, maxLength })),
  )
  .sort((a, b) => b.prefix.length - a.prefix.length);

/** Texts whose translations no native speaker has read yet. Remove a line after its review. */
const UNREVIEWED = [
  'units.degrees',
  'units.millimetres',
  'units.kilometresPerHour',
  'units.percent',
  'weekdays.',
  'weather.',
  'tabs.explore',
  'categories.attraction',
  'categories.nature',
  'categories.heritage',
  'explore.',
  'addToTrip.',
  'trip.when.',
  'route.noForecast',
];

/** For the column with the notes. Empty if the translations are reviewed. */
export const reviewNote = (key: string) =>
  UNREVIEWED.some((prefix) => key.startsWith(prefix))
    ? 'needs Sinhala review, needs Tamil review'
    : '';

/** @throws Error if no rule fits, so that a new group of texts cannot be forgotten. */
export function contextOf(key: string): TextContext {
  const rule = RULES.find(({ prefix }) => key.startsWith(prefix));
  if (!rule) throw new Error(`Describe "${key}" in scripts/i18nContext.ts.`);
  return { screen: rule.screen, context: rule.context, maxLength: rule.maxLength };
}
