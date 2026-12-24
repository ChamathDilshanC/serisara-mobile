# Screens

Every screen of the Serisara app in the order of a first trip: 28 screens in 7 groups. Each picture shows the screen in a phone, with its name and what it does.

The screenshots come from the browser build of the app in mock mode: made-up trips and weather, a position in Kandy, and photos from Wikimedia Commons with their credits. The status bar and the phone are drawn around them. The Sinhala and Tamil texts still need a review by native speakers.

Run `npm run screens` after a change of a screen to make them again; the [design system](docs/DESIGN_SYSTEM.md#gallery-of-the-screens) explains how.

| # | Screen | Group | What it does |
| --- | --- | --- | --- |
| 01 | [Intro: discover](docs/screens/01-intro-discover.png) | [Start](#start) | The first of three intro pages: temples, waterfalls and hidden places near you or any town. |
| 02 | [Intro: plan](docs/screens/02-intro-plan.png) | [Start](#start) | Add stops, say how long you stay and see when you arrive. Then drive with Google Maps or Waze. |
| 03 | [Intro: ready](docs/screens/03-intro-ready.png) | [Start](#start) | Weather at every stop, saved trips without a signal, and the app in English, Sinhala or Tamil. |
| 04 | [Sign in](docs/screens/04-sign-in.png) | [Start](#start) | No password: a code by email, or Google. A new address gets an account automatically. |
| 05 | [Code from the email](docs/screens/05-code.png) | [Start](#start) | The six digits from the email, one per box, and a new code when the first one is lost. |
| 06 | [Home](docs/screens/06-home.png) | [Discover](#discover) | A greeting, search, the weather where you are, and popular places as cards that open into an article. |
| 07 | [Search](docs/screens/07-search.png) | [Discover](#discover) | Our own places first, then towns and addresses from the map provider, which it credits. |
| 08 | [Filters](docs/screens/08-filters.png) | [Discover](#discover) | Narrow the places down by kind and by distance from you. |
| 09 | [Place details](docs/screens/09-place-details.png) | [Discover](#discover) | Photo with its credit, distance, the weather there, overview, details and tips, and Add to trip. |
| 10 | [Weather](docs/screens/10-weather.png) | [Discover](#discover) | The forecast of MET Norway: now, the next 24 hours and days, with rain, wind, UV, sunrise and sunset. |
| 11 | [Place from the map](docs/screens/11-found-place.png) | [Discover](#discover) | A town or address from the map provider, with its credits, the weather there and Add to trip. |
| 12 | [Explore nearby](docs/screens/12-explore.png) | [Explore](#explore) | Places around you or a chosen town, within 5 to 50 km, by kind, each with its weather. |
| 13 | [Choose an area](docs/screens/13-area.png) | [Explore](#explore) | Explore around your own location, or search for any town or place in Sri Lanka. |
| 14 | [Add to a trip](docs/screens/14-add-to-trip.png) | [Explore](#explore) | Put a place into the trip you are planning, into a new one or into a saved one. |
| 15 | [Trips](docs/screens/15-trips.png) | [Plan](#plan) | Your saved trips, and at the bottom, within reach of the thumb, Plan a trip or Continue planning. |
| 16 | [Trip planner](docs/screens/16-trip.png) | [Plan](#plan) | Up to 10 stops in the order you drag them, the vehicle, the start time and the best order. |
| 17 | [A stop](docs/screens/17-stop.png) | [Plan](#plan) | Give a stop your own name, say how long you stay there, move it or remove it. |
| 18 | [Start time](docs/screens/18-start-time.png) | [Plan](#plan) | Leave now, or on a day and time within the next nine days. Arrival times count from it. |
| 19 | [Route](docs/screens/19-route.png) | [Plan](#plan) | Arrival time and weather at each stop, estimated without live traffic, then Google Maps or Waze. |
| 20 | [Saved trip](docs/screens/20-saved-trip.png) | [Plan](#plan) | One saved trip with its stops, the way to its route, and a way to change or delete it. |
| 21 | [Saved places](docs/screens/21-saved.png) | [Saved](#saved) | The places you saved, also without a connection, and the way to the offline guides. |
| 22 | [Offline guides](docs/screens/22-offline-guides.png) | [Saved](#saved) | Download a region to keep its places, tips and photos on the phone. |
| 23 | [Without a connection](docs/screens/23-no-connection.png) | [Saved](#saved) | A line at the top says so. Saved trips, places and offline guides keep working. |
| 24 | [Profile](docs/screens/24-profile.png) | [Account](#account) | Your name, the language, the intro again, the terms and the privacy policy, and sign-out. |
| 25 | [Delete account](docs/screens/25-delete-account.png) | [Account](#account) | What is deleted, then a code by email to be sure that it is you. |
| 26 | [Last question](docs/screens/26-delete-account-confirm.png) | [Account](#account) | One more question before the account and everything in it is deleted for good. |
| 27 | [Home in Sinhala](docs/screens/27-home-sinhala.png) | [Languages](#languages) | Every screen in Sinhala, set in Noto Sans Sinhala. |
| 28 | [Home in Tamil](docs/screens/28-home-tamil.png) | [Languages](#languages) | Every screen in Tamil, set in Noto Sans Tamil. |

## Start

<p>
  <img src="docs/screens/01-intro-discover.png" width="400" alt="Intro: discover. The first of three intro pages: temples, waterfalls and hidden places near you or any town.">
  <img src="docs/screens/02-intro-plan.png" width="400" alt="Intro: plan. Add stops, say how long you stay and see when you arrive. Then drive with Google Maps or Waze.">
  <img src="docs/screens/03-intro-ready.png" width="400" alt="Intro: ready. Weather at every stop, saved trips without a signal, and the app in English, Sinhala or Tamil.">
  <img src="docs/screens/04-sign-in.png" width="400" alt="Sign in. No password: a code by email, or Google. A new address gets an account automatically.">
  <img src="docs/screens/05-code.png" width="400" alt="Code from the email. The six digits from the email, one per box, and a new code when the first one is lost.">
</p>

## Discover

<p>
  <img src="docs/screens/06-home.png" width="400" alt="Home. A greeting, search, the weather where you are, and popular places as cards that open into an article.">
  <img src="docs/screens/07-search.png" width="400" alt="Search. Our own places first, then towns and addresses from the map provider, which it credits.">
  <img src="docs/screens/08-filters.png" width="400" alt="Filters. Narrow the places down by kind and by distance from you.">
  <img src="docs/screens/09-place-details.png" width="400" alt="Place details. Photo with its credit, distance, the weather there, overview, details and tips, and Add to trip.">
  <img src="docs/screens/10-weather.png" width="400" alt="Weather. The forecast of MET Norway: now, the next 24 hours and days, with rain, wind, UV, sunrise and sunset.">
  <img src="docs/screens/11-found-place.png" width="400" alt="Place from the map. A town or address from the map provider, with its credits, the weather there and Add to trip.">
</p>

## Explore

<p>
  <img src="docs/screens/12-explore.png" width="400" alt="Explore nearby. Places around you or a chosen town, within 5 to 50 km, by kind, each with its weather.">
  <img src="docs/screens/13-area.png" width="400" alt="Choose an area. Explore around your own location, or search for any town or place in Sri Lanka.">
  <img src="docs/screens/14-add-to-trip.png" width="400" alt="Add to a trip. Put a place into the trip you are planning, into a new one or into a saved one.">
</p>

## Plan

<p>
  <img src="docs/screens/15-trips.png" width="400" alt="Trips. Your saved trips, and at the bottom, within reach of the thumb, Plan a trip or Continue planning.">
  <img src="docs/screens/16-trip.png" width="400" alt="Trip planner. Up to 10 stops in the order you drag them, the vehicle, the start time and the best order.">
  <img src="docs/screens/17-stop.png" width="400" alt="A stop. Give a stop your own name, say how long you stay there, move it or remove it.">
  <img src="docs/screens/18-start-time.png" width="400" alt="Start time. Leave now, or on a day and time within the next nine days. Arrival times count from it.">
  <img src="docs/screens/19-route.png" width="400" alt="Route. Arrival time and weather at each stop, estimated without live traffic, then Google Maps or Waze.">
  <img src="docs/screens/20-saved-trip.png" width="400" alt="Saved trip. One saved trip with its stops, the way to its route, and a way to change or delete it.">
</p>

## Saved

<p>
  <img src="docs/screens/21-saved.png" width="400" alt="Saved places. The places you saved, also without a connection, and the way to the offline guides.">
  <img src="docs/screens/22-offline-guides.png" width="400" alt="Offline guides. Download a region to keep its places, tips and photos on the phone.">
  <img src="docs/screens/23-no-connection.png" width="400" alt="Without a connection. A line at the top says so. Saved trips, places and offline guides keep working.">
</p>

## Account

<p>
  <img src="docs/screens/24-profile.png" width="400" alt="Profile. Your name, the language, the intro again, the terms and the privacy policy, and sign-out.">
  <img src="docs/screens/25-delete-account.png" width="400" alt="Delete account. What is deleted, then a code by email to be sure that it is you.">
  <img src="docs/screens/26-delete-account-confirm.png" width="400" alt="Last question. One more question before the account and everything in it is deleted for good.">
</p>

## Languages

<p>
  <img src="docs/screens/27-home-sinhala.png" width="400" alt="Home in Sinhala. Every screen in Sinhala, set in Noto Sans Sinhala.">
  <img src="docs/screens/28-home-tamil.png" width="400" alt="Home in Tamil. Every screen in Tamil, set in Noto Sans Tamil.">
</p>
