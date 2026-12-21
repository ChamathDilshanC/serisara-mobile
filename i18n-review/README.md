# Help us with Sinhala and Tamil

Thank you for helping! **Serisara** is a free app for trips in Sri Lanka. Its Sinhala and Tamil texts were not written by native speakers. Please tell us what sounds wrong, stiff or unclear. You do not need to know anything about programming.

## What you get

| File | Content |
| --- | --- |
| `serisara-strings.csv` | All texts of the app, about 280 |
| `serisara-server.csv` | Names for kinds of places, the page for deleting an account, the terms of use and the privacy policy, about 160 |
| This page | Pictures of the screens |

Open the files in Excel, LibreOffice or Google Sheets. If you see strange signs instead of letters, choose **UTF-8** when you open the file.

## What to do

1. Read a row. `english` is the original, `sinhala_current` and `tamil_current` are what the app shows now.
2. **If the text is good, leave the row as it is.**
3. If it is not, write your better text into `sinhala_suggested` or `tamil_suggested`. You can do only one of the two languages.
4. If you want to explain something, or if the English is not clear, write it into `reviewer_notes`.
5. Save the file as **CSV** (UTF-8) and send it back.

Please change only the columns `..._suggested` and `reviewer_notes`. Do not move or delete columns.

## What the other columns mean

| Column | Meaning |
| --- | --- |
| `screen` | Where the text is. The name in brackets is the picture below |
| `context` | What the text is: a button, a title, a message. "Read aloud" means: blind people hear it, others do not see it |
| `max_length` | If there is a number, your text must not be longer. A letter with its vowel sign counts as one |

## Three rules

1. **Keep everything in double curly brackets**, for example `{{name}}` or `{{minutes}}`. The app puts a name or a number there. You may move it to another place in the sentence, but do not translate it:

   | | |
   | --- | --- |
   | English | `Sent to {{email}}` |
   | Good | `{{email}} වෙත යවන ලදී` |
   | Wrong | `{{ඊමේල්}} වෙත යවන ලදී` |

   In the second file, the same is true for `<LEGAL_NAME>` and other words in `< >`, for addresses such as `(https://...)`, and for `**`.
2. **Keep names:** Serisara, Google, Google Maps, Waze, Geoapify, OpenStreetMap.
3. **Write as you speak to a polite stranger.** Short and clear is better than formal. Use words that people know from other apps, even if they come from English.

Please use the same word for the same thing everywhere. These words come up often:

| English | Sinhala now | Tamil now |
| --- | --- | --- |
| trip | චාරිකාව, ගමන (both are used: which one is better?) | பயணம் |
| stop (a place on a trip) | නැවතුම | நிறுத்தம் |
| sign in | පුරනය වන්න | உள்நுழை |
| saved places | සුරැකි ස්ථාන | சேமித்த இடங்கள் |
| offline guide | නොබැඳි මාර්ගෝපදේශ | ஆஃப்லைன் வழிகாட்டி |
| hidden gems (nice places that few people know) | සැඟවුණු ස්ථාන | மறைந்த இடங்கள் |
| email | විද්‍යුත් තැපෑල (app), ඊමේල් (web page) | மின்னஞ்சல் |

The terms of use and the privacy policy are legal texts. Please check above all that they mean the same as the English text.

## The screens

| | | |
| --- | --- | --- |
| home.png ![Home](../docs/design/screenshots/home.png) | home-sinhala.png ![Home in Sinhala](../docs/design/screenshots/home-sinhala.png) | place-details.png ![Place details](../docs/design/screenshots/place-details.png) |
| search.png ![Search](../docs/design/screenshots/search.png) | filters.png ![Filters](../docs/design/screenshots/filters.png) | trip.png ![Trip planner](../docs/design/screenshots/trip.png) |
| trip-tamil.png ![Trip planner in Tamil](../docs/design/screenshots/trip-tamil.png) | stop.png ![A stop](../docs/design/screenshots/stop.png) | route.png ![Route](../docs/design/screenshots/route.png) |
| trips.png ![Trips](../docs/design/screenshots/trips.png) | saved-trip.png ![Saved trip](../docs/design/screenshots/saved-trip.png) | saved.png ![Saved places](../docs/design/screenshots/saved.png) |
| offline-guides.png ![Offline guides](../docs/design/screenshots/offline-guides.png) | offline.png ![Without a connection](../docs/design/screenshots/offline.png) | profile.png ![Profile](../docs/design/screenshots/profile.png) |
| sign-in.png ![Sign in](../docs/design/screenshots/sign-in.png) | code.png ![Code](../docs/design/screenshots/code.png) | |
| delete-account.png ![Delete account](../docs/design/screenshots/delete-account.png) | delete-account-confirm.png ![Last question](../docs/design/screenshots/delete-account-confirm.png) | |

You can also try the app: in the demonstration, sign in with any email address and the code 123456. The language is under Profile.

---

## For the team

```bash
npm run i18n:export                   # writes serisara-strings.csv again
npm run i18n:import returned.csv      # takes over the filled "suggested" columns
```

- Send `serisara-strings.csv`, `serisara-server.csv` from the folder `i18n-review` of the [backend](https://github.com/ChamathDilshanC/serisara-backend), and this page.
- The import checks placeholders, limits and keys. If anything is wrong, it lists every problem and changes nothing. Read `reviewer_notes` yourself.
- After an import: export again, run the tests, and look at the screens in the changed language with large text.
- Describe new texts in `scripts/i18nContext.ts` and export again. Tests fail otherwise.
- **Never commit a returned file, or the name or contact details of a reviewer.** Keep both outside the repository.
